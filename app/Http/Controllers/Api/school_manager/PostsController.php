<?php

namespace App\Http\Controllers\Api\school_manager;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\Request;

class PostsController extends Controller
{
    // ======================================================
    // 1. جلب جميع المنشورات التابعة لمدرسة معينة
    // ======================================================
    public function index($school_id)
    {
        $data = Post::where('school_id', $school_id)->orderBy('id', 'desc')->get();

        return response()->json([
            'success' => true,
            'message' => 'تم جلب المنشورات بنجاح',
            'data'    => $data
        ], 200);
    }

    // ======================================================
    // 2. إضافة منشور جديد
    // ======================================================
    public function store(Request $request, $school_id)
    {
        try {
            $request->validate([
                'text'       => 'nullable|string',
                'images.*'   => 'nullable|image|max:4096',
            ]);

            // -------- حفظ الصور (اختياري) --------
            $savedImages = [];

            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $img) {
                    $path = $img->store('posts', 'public');
                    $savedImages[] = $path;
                }
            }

            $post = Post::create([
                'school_id' => $school_id,
                'text'      => $request->text,
                'images'    => json_encode($savedImages),
                'timestamp' => now(),
                'likes'     => 0,
                'comments'  => 0,
                'liked'     => false,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'تم إضافة المنشور بنجاح',
                'data'    => $post
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء إضافة المنشور',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    // ======================================================
    // 3. تعديل منشور
    // ======================================================
    public function update(Request $request, $id)
    {
        try {
            $post = Post::find($id);

            if (!$post) {
                return response()->json([
                    'success' => false,
                    'message' => 'المنشور غير موجود'
                ], 404);
            }

            $request->validate([
                'text'       => 'nullable|string',
                'images.*'   => 'nullable|image|max:4096',
            ]);

            // تحديث الصور إذا تم رفع صور جديدة
            if ($request->hasFile('images')) {
                $savedImages = [];

                foreach ($request->file('images') as $img) {
                    $path = $img->store('posts', 'public');
                    $savedImages[] = $path;
                }

                $post->images = json_encode($savedImages);
            }

            if ($request->filled('text')) {
                $post->text = $request->text;
            }

            $post->save();

            return response()->json([
                'success' => true,
                'message' => 'تم تحديث المنشور بنجاح',
                'data'    => $post
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء تحديث المنشور',
                'error'   => $e->getMessage()
            ], 500);
        }
    }

    // ======================================================
    // 4. حذف منشور
    // ======================================================
    public function destroy($id)
    {
        $post = Post::find($id);

        if (!$post) {
            return response()->json([
                'success' => false,
                'message' => 'المنشور غير موجود'
            ], 404);
        }

        $post->delete();

        return response()->json([
            'success' => true,
            'message' => 'تم حذف المنشور بنجاح',
            'data'    => null
        ], 200);
    }

    // ======================================================
    // 5. Toggle Like (إعجاب/إزالة الإعجاب)
    // ======================================================
    public function toggleLike($id)
    {
        $post = Post::find($id);

        if (!$post) {
            return response()->json([
                'success' => false,
                'message' => 'المنشور غير موجود'
            ], 404);
        }

        // تبديل حالة الإعجاب
        $post->liked = !$post->liked;

        // إدارة عدد الإعجابات
        if ($post->liked) {
            $post->likes = $post->likes + 1;
        } else {
            $post->likes = max(0, $post->likes - 1);
        }

        $post->save();

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث الإعجاب بنجاح',
            'data'    => $post
        ], 200);
    }
}
