<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\StudentProfile;
use App\Models\Company;
use App\Models\InternshipAgreement;
use App\Models\Application;
use App\Models\Offer;
use App\Models\StagioNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Barryvdh\DomPDF\Facade\Pdf;

class AdminController extends Controller
{
    public function getStudents(Request $request)
    {
        $query = StudentProfile::with('user');
        if ($request->status) {
            $query->whereHas('user', function($q) use ($request) {
                $q->where('status', $request->status);
            });
        }
        if ($request->city) {
            $query->where('wilaya', $request->city);
        }
        if ($request->search) {
            $query->where('full_name', 'like', '%' . $request->search . '%');
        }
        return response()->json($query->get());
    }

    public function getCompanies(Request $request)
    {
        $query = Company::with('user')
            ->withCount('offers')
            ->withCount(['applications as candidates_count' => function ($q) {
                $q->where('applications.status', '!=', 'saved');
            }])
            ->withCount(['applications as interns_count' => function ($q) {
                $q->select(\DB::raw('count(distinct student_id)'))
                  ->whereIn('applications.status', [
                      'accepted',
                      'admin_validated',
                      'validated',
                      'company_signed',
                      'completed'
                  ]);
            }]);

        if ($request->status) {
            $query->whereHas('user', function($q) use ($request) {
                $q->where('status', $request->status);
            });
        }
        if ($request->city) {
            $query->where('city', $request->city);
        }
        if ($request->search) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }
        $companies = $query->get();

        foreach ($companies as $company) {
            $topOffer = Offer::where('company_id', $company->id)
                ->withCount(['applications' => function ($q) {
                    $q->where('status', '!=', 'saved');
                }])
                ->orderByDesc('applications_count')
                ->orderByDesc('created_at')
                ->first();

            $company->top_offer_title = $topOffer ? $topOffer->title : 'No offer yet';
        }

