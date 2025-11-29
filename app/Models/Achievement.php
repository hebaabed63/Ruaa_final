<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Achievement extends Model
{
    use HasFactory;

    protected $table = 'achievements';

    protected $fillable = [
        'school_id',
        'title',
        'description',
        'image',
        'date',
    ];

    protected $casts = [
        'date' => 'date',
    ];

    /**
     * العلاقة مع المدرسة
     */
    public function school()
    {
        return $this->belongsTo(School::class, 'school_id', 'school_id');
    }





    
}
