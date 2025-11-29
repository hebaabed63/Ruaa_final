<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\public\SchoolController as ApiSchoolController;
use App\Http\Controllers\Api\public\AboutController;
use App\Http\Controllers\Api\public\ContactController;
use App\Http\Controllers\Api\public\RatingController;
use App\Http\Controllers\Api\public\ServiceController;
use App\Http\Controllers\Api\public\FeedbackController;
use App\Http\Controllers\Api\public\SchoolEvaluationController as PublicSchoolEvaluationController;

// Parent Controllers
use App\Http\Controllers\Api\Parent\ParentDashboardController;
use App\Http\Controllers\Api\Parent\ParentReportsController;
use App\Http\Controllers\Api\Parent\ParentComplaintsController;
use App\Http\Controllers\Api\Parent\ParentProfileController;
use App\Http\Controllers\Api\Parent\ParentSettingsController;
use App\Http\Controllers\Api\Parent\SchoolEvaluationController;
use App\Http\Controllers\Api\Parent\ParentChildrenController;
use App\Http\Controllers\Api\Parent\ParentMessagesController;
use App\Http\Controllers\Api\Parent\ParentCalendarController;
use App\Http\Controllers\Api\Parent\ParentSupportController;

// Supervisor Controllers (المقسمة)
use App\Http\Controllers\Api\Supervisor\SupervisorDashboardController;
use App\Http\Controllers\Api\Supervisor\SupervisorSchoolsController;
use App\Http\Controllers\Api\Supervisor\SupervisorProfileController;
use App\Http\Controllers\Api\Supervisor\SupervisorReportsController;
use App\Http\Controllers\Api\Supervisor\SupervisorInvitationsController;
use App\Http\Controllers\Api\Supervisor\SupervisorPrincipalsController;
use App\Http\Controllers\Api\Supervisor\EvaluationController;

// Admin Controllers
use App\Http\Controllers\Api\Admin\AdminDashboardController;
use App\Http\Controllers\Api\Admin\AdminSchoolsController;
use App\Http\Controllers\Api\Admin\AdminReportsController;
use App\Http\Controllers\Api\Admin\AdminLinksController;
use App\Http\Controllers\Api\Admin\AdminProfileController;
use App\Http\Controllers\Api\Admin\AdminSettingsController;
use App\Http\Controllers\Api\Admin\AdminUsersController;
use App\Http\Controllers\Api\Admin\AdminSupportController;
use App\Http\Controllers\Api\Admin\AdminComplaintsController;


//school_manager Controllers
use App\Http\Controllers\Api\school_manager\AchievementsController;
use App\Http\Controllers\Api\school_manager\ActivitiesController;
use App\Http\Controllers\Api\school_manager\ChartController;
use App\Http\Controllers\Api\school_manager\ComplaintsController;
use App\Http\Controllers\Api\school_manager\PostsController;
use App\Http\Controllers\Api\school_manager\ProfileController;
use App\Http\Controllers\Api\school_manager\ReportController;
use App\Http\Controllers\Api\school_manager\SchoolManagerDashboardController;
use App\Http\Controllers\Api\school_manager\SchoolController as SchoolMangerController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Health check endpoint for frontend
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'timestamp' => now()->toISOString(),
        'service' => 'ruaa-api'
    ]);
});

// ============================================================================
// Authentication Routes
// ============================================================================
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password/{token}', [AuthController::class, 'resetPassword']);

    // Email verification routes
    Route::get('/verify/{token}', [AuthController::class, 'verifyEmail']);
    Route::get('/verify-supervisor/{token}', [AuthController::class, 'verifySupervisorEmail']);

    // Google OAuth routes
    Route::get('/google', [AuthController::class, 'redirectToGoogle']);
    Route::get('/google/callback', [AuthController::class, 'handleGoogleCallback']);
    Route::post('/google/login', [AuthController::class, 'loginWithGoogle']);

    // Invitation token validation
    Route::get('/validate-token/{token}', [AuthController::class, 'validateInvitationToken']);
});