        return response()->json($companies);
    }

    public function getValidations(Request $request)
    {
        $query = InternshipAgreement::with(['application.student.user', 'application.offer.company']);

        if ($request->status && $request->status !== 'all') {
            if ($request->status === 'pending') {
                $query->where(function ($q) {
                    $q->where('validation_status', 'pending')
                      ->orWhereHas('application', function ($q2) {
                          $q2->whereIn('status', ['accepted', 'company_accepted']);
                      });
                });
            } elseif ($request->status === 'validated') {
                $query->where(function ($q) {
                    $q->where('validation_status', 'validated')
                      ->orWhereHas('application', function ($q2) {
                          $q2->where('status', 'admin_validated');
                      });
                });
            } elseif ($request->status === 'rejected') {
                $query->where(function ($q) {
                    $q->where('validation_status', 'rejected')
                      ->orWhereHas('application', function ($q2) {
                          $q2->where('status', 'admin_rejected');
                      });
                });
            } else {
                $query->where('validation_status', $request->status);
            }
        }

        return response()->json($query->get());
    }

    public function updateValidationStatus(Request $request, $id)
    {
        $agreement = InternshipAgreement::with(['application.student.user', 'application.offer.company'])->findOrFail($id);

        $status = $request->status; // 'validated' or 'rejected'
        if ($status === 'validated') {
            return response()->json([
                'message' => 'Admin signature is required. Use the signature validation endpoint.'
            ], 422);
        }

        $agreement->update([
            'validation_status' => $status,
            'rejection_reason' => $request->reason ?? null,
            'issue_date' => $status === 'validated' ? now()->toDateString() : null,
        ]);

        if ($status === 'rejected') {
            // Ensure a rejected agreement never keeps an admin signature
            $agreement->update([
                'admin_signature' => null,
                'admin_signed_at' => null,
            ]);
        }

        if ($status === 'validated') {
            $agreement->application()->update(['status' => 'admin_validated']);
        } elseif ($status === 'rejected') {
            $agreement->application()->update(['status' => 'admin_rejected']);
        }

        $student = $agreement->application->student;
        $company = $agreement->application->offer->company;
        $offer = $agreement->application->offer;

        if ($status === 'rejected') {
            // Notify student: admin rejected
            StagioNotification::create([
                'user_id' => $student->user_id,
                'title' => 'Internship rejected by administration',
                'message' => 'Your internship at ' . $company->name . ' for "' . $offer->title . '" has been rejected by the administration.' . ($request->reason ? ' Reason: ' . $request->reason : ''),
                'type' => 'admin_rejected',
                'data' => [
                    'company_name' => $company->name,
                    'offer_title' => $offer->title,
                    'agreement_id' => $agreement->id,
                    'status' => 'rejected',
                    'reason' => $request->reason ?? null,
                ],
            ]);

            // Notify company: admin rejected
            StagioNotification::create([
                'user_id' => $company->user_id,
                'title' => 'Internship rejected by administration',
                'message' => 'The internship for ' . ($student->full_name ?? 'Student') . ' on "' . $offer->title . '" has been rejected by the administration.' . ($request->reason ? ' Reason: ' . $request->reason : ''),
                'type' => 'admin_rejected',
                'data' => [
                    'student_name' => $student->full_name,
                    'offer_title' => $offer->title,
                    'agreement_id' => $agreement->id,
                    'status' => 'rejected',
                    'reason' => $request->reason ?? null,
                ],
            ]);
        }

        return response()->json($agreement);
    }

    public function signAgreement(Request $request, $id)
    {
        if (!$request->signature) {
            return response()->json(['message' => 'Signature is required.'], 422);
        }

        $agreement = InternshipAgreement::with(['application.student.user', 'application.offer.company'])->findOrFail($id);
        if ($agreement->admin_signature) {
            return response()->json(['message' => 'Agreement is already signed by administration.'], 422);
        }
        $agreement->update([
            'admin_signature' => $request->signature, // Base64 PNG
            'admin_signed_at' => now(),
            'validation_status' => 'validated',
            'issue_date' => now()->toDateString(),
        ]);

        $agreement->application()->update(['status' => 'admin_validated']);

        $student = $agreement->application->student;
        $company = $agreement->application->offer->company;
        $offer = $agreement->application->offer;

        // Notify student for this specific agreement validation
        $this->upsertStudentWorkflowNotification(
            $student->user_id,
            $agreement->application_id,
            [
                'title' => 'Internship validated by administration',
                'message' => 'Your internship at ' . $company->name . ' for "' . $offer->title . '" has been validated. Waiting for company to sign the agreement.',
                'data' => [
                    'application_id' => $agreement->application_id,
                    'offer_id' => $offer->id ?? null,
                    'offer_title' => $offer->title,
                    'company_id' => $company->id ?? null,
                    'company_name' => $company->name,
                    'agreement_id' => $agreement->id,
                    'agreement_number' => $agreement->agreement_number,
                    'status' => 'admin_validated',
                    'next_step' => 'Waiting for company signature',
                    'actions' => ['preview_agreement'],
                ]
            ]
        );

        // Notify company for this specific agreement validation
        $this->upsertCompanyAgreementNotification(
            $company->user_id,
            $agreement->application_id,
            $agreement->id,
            [
                'title' => 'Internship validated by administration',
                'message' => 'The internship agreement for "' . $offer->title . '" with student ' . ($student->full_name ?? $student->name ?? 'Student') . ' is ready for company signature.',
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
                    'status' => 'admin_validated',
                    'next_step' => 'Company signature required',
                    'actions' => ['preview_agreement', 'sign_agreement'],
                    'action' => 'sign_agreement',
                ]
            ]
        );

        return response()->json($agreement);
    }

    public function getStatistics()
    {
        $totalStudents = User::where('role', 'student')->count();
        $studentProfiles = StudentProfile::with('applications')->get();
        
        $placedCount = 0;
        $searchingCount = 0;
        $unplacedCount = 0;
        
        foreach ($studentProfiles as $student) {
            $apps = $student->applications->where('status', '!=', 'saved');
            
            if ($apps->isEmpty()) {
                $unplacedCount++;
                continue;
            }
            
            $hasPlaced = $apps->contains(function ($app) {
                return in_array($app->status, ['validated', 'admin_validated', 'company_signed', 'completed']);
            });
            
            if ($hasPlaced) {
                $placedCount++;
                continue;
            }
            
            $hasSearching = $apps->contains(function ($app) {
                return in_array($app->status, ['pending', 'interview', 'accepted', 'company_accepted']);
            });
            
            if ($hasSearching) {
                $searchingCount++;
                continue;
            }
            
            $unplacedCount++;
        }

        $profileUserIds = $studentProfiles->pluck('user_id')->unique();
        $noProfileCount = User::where('role', 'student')->whereNotIn('id', $profileUserIds)->count();
        $unplacedCount += $noProfileCount;
        
        return response()->json([
            'total_students' => $totalStudents,
            'placed_students' => $placedCount,
            'searching_students' => $searchingCount,
            'unplaced_students' => $unplacedCount,
            'total_companies' => User::where('role', 'company')->count(),
            'total_offers' => Offer::count(),
            'total_applications' => Application::where('status', '!=', 'saved')->count(),
            'pending_validations' => InternshipAgreement::where('validation_status', 'pending')->count(),
            'skill_demand' => [
                ['skill' => 'React', 'value' => 72],
                ['skill' => 'Laravel', 'value' => 65],
            ]
        ]);
    }

    public function showAgreement($id)
    {
        $agreement = InternshipAgreement::with(['application.student.user', 'application.offer.company'])->findOrFail($id);
        return response()->json($agreement);
    }

    public function generatePdf($id)
    {
        try {
            $with = ['application.student.user', 'application.offer.company'];

            // Frontend may pass either internship_agreements.id or application_id.
            $agreement = InternshipAgreement::with($with)->find($id);
            if (!$agreement) {
                $agreement = InternshipAgreement::with($with)
                    ->where('application_id', $id)
                    ->firstOrFail();
            }

            // Use optional() so PDF generation doesn't crash if relations are missing.
            $student = $agreement->application?->student;
            $company = $agreement->application?->offer?->company;
            $offer = $agreement->application?->offer;

            $data = [
                'agreement' => $agreement,
                'student' => $student,
                'company' => $company,
                'offer' => $offer,
            ];

            $pdf = Pdf::loadView('pdf.convention', $data);
            $name = $agreement->agreement_number ? 'convention-' . $agreement->agreement_number . '.pdf' : 'internship-agreement.pdf';
            return $pdf->download($name);
        } catch (\Throwable $e) {
            Log::error('PDF generation failed', [
                'id' => $id,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'message' => 'Failed to generate PDF',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function sendMessage(Request $request)
    {
        $validated = $request->validate([
            'target_user_id' => 'required|exists:users,id',
            'title' => 'nullable|string|max:255',
            'message' => 'required|string',
            'type' => 'nullable|string|max:50',
        ]);

        $sender = auth('api')->user();

        StagioNotification::create([
            'user_id' => $validated['target_user_id'],
            'title' => $validated['title'] ?? ('Message from ' . ($sender->name ?? 'Administrator')),
            'message' => $validated['message'],
            'type' => $validated['type'] ?? 'admin_message',
            'data' => [
                'from_user_id' => $sender->id,
                'from_name' => $sender->name,
            ],
        ]);

        return response()->json(['status' => 'ok']);
    }
}
