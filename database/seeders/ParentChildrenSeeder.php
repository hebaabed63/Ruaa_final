<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ParentChildrenSeeder extends Seeder
{
    public function run()
    {
        $children = [
            [
                'parent_id' => 16,        // ID ولي الأمر
                'school_id' => 50,         // ID المدرسة
                'child_name' => 'سلمى ',
                'child_grade' => 'الصف الخامس',
                'child_section' => 'أ',
                'status' => 'active',
                'enrollment_date' => '2022-09-01',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'parent_id' => 16,
                'school_id' => 54,
                'child_name' => 'أحمد ',
                'child_grade' => 'الصف الثاني',
                'child_section' => 'ب',
                'status' => 'active',
                'enrollment_date' => '2023-09-01',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'parent_id' => 18,
                'school_id' => 55,
                'child_name' => 'ليان ',
                'child_grade' => 'الأول الثانوي',
                'child_section' => 'ج',
                'status' => 'active',
                'enrollment_date' => '2021-09-01',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'parent_id' =>17,
                'school_id' => 59,
                'child_name' => 'زياد ',
                'child_grade' => 'السابع',
                'child_section' => 'د',
                'status' => 'active',
                'enrollment_date' => '2022-09-01',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'parent_id' => 17,
                'school_id' => 60,
                'child_name' => 'مرح ',
                'child_grade' => 'الثامن',
                'child_section' => 'أ',
                'status' => 'transferred',
                'enrollment_date' => '2020-09-01',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        DB::table('parent_children')->insert($children);
    }
}
