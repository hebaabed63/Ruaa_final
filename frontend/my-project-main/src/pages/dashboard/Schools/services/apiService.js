import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// 🟢 دالة جلب بيانات المدير
export const getManagerProfile = async () => {
  try {
    const response = await api.get("/school-manager/profile", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`, // إذا تستخدمين JWT
      },
    });
    return response.data;
  } catch (error) {
    console.error("❌ خطأ في جلب بيانات المدير:", error);
    throw error;
  }
};
export const getDashboardStats = async () => {
  try {
    const token = localStorage.getItem('token'); // التوكن إذا موجود
    const response = await api.get('/school-manager/dashboard/stats', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
  };

export const getChartData = async (type) => {
  try {
    const response = await api.get(`/school-manager/charts/${type}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      // تجنب محاولة تحويل HTML إلى JSON
      validateStatus: (status) => status >= 200 && status < 500,
    });

    // التأكد أن الاستجابة JSON فعلًا
    if (response.headers['content-type']?.includes('application/json')) {
      return response.data;
    } else {
      console.error(`❌ استجابة غير متوقعة للرسم البياني: ${type}`);
      console.log('Response:', response);
      return { success: false, data: [] };
    }
  } catch (error) {
    console.error(`❌ خطأ في جلب بيانات الرسم البياني: ${type}`, error);
    return { success: false, data: [] };
  }
};


// دوال مساعدة لكل نوع (اختياري)
export const getEvaluationsChart = () => getChartData("evaluations");
export const getExamsChart = () => getChartData("exams");
export const getRatingsChart = () => getChartData("ratings");
export const getStagesChart = () => getChartData("stages");
export const getReportsChart = () => getChartData("reports");
export const getStudentsChart = () => getChartData("students");

