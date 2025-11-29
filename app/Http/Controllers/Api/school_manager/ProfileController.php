<?php

namespace App\Http\Controllers\Api\school_manager;

use App\Http\Controllers\Controller;
use App\Models\SchoolManager;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\JsonResponse;

class ProfileController extends Controller
{
   public function getProfile(Request $request): JsonResponse
{
    try {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'غير مصادق'
            ], 401);
        }
          $school = SchoolManager::with('school')
            ->where('manager_id',$user->user_id)->first();
          

        $data = [
            'id' => $user->user_id,
            'fullName' => $user->name ?? ($user->full_name ?? 'مستخدم'),
            'email' => $user->email,
            'role' => $user->role ?? '3',
            'school_id' => $school->school_id ?? null,
            'school' => $school->school ?? null, // منه يجيب المدرسه كامله
        ];

        return response()->json([
            'success' => true,
            'data' => $data,
        ], 200);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'حدث خطأ أثناء جلب الملف الشخصي',
            'error' => $e->getMessage()
        ], 500);
    }
}

}
