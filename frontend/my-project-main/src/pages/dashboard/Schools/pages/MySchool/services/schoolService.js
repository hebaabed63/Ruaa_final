import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api"; // عدلي حسب بيئتك
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

const translateType = (type) => {
  const map = {
    primary: "ابتدائي",
    preparatory: "إعدادي",
    secondary: "ثانوي",
  };

  return map[type] || type;
};


const mapSchoolData = (api) => {
  return {
    id: api.school_id,
    name: api.name,
    type: translateType(api.type),         // تحويل للغة العربية
    gender: api.gender || "مختلط",
    ownership: api.school_type || api.ownership,
    region: api.region,
    location: api.address,
    establishedYear: api.established || "",
    description: api.description || "",
    coverImage: api.cover_image,
    logo: api.logo,

    contactInfo: {
      phone: api.phone,
      email: api.email,
      website: api.website,
    },

    achievements: (api.achievements || []).map((item, index) => ({
      id: item.id || index + 1,
      title: item.title || "",
      description: item.description || "",
      image: item.image || null,
      date: item.date || null,
    })),

    activities: (api.activities || []).map((item, index) => ({
      id: item.id || index + 1,
      title: item.title || "",
      description: item.description || "",
      images: item.images ? JSON.parse(item.images) : [],
      date: item.date || null,
      location: item.location || "",
    })),

    posts: (api.posts || []).map((post, index) => ({
      id: post.id || index + 1,
      text: post.text,
      images: post.images ? JSON.parse(post.images) : [],
      timestamp: post.timestamp,
      likes: post.likes || 0,
      comments: post.comments || [],
      liked: post.liked || false
    }))
  };
};

export const createFormDataFromEditedData = (data) => {
  const formData = new FormData();

  // ✅ البيانات الأساسية
  if (data.name) formData.append("name", data.name);
  if (data.english_name) formData.append("english_name", data.english_name);
  if (data.description) formData.append("description", data.description);
  if (data.address) formData.append("address", data.address);
  if (data.region) formData.append("region", data.region);
  if (data.city) formData.append("city", data.city);
  if (data.type) formData.append("type", data.type);
  if (data.gender) formData.append("gender", data.gender);
  if (data.ownership) formData.append("ownership", data.ownership);
  if (data.latitude) formData.append("latitude", data.latitude);
  if (data.longitude) formData.append("longitude", data.longitude);

  // ✅ معلومات الاتصال
  if (data.contactInfo) {
    if (data.contactInfo.phone) formData.append("phone", data.contactInfo.phone);
    if (data.contactInfo.email) formData.append("email", data.contactInfo.email);
    if (data.contactInfo.website) formData.append("website", data.contactInfo.website);
  }

  // ✅ الإنجازات (كـ JSON array)
  if (data.achievements && Array.isArray(data.achievements)) {
    formData.append("achievements", JSON.stringify(data.achievements));
  }

  // ✅ الأنشطة (كـ JSON array)
  if (data.activities && Array.isArray(data.activities)) {
    formData.append("activities", JSON.stringify(data.activities));
  }

  // ✅ أي بيانات إضافية أخرى
  if (data.principal_name) formData.append("principal_name", data.principal_name);
  if (data.founded_year) formData.append("founded_year", data.founded_year);
  if (data.student_count) formData.append("student_count", data.student_count);
  if (data.teacher_count) formData.append("teacher_count", data.teacher_count);

  // ✅ الملفات (الصور)
  if (data.logo instanceof File) {
    formData.append("logo", data.logo);
  }

  if (data.coverImage instanceof File) {
    formData.append("cover_image", data.coverImage);
  }

  // 🔍 للتأكد من البيانات (يمكن حذف هذا في الإنتاج)
  console.log("📦 FormData Contents:");
  for (let pair of formData.entries()) {
    console.log(pair[0] + ': ', pair[1]);
  }

  return formData;
};