// معلومات المستخدم الحالي
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    $user = $request->user();
    $roleNames = [
        0 => 'admin',
        1 => 'supervisor',
        2 => 'school_manager',
        3 => 'parent'
    ];

    return response()->json([
        'success' => true,
        'data' => [
            'user' => $user,
            'role' => $roleNames[$user->role] ?? 'parent'
        ]
    ]);
});

// ============================================================================
// Public API Routes - متاحة للجميع
// ============================================================================

// Schools API Routes
// ============================================================================
// Schools API Routes - Public Access
// مسارات API للمدارس - متاحة للجميع
// ============================================================================

Route::prefix('schools')->group(function () {
    // Public routes - لا تحتاج تسجيل دخول
    Route::get('/', [ApiSchoolController::class, 'index']); // Get all schools
    Route::get('/best', [ApiSchoolController::class, 'best']); // Best schools
    Route::get('/recent', [ApiSchoolController::class, 'recent']); // Recently added
    Route::get('/search', [ApiSchoolController::class, 'search']); // Search schools
    Route::get('/by-region', [ApiSchoolController::class, 'byRegion']); // By region
    Route::get('/regions', [ApiSchoolController::class, 'regions']); // List regions
    Route::get('/{id}', [ApiSchoolController::class, 'show']); // Single school
    Route::get('/{id}/evaluation', [PublicSchoolEvaluationController::class, 'getSchoolEvaluation']);
    Route::get('school/{schoolId}/achievements', [AchievementsController::class, 'index']);

    // Protected routes - تحتاج تسجيل دخول
    Route::middleware('auth:sanctum')->group(function () {
        // سيتم إضافة routes للإدارة لاحقاً (Create, Update, Delete)
    });
});

// Statistics API Routes
Route::prefix('statistics')->group(function () {
    Route::get('/general', [ApiSchoolController::class, 'statistics']);
});

// Contact Routes
Route::prefix('contact')->group(function () {
    Route::get('/info', [ContactController::class, 'getContactInfo']);
    Route::post('/', [ContactController::class, 'store']);
});

// Ratings & Reviews
Route::prefix('ratings')->group(function () {
    Route::get('/criteria', [RatingController::class, 'getEvaluationCriteria']);
    Route::get('/school/{schoolId}', [RatingController::class, 'getSchoolRatings']);

    // Protected - تحتاج تسجيل دخول
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/', [RatingController::class, 'store']);
    });
});

// Feedback Routes
Route::prefix('feedback')->group(function () {
    Route::post('/', [FeedbackController::class, 'store']);
    Route::get('/', [FeedbackController::class, 'index']);
});

// Public Invitation Routes - متاحة للجميع بدون تسجيل دخول
Route::prefix('public')->group(function () {
    // التحقق من صحة رابط الدعوة
    Route::get('/invite/{token}', [AuthController::class, 'validateInvitation']);

    // التسجيل باستخدام رابط الدعوة
    Route::post('/invite/{token}/register', [AuthController::class, 'registerWithInvitation']);
});

