<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StagioNotification extends Model
{
    protected $table = 'stagio_notifications';

    protected $fillable = [
        'user_id', 'title', 'message', 'type', 'data', 'read_status'
    ];

    protected $casts = [
        'read_status' => 'boolean',
        'data' => 'json',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
