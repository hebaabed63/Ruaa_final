<?php

namespace App\Http\Controllers\Api\Supervisor;

use App\Http\Controllers\Controller;
use App\Models\Evaluation;
use App\Models\Criterion;
use App\Models\School;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class EvaluationController extends Controller
{
    /**
     * Get all schools supervised by the authenticated supervisor
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function getSupervisedSchools()
    {
        $supervisor = Auth::user();
        
        $schools = $supervisor->supervisedSchools()
            ->select('schools.school_id', 'schools.name', 'schools.english_name')
            ->get();
            
        return response()->json([
            'success' => true,
            'data' => $schools
        ]);
    }

    /**
     * Get evaluation criteria
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function getCriteria()
    {
        $criteria = Criterion::query()
            ->get(['criterion_id', 'name', 'description']);
            
        return response()->json([
            'success' => true,
            'data' => $criteria
        ]);
    }

    /**
     * Submit a new evaluation
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function storeEvaluation(Request $request)
    {
        $request->validate([
            'school_id' => 'required|exists:schools,school_id',
            'criteria' => 'required|array',
            'criteria.*.criterion_id' => 'required|exists:criteria,criterion_id',
            'criteria.*.score' => 'required|numeric|min:0|max:10',
            'comment' => 'nullable|string|max:1000',
        ]);

        $supervisor = Auth::user();
        $schoolId = $request->input('school_id');

        // Check if the supervisor is authorized to evaluate this school
        if (!$supervisor->supervisedSchools()->where('schools.school_id', $schoolId)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'You are not authorized to evaluate this school.'
            ], 403);
        }

        return DB::transaction(function () use ($request, $supervisor, $schoolId) {
            // Create the evaluation
            $evaluation = Evaluation::create([
                'school_id' => $schoolId,
                'supervisor_id' => $supervisor->user_id,
                'comment' => $request->input('comment'),
                'date' => now(),
            ]);

            // Save evaluation criteria
            $totalScore = 0;
            $criteriaCount = count($request->input('criteria'));
            
            foreach ($request->input('criteria') as $criterion) {
                $evaluation->criteria()->create([
                    'criterion_id' => $criterion['criterion_id'],
                    'score' => $criterion['score']
                ]);
                $totalScore += $criterion['score'];
            }

            // Calculate and update school's average rating
            $averageRating = $totalScore / $criteriaCount;
            $school = School::find($schoolId);
            
            // Calculate new average rating considering all evaluations
            $newRatingData = Evaluation::join('evaluation_criteria', 'evaluations.evaluation_id', '=', 'evaluation_criteria.evaluation_id')
                ->where('evaluations.school_id', $schoolId)
                ->selectRaw('AVG(evaluation_criteria.score) as avg_rating, COUNT(DISTINCT evaluations.evaluation_id) as total_evaluations')
                ->first();

            $school->update([
                'rating' => $newRatingData->avg_rating,
                'reviews_count' => $newRatingData->total_evaluations
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Evaluation submitted successfully',
                'data' => $evaluation->load('criteria')
            ]);
        });
    }

    /**
     * Get evaluation history for a school
     *
     * @param int $schoolId
     * @return \Illuminate\Http\JsonResponse
     */
    public function getEvaluationHistory($schoolId)
    {
        $supervisor = Auth::user();

        // Verify the supervisor has access to this school
        if (!$supervisor->supervisedSchools()->where('schools.school_id', $schoolId)->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'You are not authorized to view evaluations for this school.'
            ], 403);
        }

        $evaluations = Evaluation::with(['criteria', 'supervisor'])
            ->where('school_id', $schoolId)
            ->where('supervisor_id', $supervisor->user_id)
            ->orderBy('date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $evaluations
        ]);
    }
}
