<?php

namespace App\Http\Controllers\Api\public;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class ContactController extends Controller
{
    /**
     * Store contact form submission
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|email|max:255',
                'address' => 'nullable|string|max:255',
                'phone' => 'nullable|string|max:20',
                'message' => 'required|string|max:2000',
            ], [
                'name.required' => 'الاسم مطلوب',
                'email.required' => 'البريد الإلكتروني مطلوب',
                'email.email' => 'يرجى إدخال بريد إلكتروني صحيح',
                'message.required' => 'الرسالة مطلوبة',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'بيانات غير صالحة',
                    'errors' => $validator->errors()
                ], 422);
            }

            $contact = Contact::create([
                'name' => $request->name,
                'email' => $request->email,
                'address' => $request->address,
                'phone' => $request->phone,
                'message' => $request->message,
                'status' => 'pending'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'تم إرسال رسالتك بنجاح. سنتواصل معك قريباً',
                'data' => $contact
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ أثناء إرسال الرسالة',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get contact info and map data
     * 
     * @return JsonResponse
     */
  public function getContactInfo(): JsonResponse
{
    try {
        return response()->json([
            'pageInfo' => [
                'title' => 'تواصل معنا',
                'subtitle' => 'شاركنا ما تودّ إخبارنا به!',
                'isRTL' => true,
                'language' => 'ar'
            ],
            'mapInfo' => [
                'coordinates' => [
                    'lat' => 31.9038,
                    'lng' => 35.2034
                ],
                'embedUrl' => 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3387.331891891234!2d35.20340158481234!3d31.903800481234567!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151ca1c8c1234567%3A0x1234567890abcdef!2sRamallah%2C%20Palestine!5e0!3m2!1sen!2s!4v1234567890123!5m2!1sen!2s',
                'zoomLevel' => 15
            ]
        ], 200);

    } catch (\Exception $e) {
        return response()->json([
            'message' => 'حدث خطأ أثناء جلب البيانات',
            'error' => $e->getMessage()
        ], 500);
    }
}

}
