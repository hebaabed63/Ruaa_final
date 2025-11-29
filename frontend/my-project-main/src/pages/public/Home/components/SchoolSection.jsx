import React, { useState, useEffect } from 'react';
import { FaStar, FaMapMarkerAlt, FaUsers, FaGraduationCap } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useNavigate } from "react-router-dom";
import { schoolsAPI } from '../../../../services/apiService';
import locate from '../../../../assets/icons/locate.svg';
import studentss from '../../../../assets/icons/studentss.svg';
import buildingsblack from '../../../../assets/icons/buildingsblack.svg';

import School1 from '../../../../assets/images/School 1.jpg';
import School2 from '../../../../assets/images/School 2.jpg';
import School3 from '../../../../assets/images/School 3.jpg';
import search2 from "../../../../assets/icons/search2.svg";

const defaultImages = [School1, School2, School3];

const SchoolSection = () => {
  const navigate = useNavigate();


  // البيانات والحالة
  const [allSchools, setAllSchools] = useState([]);       // كل المدارس المحمّلة (قد تكون 3 أولية أو أكثر بعد load more)
  const [filteredSchools, setFilteredSchools] = useState([]); // ما يُعرض بناءً على البحث/تحميل المزيد
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");

  // إعدادات pagination / limits
  const initialLimit = 3;   // عرض افتراضي
  const loadMoreLimit = 10; // عند الضغط على تحميل المزيد نجيب 10 (أو أكثر)
  // عند البحث نستخدم limit كبير لضمان تغطية النتائج أو حسب باك
  const searchLimit = 1000;

  // -------------------
  // Helper: تحويل شكل الـ API إلى النموذج المطلوب للواجهة
  // -------------------
  const formatSchools = (schoolsArray = []) => {
 
    return schoolsArray.map((school, index) => ({

      id: school.school_id ?? school.id ?? `${index}`,
      name: school.name ?? school.english_name ?? "مدرسة غير محددة",
      image:
         `http://localhost:8000/storage/${school.cover_image}`??
        `http://localhost:8000/storage/${school.logo}` ??
        defaultImages[index % defaultImages.length],
      location: school.city ?? school.region ?? school.address ?? "غير محدد",
      students: school.students_count ?? school.students ?? "غير محدد",
      levels: school.level ?? school.levels ?? "غير محدد",
      rating: school.rating !== undefined && school.rating !== null ? parseFloat(school.rating) : 0,
      reviews: school.reviews_count ?? school.reviews ?? 0,
    }));
  };

  // -------------------
  // Initial load: جلب 3 مدارس (page=1, limit=3)
  // -------------------
  useEffect(() => {
    const fetchInitial = async () => {
      try {
        setLoading(true);
        setError(null);

        // نفترض أن API لديها endpoint getAll: GET /api/schools?page=1&limit=3
        const response = await schoolsAPI.getAll({ page: 1, limit: initialLimit });
        // قد يرجع response.data أو response.data.data...: نعالج كل الاحتمالات
        const payload = response?.data ?? response;
        let schoolsData = [];

        if (Array.isArray(payload?.data?.schools)) schoolsData = payload.data.schools;
        else if (Array.isArray(payload?.schools)) schoolsData = payload.schools;
        else if (Array.isArray(payload?.data)) schoolsData = payload.data;
        else if (Array.isArray(payload)) schoolsData = payload;

        const formatted = formatSchools(schoolsData);
        setAllSchools(formatted);
        setFilteredSchools(formatted);
      } catch (err) {
        console.error("❌ Error fetching initial schools:", err);
        setError("فشل في تحميل بيانات المدارس");
      } finally {
        setLoading(false);
      }
    };

    fetchInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------------------
  // البحث عبر السيرفر (server-side search)
  // -------------------
  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const q = (searchTerm || "").trim();
    if (!q) {
      // إذا حُذِف نص البحث نرجع البيانات المفعّلة حالياً (allSchools)
      setFilteredSchools(allSchools);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // استدعاء endpoint البحث؛ تأكد من اسم المعامل (q أو query) في باكك
      const response = await schoolsAPI.search({ q, page: 1, limit: searchLimit });
      const payload = response?.data ?? response;
      let searchResults = [];

      if (Array.isArray(payload?.data?.schools)) searchResults = payload.data.schools;
      else if (Array.isArray(payload?.schools)) searchResults = payload.schools;
      else if (Array.isArray(payload?.data)) searchResults = payload.data;
      else if (Array.isArray(payload)) searchResults = payload;

      const formatted = formatSchools(searchResults);
      setFilteredSchools(formatted);
    } catch (err) {
      console.error("❌ Error searching schools:", err);
      // fallback: فلترة محلية على كل المدارس المحمّلة ( لو موجودة )

      const fallbackSchools = [
        {
          id: 1,
          name: "مدرسة النجاح الحديثة",
          image: School1,
          location: "غزة - الرمال",
          students: "500",
          levels: "ابتدائي - ثانوي",
          rating: "4.8",
          reviews: "430",
        },
        {
          id: 2,
          name: "مدرسة الأمل النموذجية",
          image: School2,
          location: "طولكرم",
          students: "1100",
          levels: "ابتدائي",
          rating: "4.5",
          reviews: "85",
        },
        {
          id: 3,
          name: "مدرسة المستقبل التطويرية",
          image: School3,
          location: "الخليل",
          students: "720",
          levels: "ثانوي",
          rating: "4.9",
          reviews: "150",
        },
      ];

      setAllSchools(fallbackSchools);
      setFilteredSchools(fallbackSchools);
      setLoading(false);
      const safeQ = q.toLowerCase();
      const localFiltered = allSchools.filter((s) => {
        const name = (s.name ?? "").toString().toLowerCase();
        const location = (s.location ?? "").toString().toLowerCase();
        return name.includes(safeQ) || location.includes(safeQ);
      });
      setFilteredSchools(localFiltered);
      setError("فشل البحث عبر الخادم — تم البحث محلياً");
    } finally {
      setLoading(false);
    }
  };

  // -------------------
  // زر تحميل المزيد: يجلب 10 مدارس ويُلحق النتائج (append) بدون تكرار
  // -------------------
  const loadMoreSchools = async () => {
    try {
      setLoadingMore(true);
      setError(null);

      const response = await schoolsAPI.getAll({ page: 1, limit: loadMoreLimit });
      const payload = response?.data ?? response;
      let more = [];

      if (Array.isArray(payload?.data?.schools)) more = payload.data.schools;
      else if (Array.isArray(payload?.schools)) more = payload.schools;
      else if (Array.isArray(payload?.data)) more = payload.data;
      else if (Array.isArray(payload)) more = payload;

      const formattedMore = formatSchools(more);

      // append without duplicates (based on id)
      setAllSchools(prev => {
        const merged = [...prev];
        formattedMore.forEach(item => {
          if (!merged.some(x => String(x.id) === String(item.id))) merged.push(item);
        });
        return merged;
      });

      setFilteredSchools(prev => {
        const merged = [...prev];
        formattedMore.forEach(item => {
          if (!merged.some(x => String(x.id) === String(item.id))) merged.push(item);
        });
        return merged;
      });
    } catch (err) {
      console.error("❌ Error loadMoreSchools:", err);
      setError("فشل في تحميل المزيد من المدارس");
    } finally {
      setLoadingMore(false);
    }
  };

  // -------------------
  // التنقل لصفحة تفاصيل المدرسة
  // -------------------
  const goToSchoolProfile = (id) => {
    navigate(`/schoolProfile/${id}`);
  };





  //  // 🔍 فلترة المدارس حسب البحث المحلي
  //  useEffect(() => {
  //    if (searchTerm) {
  //      const filtered = allSchools.filter(
  //        (school) =>
  //          school.name.includes(searchTerm) || school.location.includes(searchTerm)
  //      );
  //      setFilteredSchools(filtered);
  //    } else {
  //      setFilteredSchools(allSchools);
  //    }
  //  }, [searchTerm, allSchools]);

  //  // 🧠 دالة البحث من API
  //  const handleSearch = async (e) => {
  //    e.preventDefault();
  //    if (!searchTerm.trim()) {
  //      setFilteredSchools(allSchools);
  //      return;
  //    }

  //    try {
  //      setLoading(true);
  //      const response = await schoolsAPI.search({ q: searchTerm });
  //      console.log('🔎 Search response:', response.data);

  //      let searchResults = [];

  //      if (response.data?.data?.schools && Array.isArray(response.data.data.schools)) {
  //        searchResults = response.data.data.schools;
  //      }
  //      else if (Array.isArray(response.data)) {
  //        searchResults = response.data;
  //      }
  //      else if (Array.isArray(response.data.data)) {
  //        searchResults = response.data.data;
  //      }
  //      else if (Array.isArray(response.data.schools)) {
  //        searchResults = response.data.schools;
  //      }

  //      const formattedResults = searchResults.map((school, index) => ({
  //        id: school.school_id || school.id,
  //        name: school.name || school.english_name || 'مدرسة غير محددة',
  //        image:
  //          school.image ||
  //          school.logo ||
  //          school.cover_image ||
  //          defaultImages[index % defaultImages.length],
  //        location: school.city || school.region || school.address || 'غير محدد',
  //        students: school.students_count || 'غير محدد',
  //        levels: school.level || 'غير محدد',
  //        rating: parseFloat(school.rating) || 0,
  //        reviews: school.reviews_count || 0,
  //      }));

  //      setFilteredSchools(formattedResults);
  //    } catch (error) {
  //      console.error('❌ Error searching schools:', error);
  //      const filtered = allSchools.filter(
  //        (school) =>
  //          school.name.includes(searchTerm) || school.location.includes(searchTerm)
  //      );
  //      setFilteredSchools(filtered);
  //    } finally {
  //      setLoading(false);
  //    }
  //  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 font-cairo flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري تحميل المدارس...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 font-cairo flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="text-red-500 text-2xl mb-4">⚠️</div>
          <p className="text-red-600 font-medium">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white font-cairo flex flex-col items-center" dir="rtl">

      {/* قسم البحث */}
      <section className="py-10 px-4 w-full">
        <div className="mx-auto max-w-7xl">
          <motion.form
            onSubmit={handleSearch}
            className="flex items-center bg-[#F2F3F0] rounded-lg px-4 py-3 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <img
              src={search2}
              alt="أيقونة البحث"
              className="h-5 w-5 object-contain ml-2"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن اسم المدرسة أو اسم المنطقة.."
              className="w-full bg-[#F2F3F0] text-right focus:outline-none placeholder-[#A9A9A9] font-light"
            />
          </motion.form>
        </div>
      </section>

      {/* قسم البطاقات */}
      <section className="py-16 px-4 w-full">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          {filteredSchools.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">لم يتم العثور على مدارس مطابقة لبحثك</p>
              <button
                onClick={() => setSearchTerm("")}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                عرض جميع المدارس
              </button>
            </div>
          ) : (
            filteredSchools.map((school, index) => (
              <motion.div
                key={school.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -10 }}
              >
                <div className="relative h-48 overflow-hidden">
                  <motion.img
                    src={school.image}
                    alt={school.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => { e.target.src = "/placeholder-school.jpg"; }}
                  />
                  <div className="absolute top-4 left-4 bg-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                    <FaStar className="text-yellow-400" />
                    <span className="text-green-600 font-medium">{school.rating}</span>
                    <span className="text-black font-light text-xs">({school.reviews} تقييم)</span>
                  </div>
                </div>

                <div className="p-4 text-right">
                  <h3 className="text-lg font-semibold mb-3">{school.name}</h3>
                  <div className="flex justify-between text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-1">
                     <img src={locate} alt="icon" className="w-4 h-4" />
                      <span className="font-normal">{school.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                    <img src={studentss} alt="icon" className="w-4 h-4" />
                      <span className="font-normal">{school.students} طالب</span>
                    </div>
                    <div className="flex items-center gap-1">
                     <img src={buildingsblack} alt="icon" className="w-4 h-4" />
                      <span className="font-normal">{school.levels}</span>
                    </div>
                  </div>
                  <motion.button
                    onClick={()=>goToSchoolProfile(school.id)}
                    className="w-full font-medium text-primary border border-primary py-2 rounded-lg hover:bg-primary hover:text-white transition"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    عرض التفاصيل
                  </motion.button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default SchoolSection;
