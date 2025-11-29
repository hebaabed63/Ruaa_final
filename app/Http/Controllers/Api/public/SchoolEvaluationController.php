<?php

namespace App\Http\Controllers\Api\public;

use App\Http\Controllers\Controller;
use App\Models\Evaluation;
use Illuminate\Http\Request;

class SchoolEvaluationController extends Controller
{
   public function getSchoolEvaluation($schoolId)
{
    // جلب كل التقييمات الخاصة بالمدرسة
    $evaluations = Evaluation::with('evaluationCriteria.criterion')
        ->where('school_id', $schoolId)
        ->get();

    if ($evaluations->isEmpty()) {
        return response()->json([
            'message' => 'No evaluation found',
        ], 404);
    }

    // استخراج كل المعايير من كل التقييمات في Collection واحدة
    $allCriteria = $evaluations->flatMap(function ($evaluation) {
        return $evaluation->evaluationCriteria;
    });

    // حساب التقييم العام (متوسط score من 5)
    $rating = round($allCriteria->avg('score'), 2);

       $supervisorComment = $evaluations
    ->whereNotNull('supervisor_id')
    ->pluck('comment')
    ->first();


    // حساب متوسط كل معيار وترتيبها
    $criteriaList = $allCriteria
        ->groupBy('criterion_id')
        ->map(function ($items) {
            return [
                'label' => optional($items->first()->criterion)->name,
                'percentage' => round($items->avg('score'), 2),
            ];
        })
        ->values(); // لتحويله لمصفوفة بدون مفاتيح IDs

    
    return response()->json([
        'school_id' => $schoolId,
        'rating'    => $rating,                   // متوسط كل المعايير
        'votes'     => $evaluations->count(),     // عدد التقييمات
        'criteria'  => $criteriaList,             // متوسط كل معيار
        'comment'   =>  $supervisorComment,                      // لا يوجد Comment موحد
    ]);
}

}
