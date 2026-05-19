<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentProfile extends Model
{
    protected $fillable = [
        'user_id', 'full_name', 'wilaya', 'address', 'phone', 'gender',
        'birth_date', 'speciality', 'university', 'student_id',
        'social_security_number', 'skills', 'github', 'portfolio',
        'cv_name', 'photo', 'education', 'experiences',
        'summary', 'languages', 'strengths', 'availability', 'nationality',
        'level'
    ];

    protected $casts = [
        'skills' => 'json',
        'experiences' => 'json',
        'languages' => 'json',
        'strengths' => 'json',
        'availability' => 'json',
        'birth_date' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class, 'student_id');
    }
}
