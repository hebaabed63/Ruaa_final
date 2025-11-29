<?php

namespace App\Http\Controllers\Api\school_manager;

use App\Http\Controllers\Controller;
use App\Models\Complaint;
use App\Models\SchoolManager;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class ComplaintsController extends Controller
{
    /**
     * Get all complaints for the school
     */
    public function index(Request $request)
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
                ->where('manager_id', $user->user_id)->first();
            $schoolId = $school->school_id ?? null;
            if (!$schoolId) {
                return response()->json([
                    'success' => false,
                    'message' => 'لم يتم العثور على المدرسة'
                ], 404);
            }

            // Get complaints with parent info
            $complaints = Complaint::where('school_id', $schoolId)
                ->with(['parent:user_id,name,email'])
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(function ($complaint) {
                    return [
                        'id' => $complaint->id,
                        'sender' => $complaint->parent->name ?? 'غير معروف',
                        'role' => 4,
                        'type' => $this->getTypeInArabic($complaint->type),
                        'date' => $complaint->created_at ? $complaint->created_at->format('Y-m-d') : 'غير محدد',
                        'status' => $this->getStatusInArabic($complaint->status),
                        'summary' => $this->getSummary($complaint->description),
                        'details' => $complaint->description,
                        'attachment' => $complaint->attachment_path
                            ? url('storage/' . $complaint->attachment_path)
                            : null,
                        'response' => $complaint->response,
                        'responded_at' => $complaint->responded_at,
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $complaints,
                'stats' => [
                    'new' => $complaints->where('status', 'جديدة')->count(),
                    'in_progress' => $complaints->where('status', 'قيد المعالجة')->count(),
                    'closed' => $complaints->where('status', 'مغلقة')->count(),
                ]
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'فشل جلب الشكاوى',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get single complaint details
     */
    public function show($id)
    {
        try {
            $user = Auth::user();
            $school = SchoolManager::with('school')
                ->where('manager_id', $user->user_id)->first();
            $schoolId = $school->school_id ?? null;

            $complaint = Complaint::where('school_id', $schoolId)
                ->where('id', $id)
                ->with(['parent:user_id,name,email,phone'])
                ->first();

            if (!$complaint) {
                return response()->json([
                    'success' => false,
                    'message' => 'الشكوى غير موجودة'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $complaint->id,
                    'sender' => $complaint->parent->name ?? 'غير معروف',
                    'email' => $complaint->parent->email ?? '',
                    'phone' => $complaint->parent->phone ?? '',
                    'role' => 'ولي أمر',
                    'type' => $this->getTypeInArabic($complaint->type),
                    'date' => $complaint->created_at->format('Y-m-d H:i'),
                    'status' => $this->getStatusInArabic($complaint->status),
                    'description' => $complaint->description,
                    'attachment' => $complaint->attachment_path
                        ? url('storage/' . $complaint->attachment_path)
                        : null,
                    'response' => $complaint->response,
                    'responded_at' => $complaint->responded_at,
                ]
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'فشل جلب تفاصيل الشكوى',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update complaint status
     */
  /**
 * Update complaint status
 */
public function updateStatus(Request $request, $id)
{
    try {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,in_review,responded,rejected'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'بيانات غير صحيحة',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = Auth::user();
        $school = SchoolManager::with('school')
            ->where('manager_id', $user->user_id)->first();
        $schoolId = $school->school_id ?? null;
        $complaint = Complaint::where('school_id', $schoolId)
            ->where('id', $id)
            ->first();

        if (!$complaint) {
            return response()->json([
                'success' => false,
                'message' => 'الشكوى غير موجودة'
            ], 404);
        }

        $complaint->status = $request->status;
        $complaint->save();

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث حالة الشكوى بنجاح',
            'data' => [
                'id' => $complaint->id,
                'status' => $this->getStatusInArabic($complaint->status)
            ]
        ], 200);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'فشل تحديث حالة الشكوى',
            'error' => $e->getMessage()
        ], 500);
    }
}
    /**
     * Submit response to complaint
     */
/**
 * Submit response to complaint
 */
public function submitResponse(Request $request, $id)
{
    try {
        $validator = Validator::make($request->all(), [
            'response' => 'required|string|min:10',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'الرد يجب أن يحتوي على 10 أحرف على الأقل',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = Auth::user();
        $school = SchoolManager::with('school')
            ->where('manager_id', $user->user_id)->first();
        $schoolId = $school->school_id ?? null;
        $complaint = Complaint::where('school_id', $schoolId)
            ->where('id', $id)
            ->first();

        if (!$complaint) {
            return response()->json([
                'success' => false,
                'message' => 'الشكوى غير موجودة'
            ], 404);
        }

        $complaint->response = $request->response;
        $complaint->status = 'responded'; // تغيير من 'closed' إلى 'responded'
        $complaint->responded_at = now();
        $complaint->save();

        // TODO: إرسال إشعار لولي الأمر

        return response()->json([
            'success' => true,
            'message' => 'تم إرسال الرد بنجاح',
            'data' => [
                'id' => $complaint->id,
                'status' => $this->getStatusInArabic($complaint->status),
                'response' => $complaint->response,
                'responded_at' => $complaint->responded_at
            ]
        ], 200);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'فشل إرسال الرد',
            'error' => $e->getMessage()
        ], 500);
    }
}

    /**
     * Helper: Get type in Arabic
     */
   /**
 * Helper: Get type in Arabic
 */
private function getTypeInArabic($type)
{
    $types = [
        'transport' => 'مواصلات',
        'evaluation' => 'تقييم',
        'communication' => 'تواصل',
        'discipline' => 'انضباط',
        'other' => 'أخرى'
    ];

    return $types[$type] ?? $type;
}

    /**
     * Helper: Get status in Arabic
     */
  /**
 * Helper: Get status in Arabic
 */
private function getStatusInArabic($status)
{
    $statuses = [
        'pending' => 'جديدة',
        'in_review' => 'قيد المراجعة',
        'responded' => 'تم الرد',
        'rejected' => 'مرفوضة'
    ];

    return $statuses[$status] ?? $status;
}

    /**
     * Helper: Get summary (first 100 characters)
     */
    private function getSummary($description)
    {
        return mb_strlen($description) > 100
            ? mb_substr($description, 0, 100) . '...'
            : $description;
    }
}
