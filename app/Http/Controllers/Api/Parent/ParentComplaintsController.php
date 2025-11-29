<?php

namespace App\Http\Controllers\Api\parent;

use App\Http\Controllers\Controller;
use App\Models\Complaint;
use App\Models\ParentChild;
use Illuminate\Http\Request;

class ParentComplaintsController extends Controller
{
    /**
     * Ensure the authenticated user is a parent (role = 3)
     */
    private function ensureParent($user)
    {
        if (($user->role ?? null) !== 3) {
            abort(response()->json([
                'success' => false,
                'message' => 'غير مصرح لك بالوصول لهذه الصفحة'
            ], 403));
        }
    }

    /**
     * Get metadata: complaint types + children's schools
     * GET /api/parent/complaints/meta
     */
    public function meta(Request $request)
    {
        $user = $request->user();
        $this->ensureParent($user);

        // Complaint types
        $types = [
            ['key' => 'transport', 'label' => 'مشكلة النقل'],
            ['key' => 'evaluation', 'label' => 'مشكلة التقييم'],
            ['key' => 'communication', 'label' => 'التواصل'],
            ['key' => 'discipline', 'label' => 'الانضباط'],
            ['key' => 'other', 'label' => 'أخرى'],
        ];

        // Get children's schools
        $childrenSchools = ParentChild::where('parent_id', $user->user_id)
            ->with(['school:school_id,name'])
            ->get()
            ->map(fn($r) => [
                'school_id' => $r->school_id,
                'school_name' => $r->school->name ?? 'مدرسة',
                'child_name' => $r->child_name,
            ])
            ->values();

        return response()->json([
            'success' => true,
            'data' => [
                'types' => $types,
                'children_schools' => $childrenSchools
            ]
        ]);
    }

    /**
     * Get all complaints for the authenticated parent
     * GET /api/parent/complaints
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $this->ensureParent($user);

        $items = Complaint::with(['school:school_id,name'])
            ->where('parent_id', $user->user_id)
            ->orderByDesc('id')
            ->get()
            ->map(function ($c) {
                return [
                    'id' => $c->id,
                    'school_id' => $c->school_id,
                    'school_name' => $c->school->name ?? 'مدرسة',
                    'type' => $c->type,
                    'description' => $c->description,
                    'status' => $c->status,
                    'attachment_path' => $c->attachment_path,
                    'created_at' => $c->created_at,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $items
        ]);
    }

    /**
     * Create a new complaint
     * POST /api/parent/complaints
     */
    public function store(Request $request)
    {
        $user = $request->user();
        $this->ensureParent($user);

        $data = $request->validate([
            'school_id' => ['required', 'exists:schools,school_id'],
            'type' => ['required', 'in:transport,evaluation,communication,discipline,other'],
            'description' => ['required', 'string'],
            'attachment' => ['nullable', 'file', 'max:4096'], // Max 4MB
        ]);

        // Handle file upload
        $path = null;
        if ($request->hasFile('attachment')) {
            $path = $request->file('attachment')->store('complaints', 'public');
        }

        // Create complaint
        $complaint = Complaint::create([
            'parent_id' => $user->user_id,
            'school_id' => $data['school_id'],
            'type' => $data['type'],
            'description' => $data['description'],
            'attachment_path' => $path,
            'status' => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم إرسال الشكوى بنجاح',
            'data' => [
                'complaint_id' => $complaint->id
            ]
        ], 201);
    }
}