// ============================================================================
// Parent Dashboard API Routes - Protected
// ============================================================================
Route::prefix('parent')->middleware(['auth:sanctum', 'role:3'])->group(function () {

    // Dashboard - لوحة التحكم
    Route::get('/dashboard', [ParentDashboardController::class, 'index']);

    // Profile - الملف الشخصي
    Route::get('/profile', [ParentProfileController::class, 'show']);
    Route::put('/profile', [ParentProfileController::class, 'update']);
    Route::post('/profile/avatar', [ParentProfileController::class, 'updateAvatar']);
    Route::put('/profile/password', [ParentProfileController::class, 'changePassword']);

    // Settings - الإعدادات
    Route::get('/settings', [ParentSettingsController::class, 'getSettings']);
    Route::post('/settings/change-password', [ParentSettingsController::class, 'changePassword']);
    Route::put('/settings/notifications', [ParentSettingsController::class, 'updateNotificationSettings']);
    Route::put('/settings/privacy', [ParentSettingsController::class, 'updatePrivacySettings']);
    Route::put('/settings/preferences', [ParentSettingsController::class, 'updatePreferences']);

    // Schools - المدارس
    Route::get('/schools', [ParentDashboardController::class, 'getSchools']);
    Route::get('/schools/{id}', [ParentDashboardController::class, 'getSchoolDetails']);
    Route::post('/schools/{id}/rate', [ParentDashboardController::class, 'rateSchool']);

    // School Evaluations - تقييم المدارس
    Route::get('/evaluation-criteria', [SchoolEvaluationController::class, 'getCriteria']);
    Route::get('/schools/{schoolId}/evaluation', [SchoolEvaluationController::class, 'getSchoolEvaluation']);
    Route::post('/schools/{schoolId}/evaluation', [SchoolEvaluationController::class, 'submitEvaluation']);
    Route::get('/evaluations/history', [SchoolEvaluationController::class, 'getEvaluationHistory']);
    Route::get('/evaluations/statistics', [SchoolEvaluationController::class, 'getEvaluationStatistics']);
    Route::get('/evaluations/{evaluationId}', [SchoolEvaluationController::class, 'getEvaluationDetails']);
    Route::put('/evaluations/{evaluationId}', [SchoolEvaluationController::class, 'updateEvaluation']);
    Route::delete('/evaluations/{evaluationId}', [SchoolEvaluationController::class, 'deleteEvaluation']);
    Route::get('/schools/{schoolId}/evaluation/check', [SchoolEvaluationController::class, 'checkEvaluationEligibility']);

    // Children - الأبناء
    Route::get('/children', [ParentChildrenController::class, 'index']);
    Route::get('/children/{id}', [ParentChildrenController::class, 'show']);
    Route::post('/children', [ParentChildrenController::class, 'store']);
    Route::put('/children/{id}', [ParentChildrenController::class, 'update']);
    Route::delete('/children/{id}', [ParentChildrenController::class, 'destroy']);
    Route::get('/children/statistics', [ParentChildrenController::class, 'getStatistics']);

    // Notifications - الإشعارات
    Route::get('/notifications', [ParentDashboardController::class, 'getNotifications']);
    Route::put('/notifications/{id}/read', [ParentDashboardController::class, 'markNotificationAsRead']);
    Route::put('/notifications/mark-all-read', [ParentDashboardController::class, 'markAllNotificationsAsRead']);

    // Reports - التقارير
    Route::get('/reports', [ParentReportsController::class, 'index']);
    Route::get('/reports/available', [ParentReportsController::class, 'getAvailableReports']);
    Route::get('/reports/summary', [ParentReportsController::class, 'getReportsSummary']);
    Route::get('/reports/{id}/download', [ParentReportsController::class, 'downloadReport']);

    // Complaints - الشكاوى
    Route::get('/complaints/meta', [ParentComplaintsController::class, 'meta']);
    Route::get('/complaints', [ParentComplaintsController::class, 'index']);
    Route::get('/complaints/{id}', [ParentComplaintsController::class, 'show']);
    Route::post('/complaints', [ParentComplaintsController::class, 'store']);
    Route::put('/complaints/{id}', [ParentComplaintsController::class, 'update']);
    Route::delete('/complaints/{id}', [ParentComplaintsController::class, 'destroy']);

    // Messages - الرسائل
    Route::get('/messages/conversations', [ParentMessagesController::class, 'getConversations']);
    Route::get('/messages/conversations/{conversationId}', [ParentMessagesController::class, 'getConversationMessages']);
    Route::post('/messages/send', [ParentMessagesController::class, 'sendMessage']);
    Route::get('/messages/contacts', [ParentMessagesController::class, 'getContacts']);
    Route::put('/messages/conversations/{conversationId}/read', [ParentMessagesController::class, 'markAsRead']);
    Route::get('/messages/unread-count', [ParentMessagesController::class, 'getUnreadCount']);
    Route::delete('/messages/{messageId}', [ParentMessagesController::class, 'deleteMessage']);

    // Calendar - التقويم
    Route::get('/calendar/events', [ParentCalendarController::class, 'getEvents']);
    Route::post('/calendar/events', [ParentCalendarController::class, 'addEvent']);
    Route::put('/calendar/events/{eventId}', [ParentCalendarController::class, 'updateEvent']);
    Route::delete('/calendar/events/{eventId}', [ParentCalendarController::class, 'deleteEvent']);
    Route::get('/calendar/upcoming', [ParentCalendarController::class, 'getUpcomingEvents']);
    Route::get('/calendar/statistics', [ParentCalendarController::class, 'getStatistics']);

    // Support - الدعم الفني
    Route::get('/support/categories', [ParentSupportController::class, 'getCategories']);
    Route::get('/support/tickets', [ParentSupportController::class, 'getTickets']);
    Route::get('/support/tickets/{ticketId}', [ParentSupportController::class, 'getTicketDetails']);
    Route::post('/support/tickets', [ParentSupportController::class, 'createTicket']);
    Route::post('/support/tickets/{ticketId}/reply', [ParentSupportController::class, 'addReply']);
    Route::put('/support/tickets/{ticketId}/close', [ParentSupportController::class, 'closeTicket']);
    Route::put('/support/tickets/{ticketId}/reopen', [ParentSupportController::class, 'reopenTicket']);
    Route::get('/support/statistics', [ParentSupportController::class, 'getStatistics']);
});

