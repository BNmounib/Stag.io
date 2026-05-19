<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Application extends Model
{
    protected $fillable = [
        'student_id', 'offer_id', 'status', 'applied_date',
        'decision_date', 'notes', 'interview_type', 'interview_date',
        'interview_time', 'interview_link', 'interview_location',
        'interview_message'
    ];

    protected $casts = [
        'applied_date' => 'datetime',
        'decision_date' => 'datetime',
        'interview_date' => 'date',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class, 'student_id');
    }

    public function offer(): BelongsTo
    {
        return $this->belongsTo(Offer::class);
    }

    public function agreement(): HasOne
    {
        return $this->hasOne(InternshipAgreement::class);
    }
}
