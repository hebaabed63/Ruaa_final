<?php

namespace App\Http\Controllers\Api\school_manager;

use App\Http\Controllers\Controller;
use App\Models\School;
use Illuminate\Http\Request;

class SchoolController extends Controller
{
    // جلب بيانات المدرسة
    public function show($id)
    {
        $school = School::with(['achievements', 'activities', 'posts'])->findOrFail($id);
        return response()->json($school);
            return response()->json([
        'success' => true,
        'message' => 'تم جلب بيانات المدرسة بنجاح',
        'data' =>$school
      ]);
    }

    // تحديث بيانات المدرسة بالكامل
  public function update(Request $request, $id)
{
    $school = School::findOrFail($id);

    // ============ 1) Validate ================
    $request->validate([
        'name'           => 'sometimes|string|max:255',
        'description'    => 'nullable|string',
        'email'          => 'nullable|email',
        'phone'          => 'nullable|string|max:20',
        'address'        => 'nullable|string|max:255',

        // Images
        'coverImage'     => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        'logo'           => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
    ]);

    // ============ 2) Update text fields ================
    $school->name        = $request->name ?? $school->name;
    $school->description = $request->description ?? $school->description;
    $school->email       = $request->email ?? $school->email;
    $school->phone       = $request->phone ?? $school->phone;
    $school->address     = $request->address ?? $school->address;
// ============ 3) Handle cover image upload ============
if ($request->hasFile('cover_image')) {
    // Delete old image if exists - ✅ تحقق من وجود الملف قبل الحذف
    if ($school->cover_image) {
        $oldPath = public_path('storage/' . $school->cover_image);
        if (file_exists($oldPath)) {
            unlink($oldPath);
        }
    }

    $path = $request->file('cover_image')->store('schools/coverImages', 'public');
    $school->cover_image = $path;
}

// ============ 4) Handle logo upload ============
if ($request->hasFile('logo')) {
    // Delete old image if exists - ✅ تحقق من وجود الملف قبل الحذف
    if ($school->logo) {
        $oldPath = public_path('storage/' . $school->logo);
        if (file_exists($oldPath)) {
            unlink($oldPath);
        }
    }

    $path = $request->file('logo')->store('schools/logos', 'public');
    $school->logo = $path;
}

    // Save all changes
    $school->save();

     return response()->json([
        'success' => true,
        'message' => 'School updated successfully',
        'data' => [
            'school' => $school,
            'coverImage' => $school->cover_image ? asset('storage/' . $school->cover_image) : null,
            'logo' => $school->logo ? asset('storage/' . $school->logo) : null,
        ]
    ]);
}

}