// ============================================================================
// Supervisor Dashboard API Routes - Protected
// ============================================================================
Route::prefix('supervisor')->middleware(['auth:sanctum', 'role:1'])->group(function () {

    // Dashboard - لوحة التحكم
    Route::get('/dashboard/stats', [SupervisorDashboardController::class, 'getDashboardStats']);
    Route::get('/dashboard/charts/evaluations', [SupervisorDashboardController::class, 'getNumEvaluationsChartData']);
    Route::get('/dashboard/charts/performance', [SupervisorDashboardController::class, 'getPerformanceChartData']);
    Route::get('/dashboard/charts/education-stages', [SupervisorDashboardController::class, 'getEducationStagesChartData']);
    Route::get('/dashboard/recent-activities', [SupervisorDashboardController::class, 'getRecentActivities']);

    // Schools - المدارس
    Route::get('/schools', [SupervisorSchoolsController::class, 'getSupervisorSchools']);
    Route::post('/schools', [SupervisorSchoolsController::class, 'addSchoolToSupervision']);
    Route::delete('/schools/{schoolId}', [SupervisorSchoolsController::class, 'removeSchoolFromSupervision']);
    Route::get('/schools/available', [SupervisorSchoolsController::class, 'getAvailableSchools']);
    Route::get('/schools/{schoolId}/details', [SupervisorSchoolsController::class, 'getSchoolDetails']);

    // Profile - الملف الشخصي
    Route::get('/profile', [SupervisorProfileController::class, 'getSupervisorProfile']);
    Route::put('/profile', [SupervisorProfileController::class, 'updateSupervisorProfile']);
    Route::post('/profile/avatar', [SupervisorProfileController::class, 'updateSupervisorProfileImage']);
    Route::post('/profile/password', [SupervisorProfileController::class, 'changePassword']);

    // Reports - التقارير
    Route::get('/reports', [SupervisorReportsController::class, 'getSupervisorReports']);
    Route::post('/reports', [SupervisorReportsController::class, 'createReport']);
    Route::get('/reports/{reportId}', [SupervisorReportsController::class, 'getReportDetails']);
    Route::put('/reports/{reportId}', [SupervisorReportsController::class, 'updateReport']);
    Route::delete('/reports/{reportId}', [SupervisorReportsController::class, 'deleteReport']);
    Route::get('/reports/statistics', [SupervisorReportsController::class, 'getReportsStatistics']);

    // Invitations - الدعوات
    Route::get('/invitations', [SupervisorInvitationsController::class, 'getSupervisorInvitations']);
    Route::post('/invitations', [SupervisorInvitationsController::class, 'createSupervisorInvitation']);
    Route::put('/invitations/{invitationId}', [SupervisorInvitationsController::class, 'updateSupervisorInvitation']);
    Route::delete('/invitations/{invitationId}', [SupervisorInvitationsController::class, 'deleteSupervisorInvitation']);
    Route::get('/invitations/statistics', [SupervisorInvitationsController::class, 'getInvitationsStatistics']);

    // Principals - مدراء المدارس
    Route::get('/principals/pending', [SupervisorPrincipalsController::class, 'getPendingPrincipals']);
    Route::post('/principals/{userId}/approve', [SupervisorPrincipalsController::class, 'approvePendingPrincipal']);
    Route::post('/principals/{userId}/reject', [SupervisorPrincipalsController::class, 'rejectPendingPrincipal']);
    Route::get('/principals/active', [SupervisorPrincipalsController::class, 'getActivePrincipals']);
    Route::get('/principals/statistics', [SupervisorPrincipalsController::class, 'getPrincipalsStatistics']);

    // Notifications - الإشعارات (من الـ Controller القديم)
    Route::get('/notifications', [SupervisorDashboardController::class, 'getRealNotifications']);
    Route::put('/notifications/{id}/read', [SupervisorDashboardController::class, 'markRealNotificationAsRead']);

    // Support Tickets - تذاكر الدعم الفني (من الـ Controller القديم)
    Route::get('/support-tickets', [SupervisorDashboardController::class, 'getSupervisorSupportTickets']);
    Route::post('/support-tickets', [SupervisorDashboardController::class, 'createSupervisorSupportTicket']);

    // Messages/Chat - المحادثات (من الـ Controller القديم)
    Route::get('/conversations', [SupervisorDashboardController::class, 'getConversations']);
    Route::get('/conversations/{id}/messages', [SupervisorDashboardController::class, 'getMessages']);
    Route::post('/conversations/{id}/messages', [SupervisorDashboardController::class, 'sendMessage']);
    Route::get('/messages', [SupervisorDashboardController::class, 'getSupervisorMessages']);
    Route::post('/messages', [SupervisorDashboardController::class, 'sendSupervisorMessage']);

    // Principal Links Management - إدارة روابط المدراء
    Route::get('/principal-links', [SupervisorDashboardController::class, 'getPrincipalLinks']);
    Route::post('/principal-links', [SupervisorDashboardController::class, 'createPrincipalLink']);
    Route::put('/principal-links/{id}', [SupervisorDashboardController::class, 'updatePrincipalLink']);
    Route::delete('/principal-links/{id}', [SupervisorDashboardController::class, 'deletePrincipalLink']);
    Route::get('/principal-links/statistics', [SupervisorDashboardController::class, 'getPrincipalLinksStatistics']);

    // Chart Data - بيانات الرسوم البيانية (إضافية)
    Route::get('/charts/criteria', [SupervisorDashboardController::class, 'getEvaluationCriteriaChartData']);

    // Evaluation Routes - مسارات التقييم
    Route::prefix('evaluations')->group(function () {
        Route::get('/schools', [EvaluationController::class, 'getSupervisedSchools']);
        Route::get('/criteria', [EvaluationController::class, 'getCriteria']);
        Route::post('/submit', [EvaluationController::class, 'storeEvaluation']);
        Route::get('/history/{schoolId}', [EvaluationController::class, 'getEvaluationHistory']);
    });
});

