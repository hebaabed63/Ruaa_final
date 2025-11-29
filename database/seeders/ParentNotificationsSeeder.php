<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ParentNotificationsSeeder extends Seeder
{
    public function run()
    {
        $notifications = [
            [
                'user_id' => 8, // ولي أمر
                'title' => 'تنبيه بخصوص تقييم المدرسة',
                'message' => 'لم تقم بعد بتقييم مدرسة طفلك لهذا الفصل. نرجو منك تعبئة التقييم.',
                'type' => 'info',
                'is_read' => false,
                'related_school_id' => 1,
                'read_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'user_id' => 8,
                'title' => 'تم استلام التقييم بنجاح',
                'message' => 'شكراً لك! تم تسجيل تقييمك لمدرسة اليرموك.',
                'type' => 'success',
                'is_read' => true,
                'related_school_id' => 1,
                'read_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'user_id' => 6,
                'title' => 'تحذير بخصوص تغيّب الطالب',
                'message' => 'تم تسجيل ثلاث غيابات غير مبررة هذا الأسبوع.',
                'type' => 'warning',
                'is_read' => false,
                'related_school_id' => 2,
                'read_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'user_id' => 7,
                'title' => 'تنبيه مهم',
                'message' => 'سيتم عقد اجتماع لأولياء الأمور في يوم الثلاثاء القادم.',
                'type' => 'alert',
                'is_read' => false,
                'related_school_id' => 2,
                'read_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'user_id' => 8,
                'title' => 'تم نقل الطالب',
                'message' => 'تم نقل ابنك إلى مدرسة أخرى بناءً على طلبكم.',
                'type' => 'info',
                'is_read' => true,
                'related_school_id' => null, // ما في مدرسة مرتبطة
                'read_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        DB::table('parent_notifications')->insert($notifications);
    }
}
