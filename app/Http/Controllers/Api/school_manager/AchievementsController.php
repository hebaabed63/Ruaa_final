<?php

namespace App\Http\Controllers\Api\school_manager;

use App\Http\Controllers\Controller;
use App\Models\Achievement;
use Illuminate\Http\Request;
use SebastianBergmann\Environment\Console;

class AchievementsController extends Controller
{
    // ===================================================
    // جلب كل إنجازات مدرسة معينة
    // ===================================================
    public function index($school_id)
{
    $data = Achievement::where('school_id', $school_id)->get();

    $data = $data->map(function ($item) {
        $item->image_url = asset('storage/' . $item->image);
        return $item;
    });

    return response()->json([
        'success' => true,
        'message' => 'تم جلب بيانات الإنجازات بنجاح',
        'data'    => $data
    ], 200);
}


    // ===================================================
    // إضافة إنجاز جديد
    // ===================================================
    public function store(Request $request, $school_id)
    {
        try {

            $request->validate([
                'title'       => 'required|string|max:255',
                'description' => 'nullable|string',
                'date'        => 'nullable|date',
                'image'       => 'nullable|image|max:2048',
            ]);

            // حفظ الصورة اختياري
            $imagePath = null;
            if ($request->hasFile('image')) {
                $imagePath = $request->file('image')->store('achievements', 'public');
            }

            $achievement = Achievement::create([
                'school_id'   => $school_id,
                'title'       => $request->title,
                'description' => $request->description,
                'date'        => $request->date,
                'image'       => $imagePath,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'تم إضافة الإنجاز بنجاح',
                'data'    => $achievement
            ], 201);

        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء إضافة الإنجاز',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    // ===================================================
    // تعديل إنجاز
    // ===================================================
  public function update(Request $request, $id)
{
    try {
        $achievement = Achievement::find($id);

        if (!$achievement) {
            return response()->json([
                'success' => false,
                'message' => 'الإنجاز غير موجود'
            ], 404);
        }

        $request->validate([
            'title'       => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'date'        => 'nullable|date',
            'image'       => 'nullable|image|max:2048',
        ]);

        // إذا تم رفع صورة جديدة
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('achievements', 'public');
            $achievement->image = $imagePath;
        }

        // تحديث الحقول مهما كانت القيمة
        $achievement->title       = $request->input('title', $achievement->title);
        $achievement->description = $request->input('description', $achievement->description);
        $achievement->date        = $request->input('date', $achievement->date);

        $achievement->save();

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث الإنجاز بنجاح',
            'data'    =>$achievement
        ], 200);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'حدث خطأ أثناء تحديث الإنجاز',
            'error' => $e->getMessage()
        ], 500);
    }
}


    // ===================================================
    // حذف إنجاز
    // ===================================================
    public function destroy($id)
    {
        $achievement = Achievement::find($id);

        if (!$achievement) {
            return response()->json([
                'success' => false,
                'message' => 'الإنجاز غير موجود'
            ], 404);
        }

        $achievement->delete();

        return response()->json([
            'success' => true,
            'message' => 'تم حذف الإنجاز بنجاح',
            'data'    => null
        ], 200);
    }
}
