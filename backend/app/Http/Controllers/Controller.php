<?php

namespace App\Http\Controllers;

use App\Models\StagioNotification;

abstract class Controller
{
    protected function upsertStudentWorkflowNotification($studentUserId, $applicationId, array $payload)
    {
        $notification = StagioNotification::where('user_id', $studentUserId)
            ->where('type', 'student_application_workflow')
            ->where('data->application_id', $applicationId)
            ->first();

        if ($notification) {
            $data = array_merge($notification->data ?? [], $payload['data'] ?? []);

            $notification->update([
                'title' => $payload['title'] ?? $notification->title,
                'message' => $payload['message'] ?? $notification->message,
                'data' => $data,
                'read_status' => false,
            ]);

            return $notification;
        }

        return StagioNotification::create([
            'user_id' => $studentUserId,
            'type' => 'student_application_workflow',
            'title' => $payload['title'],
            'message' => $payload['message'],
            'data' => $payload['data'],
            'read_status' => false,
        ]);
    }

    protected function upsertCompanyAgreementNotification($companyUserId, $applicationId, $agreementId, array $payload)
    {
        $query = StagioNotification::where('user_id', $companyUserId)
            ->where('type', 'company_agreement_workflow');

        if ($applicationId) {
            $query->where('data->application_id', $applicationId);
        } else {
            $query->where('data->agreement_id', $agreementId);
        }

        $notification = $query->first();

        if ($notification) {
            $oldData = $notification->data ?? [];
            $newData = array_merge($oldData, $payload['data'] ?? []);

            $notification->update([
                'title' => $payload['title'] ?? $notification->title,
                'message' => $payload['message'] ?? $notification->message,
                'data' => $newData,
                'read_status' => false,
            ]);

            return $notification;
        }

        return StagioNotification::create([
            'user_id' => $companyUserId,
            'type' => 'company_agreement_workflow',
            'title' => $payload['title'],
            'message' => $payload['message'],
            'data' => $payload['data'],
            'read_status' => false,
        ]);
    }
}