export const schoolService = {
  // 🟢 Get school data
  async getSchoolData(schoolId) {
    try {
      const res = await api.get(`/school-manager/school/${schoolId}`);
      if (res.data && typeof res.data === "object") {

        return { success: true, message: "تم جلب بيانات المدرسة بنجاح", data: mapSchoolData(res.data) };
      }
      return { success: false, message: "لا توجد بيانات صالحة", data: null };
    } catch (error) {
      console.error("❌ خطأ في جلب بيانات المدرسة:", error);
      return { success: false, message: "فشل في جلب بيانات المدرسة", data: null };
    }
  },

  // 🟢 Update school data


  async updateSchoolData(schoolId, editedData) {
    try {
      const formData = createFormDataFromEditedData(editedData);

      const res = await api.post(`/school-manager/school/${schoolId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        },
      });

      if (res.data && typeof res.data === "object") {
        console.log("✅ تم التحديث بنجاح:", res.data);
        return {
          success: true,
          message: "تم تحديث بيانات المدرسة بنجاح",
          data: res.data
        };
      }

      return {
        success: false,
        message: "البيانات المحدثة غير صالحة",
        data: null
      };

    } catch (error) {
      console.error("❌ خطأ في تحديث بيانات المدرسة:", error);
      console.error("Response:", error.response?.data);

      return {
        success: false,
        message: error.response?.data?.message || "فشل في تحديث بيانات المدرسة",
        data: null
      };
    }
  },


  // 🟢 Activities
  async getActivities(schoolId) {
    try {
      const res = await api.get(`/school-manager/school/${schoolId}/activities`);
      return { success: true, message: "تم جلب الأنشطة بنجاح", data: res.data };
    } catch (error) {
      console.error("❌ خطأ في جلب الأنشطة:", error);
      return { success: false, message: "فشل في جلب الأنشطة", data: [] };
    }
  },

  async addActivity(schoolId, formData) {
    try {
      const res = await api.post(`/school-manager/school/${schoolId}/activities`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return { success: true, message: "تم إضافة النشاط بنجاح", data: res.data };
    } catch (error) {
      console.error("❌ خطأ في إضافة النشاط:", error);
      return { success: false, message: "فشل في إضافة النشاط", data: null };
    }
  },

  async updateActivity(activityId, formData) {
    try {
      const res = await api.post(`/school-manager/activities/${activityId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return { success: true, message: "تم تعديل النشاط بنجاح", data: res.data};
    } catch (error) {
      console.error("❌ خطأ في تعديل النشاط:", error);
      return { success: false, message: "فشل في تعديل النشاط", data: null };
    }
  },

  async deleteActivity(activityId) {
    try {
      const res = await api.delete(`/school-manager/activities/${activityId}`);
      return { success: true, message: "تم حذف النشاط بنجاح", data: null };
    } catch (error) {
      console.error("❌ خطأ في حذف النشاط:", error);
      return { success: false, message: "فشل في حذف النشاط", data: null };
    }
  },

  // 🟢 Achievements
  async getAchievements(schoolId) {
    try {
      const res = await api.get(`/school-manager/school/${schoolId}/achievements`);
      return { success: true, message: "تم جلب الإنجازات بنجاح", data: res.data};
    } catch (error) {
      console.error("❌ خطأ في جلب الإنجازات:", error);
      return { success: false, message: "فشل في جلب الإنجازات", data: [] };
    }
  },

  async addAchievement(schoolId, formData) {
    try {
      const res = await api.post(`/school-manager/school/${schoolId}/achievements`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return { success: true, message: "تم إضافة الإنجاز بنجاح", data: res.data };
    } catch (error) {
      console.error("❌ خطأ في إضافة الإنجاز:", error);
      return { success: false, message: "فشل في إضافة الإنجاز", data: null };
    }
  },

  async updateAchievement(achievementId, formData) {
      console.log('📤 محتويات FormData:');
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }
  try {
    const res = await api.post(`/school-manager/achievements/${achievementId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    });
    console.log(res);
    return { success: true, message: "تم تعديل الإنجاز بنجاح", data: res.data };
  } catch (error) {
    console.error("❌ خطأ في تعديل الإنجاز:", error);
    return { success: false, message: "فشل في تعديل الإنجاز", data: null };
  }
  },

  async deleteAchievement(achievementId) {
    try {
    const res = await api.delete(`/school-manager/achievements/${achievementId}`);
    return { success: true, message: "تم حذف الإنجاز بنجاح", data: null };
  } catch (error) {
    console.error("❌ خطأ في حذف الإنجاز:", error);
    return { success: false, message: "فشل في حذف الإنجاز", data: null };
  }
  },
};

// 🟢 Posts
export const postsService = {
  async getPosts(schoolId) {
    try {
      const res = await api.get(`/school-manager/school/${schoolId}/posts`);
      return { success: true, message: "تم جلب المنشورات بنجاح", data: res.data };
    } catch (error) {
      console.error("❌ خطأ في جلب المنشورات:", error);
      return { success: false, message: "فشل في جلب المنشورات", data: [] };
    }
  },

  async addPost(schoolId, formData) {
    try {
      const res = await api.post(`/school-manager/school/${schoolId}/posts`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return { success: true, message: "تم إضافة المنشور بنجاح", data: res.data };
    } catch (error) {
      console.error("❌ خطأ في إضافة المنشور:", error);
      return { success: false, message: "فشل في إضافة المنشور", data: null };
    }
  },

  async updatePost(postId, formData) {
    try {
      const res = await api.post(`/school-manager/posts/${postId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return { success: true, message: "تم تعديل المنشور بنجاح", data: res.data };
    } catch (error) {
      console.error("❌ خطأ في تعديل المنشور:", error);
      return { success: false, message: "فشل في تعديل المنشور", data: null };
    }
  },

  async deletePost(postId) {
    try {
      const res = await api.delete(`/school-manager/posts/${postId}`);
      return { success: true, message: "تم حذف المنشور بنجاح", data: null };
    } catch (error) {
      console.error("❌ خطأ في حذف المنشور:", error);
      return { success: false, message: "فشل في حذف المنشور", data: null };
    }
  },

  async toggleLike(postId) {
    try {
      const res = await api.post(`/school-manager/posts/${postId}/toggle-like`);
      return { success: true, message: "تم تحديث حالة الإعجاب", data: res.data };
    } catch (error) {
      console.error("❌ خطأ في تحديث حالة الإعجاب:", error);
      return { success: false, message: "فشل في تحديث حالة الإعجاب", data: null };
    }
  },
};

export default { schoolService, postsService };
