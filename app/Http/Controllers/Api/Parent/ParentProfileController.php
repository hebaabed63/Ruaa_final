<?php

namespace App\Http\Controllers\Api\Parent;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\ParentChild;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class ParentProfileController extends Controller
{
    /**
     * Get parent profile with children and schools
     * GET /api/parent/profile
     */
    public function show(Request $request)
    {
        try {
            $user = $request->user();

            // Check if user is authenticated and has parent role (role = 3)
            if (!$user || $user->role !== 3) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized. Parent access only.',
                ], 403);
            }

            // Get parent profile data with children and schools
            $profileData = $this->mapParentProfile($user);

            return response()->json([
                'success' => true,
                'data' => $profileData,
            ], 200);
        } catch (\Exception $e) {
            Log::error('Error fetching parent profile: ' . $e->getMessage(), [
                'user_id' => $request->user()?->user_id,
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch profile data.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Update parent profile
     * PUT /api/parent/profile
     */
    public function update(Request $request)
    {
        try {
            $user = $request->user();

            // Check if user is authenticated and has parent role
            if (!$user || $user->role !== 3) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized. Parent access only.',
                ], 403);
            }

            // Validation rules
            $validator = Validator::make($request->all(), [
                'fullName' => 'required|string|min:3|max:50',
                'phone' => ['required', 'string', 'regex:/^[+]?[0-9]{10,15}$/'],
                'address' => 'required|string|min:5|max:200',
            ], [
                'fullName.required' => 'Full name is required.',
                'fullName.min' => 'Full name must be at least 3 characters.',
                'fullName.max' => 'Full name must not exceed 50 characters.',
                'phone.required' => 'Phone number is required.',
                'phone.regex' => 'Phone number format is invalid. Must be 10-15 digits.',
                'address.required' => 'Address is required.',
                'address.min' => 'Address must be at least 5 characters.',
                'address.max' => 'Address must not exceed 200 characters.',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed.',
                    'errors' => $validator->errors(),
                ], 422);
            }

            // Update user profile
            $user->name = $request->input('fullName');
            $user->phone = $request->input('phone');
            $user->address = $request->input('address');
            $user->save();

            // Return updated profile
            $profileData = $this->mapParentProfile($user->fresh());

            return response()->json([
                'success' => true,
                'message' => 'Profile updated successfully.',
                'data' => $profileData,
            ], 200);
        } catch (\Exception $e) {
            Log::error('Error updating parent profile: ' . $e->getMessage(), [
                'user_id' => $request->user()?->user_id,
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to update profile.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Update parent profile avatar/image
     * POST /api/parent/profile/avatar
     */
    public function updateAvatar(Request $request)
    {
        try {
            $user = $request->user();

            // Check if user is authenticated and has parent role
            if (!$user || $user->role !== 3) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized. Parent access only.',
                ], 403);
            }

            // Validation rules for avatar
            $validator = Validator::make($request->all(), [
                'avatar' => [
                    'required',
                    'image',
                    'mimes:jpg,jpeg,png,webp',
                    'max:5120', // 5MB
                    'dimensions:min_width=100,min_height=100,max_width=2000,max_height=2000'
                ],
            ], [
                'avatar.required' => 'Avatar image is required.',
                'avatar.image' => 'File must be an image.',
                'avatar.mimes' => 'Avatar must be a file of type: jpg, jpeg, png, webp.',
                'avatar.max' => 'Avatar size must not exceed 5MB.',
                'avatar.dimensions' => 'Avatar dimensions must be between 100x100 and 2000x2000 pixels.',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed.',
                    'errors' => $validator->errors(),
                ], 422);
            }

            // Delete old avatar if exists
            if ($user->profile_image) {
                $oldPath = str_replace('/storage/', '', parse_url($user->profile_image, PHP_URL_PATH));
                if (Storage::disk('public')->exists($oldPath)) {
                    Storage::disk('public')->delete($oldPath);
                }
            }

            $file = $request->file('avatar');
            $timestamp = time();
            $extension = $file->getClientOriginalExtension();
            $filename = "parent_{$user->user_id}_file_{$timestamp}.{$extension}";

            // يتم حفظ الملف داخل storage/app/public/avatars
            $path = $file->storeAs('avatars', $filename, 'public');

            // بناء الرابط الكامل للصورة للـ frontend
            $imageUrl = asset('storage/' . $path);

            // تحديث الداتا بيز
            $user->profile_image = $imageUrl;
            $user->save();


            return response()->json([
                'success' => true,
                'message' => 'Avatar updated successfully.',
                'data' => [
                    'profileImage' => $imageUrl,
                ],
            ], 200);
        } catch (\Exception $e) {
            Log::error('Error updating avatar: ' . $e->getMessage(), [
                'user_id' => $request->user()?->user_id,
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to update avatar.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Map User model to parent profile array structure
     * Private helper method
     */
    private function mapParentProfile(User $user): array
    {
        // Get children with their schools
        $children = ParentChild::where('parent_id', $user->user_id)
            ->with(['school' => function ($query) {
                $query->select('school_id', 'name', 'english_name', 'type', 'school_type', 'city', 'region');
            }])
            ->get()
            ->map(function ($child) {
                $school = $child->school;

                return [
                    'id' => $child->child_id,
                    'name' => $child->child_name,
                    'grade' => $child->child_grade,
                    'section' => $child->child_section,
                    //'profileImage' => $child->profile_image ? asset('storage/child' . $child->profile_image) : null,
                    'school' => $school ? [
                        'id' => $school->school_id,
                        'name' => $school->name ?? $school->english_name ?? 'Unknown School',
                        'type' => $school->type ?? $school->school_type ?? 'Unknown',
                        'city' => $school->city ?? '',
                        'region' => $school->region ?? '',
                    ] : null,
                ];
            })
            ->toArray();

        return [
            'fullName' => $user->name ?? 'Parent',
            'email' => $user->email ?? '',
            'phone' => $user->phone ?? '',
            'address' => $user->address ?? '',
            'profileImage' => $user->profile_image ?? null,
            'children' => $children,
        ];
    }
}
