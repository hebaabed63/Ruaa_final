<?php

namespace App\Http\Controllers\Api\school_manager;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ActivitiesController extends Controller
{
    // ===================================================
    // 1. جلب الأنشطة لمدرسة معينة
    // ===================================================
    public function index($school_id)
    {
        $data = Activity::where('school_id', $school_id)->get();

        return response()->json([
            'success' => true,
            'message' => 'تم جلب بيانات الأنشطة بنجاح',
            'data'    => $data
        ], 200);
    }

    // ===================================================
    // 2. إضافة نشاط جديد
    // ===================================================
  public function store(Request $request, $school_id)
{
    try {

        $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
            'date'        => 'nullable|date',
            'location'    => 'nullable|string|max:255',
            'images'      => 'nullable|array',
            'images.*'    => 'nullable'
        ]);

        $savedImages = [];

        // ---------------------------------
        // 1) استقبال الصور كـ FILES
        // ---------------------------------
        if ($request->hasFile('images')) {

            foreach ($request->file('images') as $img) {
                $path = $img->store('activities', 'public');
                $savedImages[] = $path;
            }
        }

        // ---------------------------------
        // 2) استقبال الصور كـ BASE64
        // ---------------------------------
        if ($request->images && is_array($request->images)) {

            foreach ($request->images as $base64Image) {

                // إذا الصورة ليست Base64 → تجاهل
                if (!is_string($base64Image) || !str_contains($base64Image, 'base64,')) {
                    continue;
                }

                // استخراج الامتداد
                preg_match('/data:image\/(\w+);base64/', $base64Image, $match);
                $extension = $match[1] ?? 'png';

                // إزالة header
                $imageData = substr($base64Image, strpos($base64Image, ',') + 1);
                $imageData = base64_decode($imageData);

                $fileName = 'activity_' . uniqid() . '.' . $extension;
                $path = 'activities/' . $fileName;

                Storage::disk('public')->put($path, $imageData);

                $savedImages[] = $path;
            }
        }

        // ----------------------
        // حفظ النشاط في DB
        // ----------------------
        $activity = Activity::create([
            'school_id'   => $school_id,
            'title'       => $request->title,
            'description' => $request->description,
            'date'        => $request->date,
            'location'    => $request->location,
            'images'      => json_encode($savedImages),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم إضافة النشاط بنجاح',
            'data'    => $activity
        ], 201);

    } catch (\Exception $e) {

        return response()->json([
            'success' => false,
            'message' => 'حدث خطأ أثناء إضافة النشاط',
            'error'   => $e->getMessage()
        ], 500);
    }
}


    // ===================================================
    // 3. تعديل نشاط
    // ===================================================
    public function update(Request $request, $id)
    {
        try {

            $activity = Activity::find($id);

            if (!$activity) {
                return response()->json([
                    'success' => false,
                    'message' => 'النشاط غير موجود'
                ], 404);
            }

            $request->validate([
                'title'       => 'nullable|string|max:255',
                'description' => 'nullable|string',
                'date'        => 'nullable|date',
                'location'    => 'nullable|string|max:255',
                'images.*'    => 'nullable|image|max:4096'
            ]);

            // تحديث الصور إذا تم رفع صور جديدة
            if ($request->hasFile('images')) {
                $savedImages = [];

                foreach ($request->file('images') as $img) {
                    $path = $img->store('activities', 'public');
                    $savedImages[] = $path;
                }

                $activity->images = json_encode($savedImages);
            }

            if ($request->filled('title'))       $activity->title       = $request->title;
            if ($request->filled('description')) $activity->description = $request->description;
            if ($request->filled('date'))        $activity->date        = $request->date;
            if ($request->filled('location'))    $activity->location    = $request->location;

            $activity->save();

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث النشاط بنجاح',
                'data'    => $activity
            ], 200);

        } catch (\Exception $e) {

            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث النشاط',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ===================================================
    // 4. حذف نشاط
    // ===================================================
    public function destroy($id)
    {
        $activity = Activity::find($id);

        if (!$activity) {
            return response()->json([
                'success' => false,
                'message' => 'النشاط غير موجود'
            ], 404);
        }

        $activity->delete();

        return response()->json([
            'success' => true,
            'message' => 'تم حذف النشاط بنجاح',
            'data'    => null
        ], 200);
    }
}
