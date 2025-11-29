<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'text',
        'images',
        'timestamp',
        'likes',
        'comments',
        'liked',
    ];

    protected $casts = [
        'images' => 'array',
        'timestamp' => 'datetime',
        'likes' => 'integer',
        'comments' => 'integer',
        'liked' => 'boolean',
    ];

    public function school()
    {
        return $this->belongsTo(School::class);
    }
}

