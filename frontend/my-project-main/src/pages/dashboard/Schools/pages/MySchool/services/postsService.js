import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api"; // أو حسب بيئتك

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`, // توكن افتراضي لكل الطلبات
  },
});

export const postsService = {
  // جلب جميع المنشورات للمدرسة
  getPosts: async (schoolId) => {
    try {
      const response = await api.get(`/school-manager/school/${schoolId}/posts`);
      return response.data;
    } catch (error) {
      console.error("❌ خطأ في جلب المنشورات:", error);
      // نرجع داتا فارغة بدل رمي الخطأ
      return { success: false, message: "فشل في جلب المنشورات", data: [] };
    }
  },

  // إضافة منشور جديد
  addPost: async (schoolId, formData) => {
    try {
      const response = await api.post(`/school-manager/school/${schoolId}/posts`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    } catch (error) {
      console.error("❌ خطأ في إضافة المنشور:", error);
      return { success: false, message: "فشل في إضافة المنشور", data: null };
    }
  },

  // تعديل منشور موجود
  updatePost: async (postId, formData) => {
    try {
      const response = await api.put(`/school-manager/posts/${postId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    } catch (error) {
      console.error("❌ خطأ في تعديل المنشور:", error);
      return { success: false, message: "فشل في تعديل المنشور", data: null };
    }
  },

  // حذف منشور
  deletePost: async (postId) => {
    try {
      const response = await api.delete(`/school-manager/posts/${postId}`);
      return response.data;
    } catch (error) {
      console.error("❌ خطأ في حذف المنشور:", error);
      return { success: false, message: "فشل في حذف المنشور", data: null };
    }
  },

  // Toggle Like
  toggleLike: async (postId) => {
    try {
      const response = await api.post(`/school-manager/posts/${postId}/toggle-like`);
      return response.data;
    } catch (error) {
      console.error("❌ خطأ في تبديل الإعجاب:", error);
      return { success: false, message: "فشل في تبديل الإعجاب", data: null };
    }
  },
};

export default postsService;
