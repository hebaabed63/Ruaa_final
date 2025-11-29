<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Activity extends Model
{
    use HasFactory;

    protected $table = 'activities';

    protected $fillable = [
        'school_id',
        'title',
        'description',
        'images',  // هذا ممكن نخزن كـ JSON
        'date',
        'location',
    ];

    protected $casts = [
        'images' => 'array', // لتخزين الصور كمصفوفة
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
