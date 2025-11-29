<?php

namespace App\Http\Controllers\Api\school_manager;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Models\SchoolManager;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class ReportController extends Controller
{
    /**
     * عرض التقارير المستلمة للمدرسة
     */
    public function index(Request $request)
    {
        try {
            $user = Auth::user();

            // الحصول على المدرسة التي يديرها المستخدم
            $schoolManager = SchoolManager::where('manager_id', $user->user_id)->first();

            if (!$schoolManager || !$schoolManager->school_id) {
                return response()->json([
                    'success' => false,
                    'message' => 'لم يتم العثور على المدرسة'
                ], 404);
            }

            $schoolId = $schoolManager->school_id;

            // الاستعلام الأساسي للتقارير الخاصة بالمدرسة فقط
            $query = Report::with(['supervisor', 'reviewer'])
                ->where('school_id', $schoolId)
                ->orderBy('created_at', 'desc');

            // البحث
            if ($request->has('search') && $request->search != '') {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                      ->orWhere('description', 'like', "%{$search}%")
                      ->orWhereHas('supervisor', function ($q) use ($search) {
                          $q->where('name', 'like', "%{$search}%");
                      });
                });
            }

            // التصفية حسب الحالة
            if ($request->has('status') && $request->status != '') {
                $query->where('status', $request->status);
            }

            // التصفية حسب الأولوية
            if ($request->has('priority') && $request->priority != '') {
                $query->where('priority', $request->priority);
            }

            // Pagination
            $perPage = $request->get('per_page', 10);
            $reports = $query->paginate($perPage);

