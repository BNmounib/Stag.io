<?php

namespace App\Http\Controllers;

use App\Models\Offer;
use App\Models\Application;
use App\Models\StagioNotification;
use App\Models\StudentProfile;
use App\Models\InternshipAgreement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StudentController extends Controller
{
    public function getProfile()
    {
        $user = Auth::user();
        $profile = $user->studentProfile;
        
        if (!$profile) {
            $profile = StudentProfile::create(['user_id' => $user->id, 'full_name' => $user->name]);
        }

        return response()->json([
            'id' => $profile->id,
            'userId' => $user->id,
            'email' => $user->email,
            'fullName' => $profile->full_name,
            'wilaya' => $profile->wilaya,
            'address' => $profile->address,
            'phone' => $profile->phone,
            'gender' => $profile->gender,
            'birthDate' => $profile->birth_date ? $profile->birth_date->format('Y-m-d') : null,
            'speciality' => $profile->speciality,
            'university' => $profile->university,
            'skills' => $profile->skills,
            'github' => $profile->github,
            'portfolio' => $profile->portfolio,
            'cvName' => $profile->cv_name,
            'photo' => $profile->photo,
            'education' => $profile->education,
            'experiences' => $profile->experiences,
            'summary' => $profile->summary,
            'languages' => $profile->languages,
            'strengths' => $profile->strengths,
            'availability' => $profile->availability,
            'nationality' => $profile->nationality,
            'level' => $profile->level,
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = Auth::user();
        $profile = $user->studentProfile;

        if (!$profile) {
            $profile = new StudentProfile(['user_id' => $user->id]);
        }

        $profile->full_name = $request->input('fullName', $profile->full_name);
        $profile->wilaya = $request->input('wilaya', $profile->wilaya);
        $profile->address = $request->input('address', $profile->address);
        $profile->phone = $request->input('phone', $profile->phone);
        $profile->gender = $request->input('gender', $profile->gender);
        $profile->birth_date = $request->input('birthDate', $profile->birth_date);
        $profile->speciality = $request->input('speciality', $profile->speciality);
        $profile->university = $request->input('university', $profile->university);
        $profile->skills = $request->input('skills', $profile->skills);
        $profile->github = $request->input('github', $profile->github);
        $profile->portfolio = $request->input('portfolio', $profile->portfolio);
        $profile->cv_name = $request->input('cvName', $profile->cv_name);
        $profile->photo = $request->input('photo', $profile->photo);
        $profile->education = $request->input('education', $profile->education);
        $profile->experiences = $request->input('experiences', $profile->experiences);
        $profile->summary = $request->input('summary', $profile->summary);
        $profile->languages = $request->input('languages', $profile->languages);
        $profile->strengths = $request->input('strengths', $profile->strengths);
        $profile->availability = $request->input('availability', $profile->availability);
        $profile->nationality = $request->input('nationality', $profile->nationality);
        $profile->level = $request->input('level', $profile->level);

        $profile->save();

        if ($profile->full_name) {
            $user->update(['name' => $profile->full_name]);
        }

        return $this->getProfile();
    }

    public function getOffers(Request $request)
    {
        $user = Auth::user();
        $student = $user->studentProfile;
        
        $query = Offer::with('company')->where('status', 'open')->orderBy('created_at', 'desc');

        if ($request->wilaya && $request->wilaya !== 'all') {
            $query->where('wilaya', 'like', '%' . $request->wilaya . '%');
        }
        if ($request->type && $request->type !== 'all') {
            $query->where('internship_type', $request->type);
        }
        if ($request->mode && $request->mode !== 'all') {
            $query->where('work_mode', 'like', '%' . $request->mode . '%');
        }
        if ($request->field && $request->field !== 'all') {
            $query->where('speciality', $request->field);
        }
        if ($request->search) {
            $s = $request->search;
            $query->where(function($q) use ($s) {
                $q->where('title', 'like', "%$s%")
                  ->orWhere('description', 'like', "%$s%")
                  ->orWhereHas('company', function($cq) use ($s) {
                      $cq->where('name', 'like', "%$s%");
                  });
            });
        }

        $offers = $query->get();

        // Attach student interaction state
        $offers->map(function($offer) use ($student) {
            $application = Application::where('student_id', $student->id)
                ->where('offer_id', $offer->id)
                ->first();
            
            $offer->saved = $application && $application->status === 'saved';
            $offer->applied = $application && $application->status !== 'saved';
            $offer->applicationStatus = $application ? $application->status : null;
            return $offer;
        });

        return response()->json($offers);
    }

    public function getOffer($id)
    {
        $user = Auth::user();
        $student = $user->studentProfile;
        $offer = Offer::with('company')->findOrFail($id);

        $application = Application::where('student_id', $student->id)
            ->where('offer_id', $offer->id)
            ->first();
        
        $offer->saved = $application && $application->status === 'saved';
        $offer->applied = $application && $application->status !== 'saved';
        $offer->applicationStatus = $application ? $application->status : null;

        return response()->json($offer);
    }

    public function apply($id)
    {
        $user = Auth::user();
        $student = $user->studentProfile;

        $application = Application::updateOrCreate(
            ['student_id' => $student->id, 'offer_id' => $id],
            ['status' => 'pending']
        );

        // Student apply should make student appear in Company Candidates, 
        // but no notification for simple apply as requested.
        
        return response()->json($application, 201);
    }

    public function saveOffer($id)
    {
        $user = Auth::user();
        $student = $user->studentProfile;

        // Only save if no application exists or if it's already saved
        $exists = Application::where('student_id', $student->id)
            ->where('offer_id', $id)
            ->where('status', '!=', 'saved')
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'Already applied'], 400);
        }

        $application = Application::updateOrCreate(
            ['student_id' => $student->id, 'offer_id' => $id],
            ['status' => 'saved']
        );

        return response()->json($application, 201);
    }

    public function unsaveOffer($id)
    {
        $user = Auth::user();
        $student = $user->studentProfile;

        Application::where('student_id', $student->id)
            ->where('offer_id', $id)
            ->where('status', 'saved')
            ->delete();

        return response()->json(['message' => 'Offer unsaved']);
    }

    public function getApplications()
    {
        $user = Auth::user();
        $student = $user->studentProfile;

        $applications = Application::with(['offer.company', 'agreement'])
            ->where('student_id', $student->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($applications);
    }

    /**
     * Student signs the internship agreement after company has signed.
     */
    public function signAgreement(Request $request, $id)
    {
        $agreement = InternshipAgreement::with(['application.student.user', 'application.offer.company'])->findOrFail($id);

        // Only allow signing if company has signed
        if ($agreement->validation_status !== 'company_signed') {
            return response()->json(['message' => 'Company must sign the agreement first.'], 422);
        }

        $agreement->update([
            'student_signature' => $request->signature, // Base64 PNG
            'student_signed_at' => now(),
            'validation_status' => 'completed',
        ]);

        $agreement->application()->update(['status' => 'completed']);

        $company = $agreement->application->offer->company;
        $offer = $agreement->application->offer;
        $student = $agreement->application->student;

        // Notify company: convention completed
        $this->upsertCompanyAgreementNotification(
            $company->user_id,
            $agreement->application_id,
            $agreement->id,
            [
                'title' => 'Convention completed',
                'message' => 'The convention for "' . $offer->title . '" with student ' . ($student->full_name ?? $student->name ?? 'Student') . ' is completed.',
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
                    'status' => 'completed',
                    'next_step' => 'Convention completed',
                    'actions' => ['preview_agreement'],
                    'action' => 'preview_agreement',
                ]
            ]
        );

        // Update student workflow notification to completed
        $this->upsertStudentWorkflowNotification(
            $student->user_id,
            $agreement->application_id,
            [
                'title' => 'Convention completed',
                'message' => 'The internship agreement for "' . $offer->title . '" is now fully signed and complete.',
                'data' => [
                    'application_id' => $agreement->application_id,
                    'offer_id' => $offer->id ?? null,
                    'offer_title' => $offer->title,
                    'company_id' => $company->id ?? null,
                    'company_name' => $company->name,
                    'agreement_id' => $agreement->id,
                    'agreement_number' => $agreement->agreement_number,
                    'status' => 'completed',
                    'next_step' => 'Convention completed',
                    'actions' => ['preview_agreement'],
                ]
            ]
        );

        // Notify all admins: convention completed
        $admins = \App\Models\User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            StagioNotification::create([
                'user_id' => $admin->id,
                'title' => 'Convention completed',
                'message' => ($student->full_name ?? 'Student') . ' and ' . $company->name . ' have both signed the agreement for "' . $offer->title . '".',
                'type' => 'convention_completed',
                'data' => [
                    'student_name' => $student->full_name,
                    'company_name' => $company->name,
                    'offer_title' => $offer->title,
                    'agreement_id' => $agreement->id,
                    'agreement_number' => $agreement->agreement_number,
                    'status' => 'completed',
                ],
            ]);
        }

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