// ============================================================================
// Admin Dashboard API Routes - Protected
// ============================================================================
Route::prefix('admin')->middleware(['auth:sanctum', 'role:0'])->group(function () {

    // Dashboard - لوحة التحكم
    Route::get('/dashboard/stats', [AdminDashboardController::class, 'getDashboardStats']);
    Route::get('/dashboard/recent-registrations', [AdminDashboardController::class, 'getRecentRegistrations']);

    // Profile - الملف الشخصي
    Route::get('/profile', [AdminProfileController::class, 'getAdminProfile']);
    Route::put('/profile', [AdminProfileController::class, 'updateAdminProfile']);
    Route::post('/profile/avatar', [AdminProfileController::class, 'updateAdminProfileImage']);
    Route::post('/profile/password', [AdminProfileController::class, 'changePassword']);

    // System Settings - إعدادات النظام
    Route::get('/settings', [AdminSettingsController::class, 'getSystemSettings']);
    Route::put('/settings', [AdminSettingsController::class, 'updateSystemSettings']);

    // Users - المستخدمين
    Route::get('/users', [AdminDashboardController::class, 'getUsers']);
    Route::get('/users/{userId}', [AdminDashboardController::class, 'getUserDetails']);
    Route::put('/users/{userId}/status', [AdminDashboardController::class, 'updateUserStatus']);
    Route::delete('/users/{userId}', [AdminDashboardController::class, 'deleteUser']);

    // Schools - المدارس
    Route::get('/schools', [AdminSchoolsController::class, 'getSchools']);
    Route::get('/schools/{schoolId}', [AdminSchoolsController::class, 'getSchoolDetails']);
    Route::post('/schools', [AdminSchoolsController::class, 'createSchool']);
    Route::put('/schools/{schoolId}', [AdminSchoolsController::class, 'updateSchool']);
    Route::delete('/schools/{schoolId}', [AdminSchoolsController::class, 'deleteSchool']);

    // Reports - التقارير
    Route::get('/reports', [AdminReportsController::class, 'getReportsSummary']);
    Route::get('/reports/{reportId}', [AdminReportsController::class, 'getReportDetails']);
    Route::put('/reports/{reportId}/status', [AdminReportsController::class, 'updateReportStatus']);
    Route::delete('/reports/{reportId}', [AdminReportsController::class, 'deleteReport']);

    // Supervisor Links - روابط المشرفين
    Route::get('/links', [AdminLinksController::class, 'getSupervisorLinks']);
    Route::post('/links', [AdminLinksController::class, 'createSupervisorLink']);
    Route::put('/links/{id}', [AdminLinksController::class, 'updateSupervisorLink']);
    Route::delete('/links/{id}', [AdminLinksController::class, 'deleteSupervisorLink']);
    Route::get('/links/statistics', [AdminLinksController::class, 'getSupervisorLinksStatistics']);

    // Support Tickets - تذاكر الدعم
    Route::get('/support-tickets', [AdminSupportController::class, 'getAllSupportTickets']);
    Route::get('/support-tickets/{ticketId}', [AdminSupportController::class, 'getSupportTicketById']);
    Route::put('/support-tickets/{ticketId}/status', [AdminSupportController::class, 'updateSupportTicketStatus']);
    Route::delete('/support-tickets/{ticketId}', [AdminSupportController::class, 'deleteSupportTicket']);

    // Complaints - الشكاوي
    Route::get('/complaints', [AdminComplaintsController::class, 'getAllComplaints']);
    Route::get('/complaints/{complaintId}', [AdminComplaintsController::class, 'getComplaintById']);
    Route::put('/complaints/{complaintId}/status', [AdminComplaintsController::class, 'updateComplaintStatus']);
    Route::delete('/complaints/{complaintId}', [AdminComplaintsController::class, 'deleteComplaint']);

    // User Management - إدارة المستخدمين
    Route::get('/users/all', [AdminUsersController::class, 'getAllUsers']);
    Route::get('/users/pending', [AdminUsersController::class, 'getPendingUsers']);
    Route::post('/users/{userId}/approve', [AdminUsersController::class, 'approvePendingUser']);
    Route::post('/users/{userId}/reject', [AdminUsersController::class, 'rejectPendingUser']);

    // Supervisor Management - إدارة المشرفين
    Route::get('/supervisors/pending', [AdminUsersController::class, 'getPendingSupervisors']);
    Route::post('/supervisors/{userId}/approve', [AdminUsersController::class, 'approveSupervisor']);
    Route::post('/supervisors/{userId}/reject', [AdminUsersController::class, 'rejectSupervisor']);

    // Reports Statistics - إحصائيات التقارير
    Route::get('/reports/schools', [AdminReportsController::class, 'getReportsSchools']);
    Route::get('/reports/summary', [AdminReportsController::class, 'getReportsSummary']);
    Route::get('/reports/comparison', [AdminReportsController::class, 'getReportsComparison']);
    Route::post('/reports/export', [AdminReportsController::class, 'exportReport']);
    Route::get('/reports/school/{schoolId}', [AdminReportsController::class, 'getSchoolReport']);
});