            // تحويل البيانات لتتناسب مع الواجهة
            $transformedReports = $reports->getCollection()->map(function ($report) {
                return [
                    'id' => $report->report_id,
                    'title' => $report->title,
                    'description' => $report->description,
                    'supervisor_name' => $report->supervisor->name ?? 'مشرف غير معروف',
                    'supervisor_id' => $report->supervisor_id,
                    'submission_date' => $report->submitted_at ? $report->submitted_at->format('Y-m-d H:i') : $report->created_at->format('Y-m-d H:i'),
                    'status' => $report->status_arabic,
                    'status_value' => $report->status,
                    'priority' => $report->priority_arabic,
                    'priority_value' => $report->priority,
                    'file_url' => $report->file_url,
                    'has_file' => !empty($report->file_path),
                    'has_description' => !empty($report->description),
                    'review_comments' => $report->review_comments,
                    'reviewed_at' => $report->reviewed_at?->format('Y-m-d H:i'),
                    'reviewer_name' => $report->reviewer->name ?? null,
                    'can_download' => !empty($report->file_path),
                    'can_review' => in_array($report->status, ['submitted', 'draft']),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $transformedReports,
                'pagination' => [
                    'current_page' => $reports->currentPage(),
                    'last_page' => $reports->lastPage(),
                    'per_page' => $reports->perPage(),
                    'total' => $reports->total(),
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'فشل جلب التقارير',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * تحميل ملف التقرير
     */
    public function download($id)
    {
        try {
            $user = Auth::user();
            $schoolManager = SchoolManager::where('manager_id', $user->user_id)->first();
            $schoolId = $schoolManager->school_id ?? null;

            $report = Report::where('school_id', $schoolId)
                ->where('report_id', $id)
                ->first();

            if (!$report) {
                return response()->json([
                    'success' => false,
                    'message' => 'التقرير غير موجود'
                ], 404);
            }

            if (!$report->file_path) {
                return response()->json([
                    'success' => false,
                    'message' => 'لا يوجد ملف مرفق'
                ], 404);
            }

            if (!Storage::exists($report->file_path)) {
                return response()->json([
                    'success' => false,
                    'message' => 'الملف غير موجود'
                ], 404);
            }

            return Storage::download($report->file_path,
                $report->title . '.' . pathinfo($report->file_path, PATHINFO_EXTENSION));

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'فشل تحميل التقرير',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * تحديث حالة التقرير وإضافة ملاحظات المدير
     */
    public function updateStatus(Request $request, $id)
    {
        try {
            $validator = Validator::make($request->all(), [
                'status' => 'required|in:reviewed,approved,rejected',
                'review_comments' => 'required_if:status,rejected|string|max:1000'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'بيانات غير صحيحة',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = Auth::user();
            $schoolManager = SchoolManager::where('manager_id', $user->user_id)->first();
            $schoolId = $schoolManager->school_id ?? null;

            $report = Report::where('school_id', $schoolId)
                ->where('report_id', $id)
                ->first();

            if (!$report) {
                return response()->json([
                    'success' => false,
                    'message' => 'التقرير غير موجود'
                ], 404);
            }

            // تحديث حالة التقرير بناءً على الإجراء
            switch ($request->status) {
                case 'reviewed':
                    $report->markAsReviewed($user->user_id, $request->review_comments);
                    $message = 'تم وضع التقرير قيد المراجعة';
                    break;

                case 'approved':
                    $report->approve($user->user_id, $request->review_comments);
                    $message = 'تم اعتماد التقرير بنجاح';
                    break;

                case 'rejected':
                    $report->reject($user->user_id, $request->review_comments);
                    $message = 'تم رفض التقرير';
                    break;
            }

            return response()->json([
                'success' => true,
                'message' => $message,
                'data' => [
                    'id' => $report->report_id,
                    'status' => $report->status_arabic,
                    'status_value' => $report->status,
                    'review_comments' => $report->review_comments,
                    'reviewed_at' => $report->reviewed_at?->format('Y-m-d H:i'),
                ]
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'فشل تحديث حالة التقرير',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * الحصول على إحصائيات التقارير للمدرسة
     */
    public function getStats()
    {
        try {
            $user = Auth::user();
            $schoolManager = SchoolManager::where('manager_id', $user->user_id)->first();
            $schoolId = $schoolManager->school_id ?? null;

            if (!$schoolId) {
                return response()->json([
                    'success' => false,
                    'message' => 'لم يتم العثور على المدرسة'
                ], 404);
            }

            $stats = [
                'total' => Report::where('school_id', $schoolId)->count(),
                'draft' => Report::where('school_id', $schoolId)->where('status', 'draft')->count(),
                'submitted' => Report::where('school_id', $schoolId)->where('status', 'submitted')->count(),
                'reviewed' => Report::where('school_id', $schoolId)->where('status', 'reviewed')->count(),
                'approved' => Report::where('school_id', $schoolId)->where('status', 'approved')->count(),
                'rejected' => Report::where('school_id', $schoolId)->where('status', 'rejected')->count(),
                'with_files' => Report::where('school_id', $schoolId)->whereNotNull('file_path')->count(),
                'urgent_priority' => Report::where('school_id', $schoolId)->where('priority', 'urgent')->count(),
            ];

            return response()->json([
                'success' => true,
                'data' => $stats
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'فشل جلب الإحصائيات',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * عرض تفاصيل تقرير معين
     */
    public function show($id)
    {
        try {
            $user = Auth::user();
            $schoolManager = SchoolManager::where('manager_id', $user->user_id)->first();
            $schoolId = $schoolManager->school_id ?? null;

            $report = Report::with(['supervisor', 'reviewer', 'school'])
                ->where('school_id', $schoolId)
                ->where('report_id', $id)
                ->first();

            if (!$report) {
                return response()->json([
                    'success' => false,
                    'message' => 'التقرير غير موجود'
                ], 404);
            }

            $reportData = [
                'id' => $report->report_id,
                'title' => $report->title,
                'description' => $report->description,
                'supervisor_name' => $report->supervisor->name ?? 'مشرف غير معروف',
                'supervisor_email' => $report->supervisor->email ?? null,
                'supervisor_phone' => $report->supervisor->phone ?? null,
                'school_name' => $report->school->name ?? 'مدرسة غير معروفة',
                'submission_date' => $report->submitted_at ? $report->submitted_at->format('Y-m-d H:i') : $report->created_at->format('Y-m-d H:i'),
                'status' => $report->status_arabic,
                'status_value' => $report->status,
                'priority' => $report->priority_arabic,
                'priority_value' => $report->priority,
                'file_url' => $report->file_url,
                'has_file' => !empty($report->file_path),
                'has_description' => !empty($report->description),
                'review_comments' => $report->review_comments,
                'reviewed_at' => $report->reviewed_at?->format('Y-m-d H:i'),
                'reviewer_name' => $report->reviewer->name ?? null,
                'created_at' => $report->created_at->format('Y-m-d H:i'),
                'updated_at' => $report->updated_at->format('Y-m-d H:i'),
            ];

            return response()->json([
                'success' => true,
                'data' => $reportData
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'فشل جلب تفاصيل التقرير',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
