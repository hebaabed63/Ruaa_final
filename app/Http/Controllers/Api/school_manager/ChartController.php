<?php

namespace App\Http\Controllers\Api\school_manager;

use App\Http\Controllers\Controller;
use App\Models\Evaluation;
use App\Models\School;
use Illuminate\Http\Request;

class ChartController extends Controller
{
    public function index($type)
    {
        switch($type) {
            case 'evaluations':
                return $this->evaluationsChart();
            case 'exams':
                return $this->examsChart();
            case 'ratings':
                return $this->ratingsChart();
            case 'stages':
                return $this->stagesChart();
            case 'reports':
                return $this->reportsChart();
            case 'students':
                return $this->studentsChart();
            default:
                return response()->json([
                    'success' => false,
                    'message' => 'نوع غير مدعوم'
                ], 400);
        }
    }

    private function evaluationsChart()
    {
        // مثال: إحصائيات التقييمات الشهرية
        $data = Evaluation::selectRaw("MONTH(created_at) as month, COUNT(*) as value")
                          ->groupByRaw("MONTH(created_at)")
                          ->get();
        return response()->json(['success' => true, 'data' => $data]);
    }

    private function examsChart()
    {
        // مثال: نسبة النجاح/الرسوب
        $data = [
            ['status' => 'نجاح', 'value' => 350],
            ['status' => 'رسوب', 'value' => 50]
        ];
        return response()->json(['success' => true, 'data' => $data]);
    }

    private function ratingsChart()
    {
        $avgRating = School::avg('rating');
        $positive = 1024;
        $constructive = 546;
        $notes = 78;

    return response()->json([
        'success' => true,
        'data' => [
            'average' => $avgRating,
            'positive' => $positive,
            'constructive' => $constructive,
            'notes' => $notes,
        ],
    ]);
        return response()->json(['success' => true, 'data' => ['average' => $avgRating]]);
    }

    private function stagesChart()
    {
        $data = [
            ['stage' => 'ابتدائي', 'students' => 200],
            ['stage' => 'اعدادي', 'students' => 150],
            ['stage' => 'ثانوي', 'students' => 170],
        ];
        return response()->json(['success' => true, 'data' => $data]);
    }

    private function reportsChart()
    {
        $data = [
            ['month' => 'Jan', 'value' => 10],
            ['month' => 'Feb', 'value' => 8],
            ['month' => 'Mar', 'value' => 12],
        ];
        return response()->json(['success' => true, 'data' => $data]);
    }

    private function studentsChart()
    {
        $data = [
            ['month' => 'Jan', 'value' => 30],
            ['month' => 'Feb', 'value' => 45],
            ['month' => 'Mar', 'value' => 50],
        ];
        return response()->json(['success' => true, 'data' => $data]);
    }
}

