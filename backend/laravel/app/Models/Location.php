<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Location extends Model
{
    protected $fillable = [
        'user_id','lat','lng','accuracy','speed','bearing','metadata','tracked_at'
    ];

    protected $casts = [
        'metadata' => 'array',
        'tracked_at' => 'datetime',
    ];
}
