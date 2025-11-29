<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class StudentReportsSeeder extends Seeder
{
    public function run()
    {
        $reports = [
            [
                'student_id' => 1,
                'term' => '2024-2025-1',
                'summary' => json_encode([
                    'behavior' => 'جيد جداً',
                    'participation' => 'ممتاز',
                    'notes' => 'طالب نشيط وملتزم.'
                ]),
                'attendance' => json_encode([
                    'present' => 45,
                    'absent' => 2,
                    'late' => 1
                ]),
                'activity' => json_encode([
                    'sports' => 'كرة القدم',
                    'club' => 'الروبوت',
                    'events' => ['يوم اللغة العربية', 'أسبوع العلوم']
                ]),
                'grades' => json_encode([
                    'math' => 93,
                    'arabic' => 88,
                    'english' => 90,
                    'science' => 95
                ]),
                'homeworks' => json_encode([
                    'completed' => 38,
                    'missing' => 2
                ]),
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'student_id' => 1,
                'term' => '2024-2025-2',
                'summary' => json_encode([
                    'behavior' => 'ممتاز',
                    'participation' => 'جيد جداً',
                    'notes' => 'تحسن في مهارات القراءة.'
                ]),
                'attendance' => json_encode([
                    'present' => 43,
                    'absent' => 1,
                    'late' => 0
                ]),
                'activity' => json_encode([
                    'sports' => 'سباحة',
                    'club' => 'العلوم',
                    'events' => ['معرض الفن', 'مهرجان الرياضيات']
                ]),
                'grades' => json_encode([
                    'math' => 95,
                    'arabic' => 90,
                    'english' => 91,
                    'science' => 96
                ]),
                'homeworks' => json_encode([
                    'completed' => 40,
                    'missing' => 0
                ]),
                'created_at' => now(),
                'updated_at' => now(),
            ],

            [
                'student_id' => 2,
                'term' => '2024-2025-1',
                'summary' => json_encode([
                    'behavior' => 'جيد',
                    'participation' => 'متوسط',
                    'notes' => 'يحتاج دعم في الرياضيات.'
                ]),
                'attendance' => json_encode([
                    'present' => 40,
                    'absent' => 5,
                    'late' => 3
                ]),
                'activity' => json_encode([
                    'sports' => 'تنِس',
                    'club' => 'البرمجة',
                    'events' => ['المعرض الدولي للعلوم']
                ]),
                'grades' => json_encode([
                    'math' => 75,
                    'arabic' => 82,
                    'english' => 78,
                    'science' => 80
                ]),
                'homeworks' => json_encode([
                    'completed' => 30,
                    'missing' => 5
                ]),
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        DB::table('student_reports')->insert($reports);
    }
}
