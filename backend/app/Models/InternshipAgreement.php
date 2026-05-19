<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InternshipAgreement extends Model
{
    protected $fillable = [
        'application_id', 'agreement_number', 'supervisor',
        'validation_status', 'rejection_reason', 'admin_signature',
        'admin_signed_at', 'company_signature', 'company_signed_at',
        'student_signature', 'student_signed_at', 'pdf_url', 'issue_date'
    ];

    protected $casts = [
        'admin_signed_at' => 'datetime',
        'company_signed_at' => 'datetime',
        'student_signed_at' => 'datetime',
        'issue_date' => 'date',
    ];

    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }
}