// ============================================================================
// School Manager Dashboard API Routes - Protected
// مسارات لوحة تحكم مدراء المدارس - محمية
// ============================================================================

Route::prefix('school-manager')->middleware('auth:sanctum')->group(function () {
    // Dashboard profile - الملف الشخصي - الصفحة الرئيسية
    Route::get('/profile', [ProfileController::class, 'getProfile']);
    Route::get('dashboard/stats', [SchoolManagerDashboardController::class, 'getManagerStats']);
    Route::get('/charts/{type}', [ChartController::class, 'index']);
    //school info
    Route::get('school/{schoolId}', [SchoolMangerController::class, 'show']);
    Route::post('school/{schoolId}', [SchoolMangerController::class, 'update']);

    // ------------------------------------------
    // Achievements CRUD
    // ------------------------------------------
    Route::get('school/{schoolId}/achievements', [AchievementsController::class, 'index']); // جلب جميع الإنجازات
    Route::post('school/{schoolId}/achievements', [AchievementsController::class, 'store']); // إضافة إنجاز
    Route::post('achievements/{id}', [AchievementsController::class, 'update']); // تعديل إنجاز
    Route::delete('achievements/{id}', [AchievementsController::class, 'destroy']); // حذف إنجاز

    // ------------------------------------------
    // Activities CRUD
    // ------------------------------------------
    Route::get('school/{schoolId}/activities', [ActivitiesController::class, 'index']); // جلب جميع الأنشطة
    Route::post('school/{schoolId}/activities', [ActivitiesController::class, 'store']); // إضافة نشاط
    Route::post('activities/{id}', [ActivitiesController::class, 'update']); // تعديل نشاط
    Route::delete('activities/{id}', [ActivitiesController::class, 'destroy']); // حذف نشاط

    // ------------------------------------------
    // Posts CRUD + Toggle Like
    // ------------------------------------------
    Route::get('school/{schoolId}/posts', [PostsController::class, 'index']); // جلب المنشورات
    Route::post('school/{schoolId}/posts', [PostsController::class, 'store']); // إضافة منشور
    Route::post('posts/{id}', [PostsController::class, 'update']); // تعديل منشور
    Route::delete('posts/{id}', [PostsController::class, 'destroy']); // حذف منشور
    Route::post('posts/{id}/toggle-like', [PostsController::class, 'toggleLike']); // Toggle Like


    // ------------------------------------------
    // Complaints Routes
    // ------------------------------------------
    Route::get('complaints', [ComplaintsController::class, 'index']); // جلب كل الشكاوى
    Route::get('complaints/{id}', [ComplaintsController::class, 'show']); // جلب تفاصيل شكوى
    Route::post('complaints/{id}/status', [ComplaintsController::class, 'updateStatus']); // تحديث الحالة
 Route::post('complaints/{id}/response', [ComplaintsController::class, 'submitResponse']); // إرسال الرد
//------------------------------------------------------------------
    // Reports Routes
    //------------------------------------------------------------------
    Route::get('/reports', [ReportController::class, 'index']);
    Route::get('/reports/{id}', [ReportController::class, 'show']);
    Route::get('/reports/{id}/download', [ReportController::class, 'download']);
    Route::post('/reports/{id}/status', [ReportController::class, 'updateStatus']);
    Route::get('/reports-stats', [ReportController::class, 'getStats']);
});

// ============================================================================
// Admin API Routes - يمكن إضافتها لاحقاً
// ============================================================================
// Route::prefix('admin')->middleware(['auth:sanctum', 'role:0'])->group(function () {
//     // سيتم إضافة routes المسؤولين لاحقاً
// });
