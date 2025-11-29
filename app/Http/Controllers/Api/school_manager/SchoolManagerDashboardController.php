<?php

namespace App\Http\Controllers\Api\school_manager;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\School;
use App\Models\SchoolManager;
use App\Models\User;
use Illuminate\Support\Facades\Auth;

class SchoolManagerDashboardController extends Controller
{
    /**
     * إرجاع إحصائيات المدير
     */
    public function getManagerStats(Request $request)
    {
        try {
            $manager = Auth::user();

            // تحقق أن المستخدم مدير (role = 2)
            if (!$manager || $manager->role != 2) {
                return response()->json([
                    'success' => false,
                    'message' => 'غير مصرح لك بعرض هذه البيانات.'
                ], 403);
            }

            // نحصل على المدرسة التي يديرها
            $school = SchoolManager::with('school')
            ->where('manager_id',$manager->user_id)->first();
          
            if (!$school) {
                return response()->json([
                    'success' => true,
                    'data' => [
                        'totalTeachers' => 0,
                        'totalStudents' => 0,
                        'totalClasses' => 0,
                        'achievementsCount' => 0,
                    ]
                ]);
            }

            // نرجع الإحصائيات من جدول المدرسة
            $stats = [
                'totalTeachers' => $school->school->teachers_count ?? 0,
                'totalStudents' => $school->school->students_count ?? 0,
                'totalClasses' => $school->school->totalClasses?? 0, // مؤقت: يمكن استبداله بجدول الفصول لاحقاً
                'achievementsCount' =>  0,
            ];


            return response()->json([
                'success' => true,
                'data' => $stats,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء جلب الإحصائيات.',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
