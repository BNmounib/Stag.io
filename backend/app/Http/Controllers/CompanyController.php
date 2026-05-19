<?php

namespace App\Http\Controllers;

use App\Models\Offer;
use App\Models\Application;
use App\Models\StagioNotification;
use App\Models\Company;
use App\Models\InternshipAgreement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CompanyController extends Controller
{
    public function getProfile()
    {
        $user = Auth::user();
        $company = $user->company;

        if (!$company) {
            $company = Company::create(['user_id' => $user->id, 'name' => $user->name]);
        }

        return response()->json([
            'id' => $company->id,
            'userId' => $user->id,
            'email' => $user->email,
            'name' => $company->name,
            'logo' => $company->logo,
            'description' => $company->description,
            'city' => $company->city,
            'address' => $company->address,
            'phone' => $company->phone,
            'sector' => $company->sector,
            'website' => $company->website,
            'theme' => $company->theme,
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = Auth::user();
        $company = $user->company;

        if (!$company) {
            $company = new Company(['user_id' => $user->id]);
        }

        $company->name = $request->input('name', $company->name);
        $logo = $request->input('logo', $company->logo);
        $company->logo = $logo === '' ? null : $logo;
        $company->description = $request->input('description', $company->description);
        $company->city = $request->input('city', $company->city);
        $company->address = $request->input('address', $company->address);
        $company->phone = $request->input('phone', $company->phone);
        $company->sector = $request->input('sector', $company->sector);
        $company->website = $request->input('website', $company->website);
        $company->theme = $request->input('theme', $company->theme);

        $company->save();

        if ($company->name) {
            $user->update(['name' => $company->name]);
        }

        return $this->getProfile();
    }

    public function getStats()
    {
        $company = Auth::user()->company;
        
        $offers = Offer::where('company_id', $company->id)->get();
        $offerIds = $offers->pluck('id');
        
        $totalApplications = Application::whereIn('offer_id', $offerIds)
            ->where('status', '!=', 'saved')
            ->count();
            
        $pendingApplications = Application::whereIn('offer_id', $offerIds)
            ->where('status', 'pending')
            ->count();
            
        $interviewApplications = Application::whereIn('offer_id', $offerIds)
            ->where('status', 'interview')
            ->count();
            
        $acceptedApplications = Application::whereIn('offer_id', $offerIds)
            ->whereIn('status', ['company_accepted', 'accepted', 'admin_validated', 'company_signed', 'completed'])
            ->count();
            
        $rejectedApplications = Application::whereIn('offer_id', $offerIds)
            ->whereIn('status', ['company_rejected', 'rejected'])
            ->count();
            
        return response()->json([
            'totalOffers' => $offers->count(),
            'activeOffers' => $offers->where('status', 'open')->count(),
            'totalApplications' => $totalApplications,
            'pendingApplications' => $pendingApplications,
            'interviews' => $interviewApplications,
            'accepted' => $acceptedApplications,
            'rejected' => $rejectedApplications,
        ]);
    }

    public function getOffers()
    {
        return response()->json(Auth::user()->company->offers()
            ->withCount(['applications' => function($q) {
                $q->where('status', '!=', 'saved');
            }])
            ->orderBy('applications_count', 'desc')
            ->orderBy('created_at', 'desc')
            ->get());
    }

    public function storeOffer(Request $request)
    {
        $company = Auth::user()->company;
        $offer = $company->offers()->create($request->all());
        return response()->json($offer, 201);
    }

    public function updateOffer(Request $request, $id)
    {
        $offer = Auth::user()->company->offers()->findOrFail($id);
        $offer->update($request->all());
        return response()->json($offer);
    }

    public function deleteOffer($id)
    {
        $offer = Auth::user()->company->offers()->findOrFail($id);
        $offer->delete();
        return response()->json(['message' => 'Offer deleted']);
    }

    public function getCandidates(Request $request)
    {
        $company = Auth::user()->company;
        $query = Application::with(['student.user', 'offer', 'agreement'])
            ->whereHas('offer', function($q) use ($company) {
                $q->where('company_id', $company->id);
            })
            ->where('status', '!=', 'saved');

        if ($request->offerId) {
            $query->where('offer_id', $request->offerId);
        }
        if ($request->status) {
            $query->where('status', $request->status);
        }

        return response()->json($query->get());
    }

    public function updateCandidateStatus(Request $request, $id)
    {
        $application = Application::with(['student.user', 'offer.company'])->findOrFail($id);
        $company = $application->offer->company;
        $offer = $application->offer;
        $student = $application->student;

        $newStatus = $request->status;
        if ($newStatus === 'accepted') {
            $newStatus = 'company_accepted';
        } elseif ($newStatus === 'rejected') {
            $newStatus = 'company_rejected';
        }

        $application->update([
            'status' => $newStatus,
            'decision_date' => now(),
            'notes' => $request->notes ?? $application->notes,
        ]);

        if ($request->status === 'accepted') {
            // Create internship agreement (pending admin validation)
            $agreement = InternshipAgreement::firstOrCreate(
                ['application_id' => $application->id],
                [
                    'agreement_number' => 'STG-' . date('Y') . '-' . str_pad($application->id, 4, '0', STR_PAD_LEFT),
                    'validation_status' => 'pending',
                ]
            );

            // Notify student: accepted by company
            $this->upsertStudentWorkflowNotification(
                $student->user_id,
                $application->id,
                [
                    'title' => 'Application accepted by company',
                    'message' => $company->name . ' has accepted your application for "' . $offer->title . '". Waiting for administration validation.',
                    'data' => [
                        'application_id' => $application->id,
                        'offer_id' => $offer->id,
                        'offer_title' => $offer->title,
                        'company_id' => $company->id,
                        'company_name' => $company->name,
                        'agreement_id' => $agreement->id,
                        'agreement_number' => $agreement->agreement_number,
                        'status' => 'accepted_by_company',
                        'next_step' => 'Waiting for administration validation',
                        'actions' => [],
                    ]
                ]
            );

            // Notify all admins
            $admins = \App\Models\User::where('role', 'admin')->get();
            foreach ($admins as $admin) {
                StagioNotification::create([
                    'user_id' => $admin->id,
                    'title' => 'New validation request',
                    'message' => $student->full_name . ' has been accepted by ' . $company->name . ' for "' . $offer->title . '". Please review and validate.',
                    'type' => 'validation_request',
                    'data' => [
                        'student_name' => $student->full_name,
                        'company_name' => $company->name,
                        'offer_title' => $offer->title,
                        'application_id' => $application->id,
                        'agreement_id' => $agreement->id,
                        'action' => 'review_validation',
                    ],
                ]);
            }
        } elseif ($request->status === 'rejected') {
            // Notify student: rejected
            StagioNotification::create([
                'user_id' => $student->user_id,
                'title' => 'Application rejected',
                'message' => $company->name . ' has rejected your application for "' . $offer->title . '".' . ($request->notes ? ' Reason: ' . $request->notes : ''),
                'type' => 'application_rejected',
                'data' => [
                    'company_name' => $company->name,
                    'offer_title' => $offer->title,
                    'status' => 'rejected',
                    'reason' => $request->notes ?? null,
                    'application_id' => $application->id,
                ],
            ]);
        }

        return response()->json($application->load(['student.user', 'offer', 'agreement']));
    }

    public function scheduleInterview(Request $request, $id)
    {
        $application = Application::with(['student.user', 'offer.company'])->findOrFail($id);
        $company = $application->offer->company;
        $offer = $application->offer;

        $interviewData = [
            'interview_type' => $request->input('interview_type') ?? $request->input('type'),
            'interview_date' => $request->input('interview_date') ?? $request->input('date'),
            'interview_time' => $request->input('interview_time') ?? $request->input('time'),
            'interview_link' => $request->input('interview_link') ?? $request->input('link'),
            'interview_location' => $request->input('interview_location') ?? $request->input('location'),
            'interview_message' => $request->input('interview_message') ?? $request->input('message'),
        ];

        $application->update(array_merge($interviewData, [
            'status' => 'interview',
            'decision_date' => now()
        ]));

        // Rich notification for student
        StagioNotification::create([
            'user_id' => $application->student->user_id,
            'title' => 'Interview scheduled',
            'message' => $company->name . ' has scheduled an interview for "' . $offer->title . '".',
            'type' => 'interview_scheduled',
            'data' => [
                'company_name' => $company->name,
                'offer_title' => $offer->title,
                'interview_type' => $interviewData['interview_type'],
                'interview_date' => $interviewData['interview_date'],
                'interview_time' => $interviewData['interview_time'],
                'interview_link' => $interviewData['interview_link'],
                'interview_location' => $interviewData['interview_location'],
                'interview_message' => $interviewData['interview_message'],
                'application_id' => $application->id,
                'action' => 'view_interview',
            ],
        ]);

        return response()->json($application);
    }

    /**
     * Company signs the internship agreement after admin validation.
     */
    public function signAgreement(Request $request, $id)
    {
        $agreement = InternshipAgreement::with(['application.student.user', 'application.offer.company'])->findOrFail($id);

        // Only allow signing if admin has validated
        if ($agreement->validation_status !== 'validated') {
            return response()->json(['message' => 'Agreement must be validated by admin first.'], 422);
        }

        $agreement->update([
            'company_signature' => $request->signature, // Base64 PNG
            'company_signed_at' => now(),
            'validation_status' => 'company_signed',
        ]);

        $agreement->application()->update(['status' => 'company_signed']);

        $student = $agreement->application->student;
        $company = $agreement->application->offer->company;
        $offer = $agreement->application->offer;

        // Update the related company workflow notification
        $this->upsertCompanyAgreementNotification(
            Auth::id(),
            $agreement->application_id,
            $agreement->id,
            [
                'title' => 'Agreement signed by company',
                'message' => 'You signed the agreement for "' . $offer->title . '". Waiting for student signature.',
                'data' => [
                    'application_id' => $agreement->application_id,
                    'agreement_id' => $agreement->id,
                    'offer_id' => $offer->id ?? null,
                    'offer_title' => $offer->title,
                    'student_id' => $student->id ?? null,
                    'student_name' => $student->full_name ?? $student->name ?? 'Student',
                    'company_id' => $company->id ?? null,
                    'company_name' => $company->name ?? 'Company',
                    'agreement_number' => $agreement->agreement_number,
                    'status' => 'company_signed',
                    'next_step' => 'Waiting for student signature',
                    'actions' => ['preview_agreement'],
                    'action' => 'preview_agreement',
                    'company_signed' => true,
                    'signed_by_company' => true,
                    'company_signed_at' => now()->toIso8601String(),
                ]
            ]
        );

        // Notify student: agreement ready for their signature
        $this->upsertStudentWorkflowNotification(
            $student->user_id,
            $agreement->application_id,
            [
                'title' => 'Agreement ready for your signature',
                'message' => $company->name . ' has signed the agreement for "' . $offer->title . '". It\'s now your turn to sign.',
                'data' => [
                    'application_id' => $agreement->application_id,
                    'offer_id' => $offer->id ?? null,
                    'offer_title' => $offer->title,
                    'company_id' => $company->id ?? null,
                    'company_name' => $company->name,
                    'agreement_id' => $agreement->id,
                    'agreement_number' => $agreement->agreement_number,
                    'status' => 'company_signed',
                    'next_step' => 'Ready for student signature',
                    'actions' => ['preview_agreement', 'sign_agreement'],
                ]
            ]
        );

        return response()->json($agreement);
    }

    public function getNotifications()
    {
        return response()->json(Auth::user()->stagioNotifications()->orderBy('created_at', 'desc')->get());
    }

    public function readNotification($id)
    {
        $notification = Auth::user()->stagioNotifications()->findOrFail($id);
        $notification->update(['read_status' => true]);
        return response()->json($notification);
    }

    public function readAllNotifications()
    {
        Auth::user()->stagioNotifications()->update(['read_status' => true]);
        return response()->json(['message' => 'All notifications marked as read']);
    }

    public function deleteNotification($id)
    {
        $notification = Auth::user()->stagioNotifications()->findOrFail($id);
        $notification->delete();
        return response()->json(['message' => 'Notification deleted']);
    }

    public function deleteAllNotifications()
    {
        Auth::user()->stagioNotifications()->delete();
        return response()->json(['message' => 'All notifications deleted']);
    }
}
