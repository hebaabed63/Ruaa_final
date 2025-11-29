import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useParams } from 'react-router-dom';

import Header from "../components/Header";
import Footer from "../components/Footer";
import SchoolInfo from "../../public/SchoolProfile/components/SchoolInfo";
import Briefsummary from "../../public/SchoolProfile/components/Briefsummary";
import SchoolEvaluation from "../../public/SchoolProfile/components/SchoolEvaluation";
import GenerelEvaluation from "../../public/SchoolProfile/components/GenerelEvaluation";
import headerimg from '../../../assets/images/headerimg1.png';
import { schoolsAPI } from "../../../services/apiService"; // تأكد من المسار

export default function SchoolProfile() {
  const { id } = useParams();
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [features, setFeatures] = useState([]);

  useEffect(() => {
    const fetchSchoolData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!id) {
          setError('معرف المدرسة غير محدد');
          setLoading(false);
          return;
        }

        const response = await schoolsAPI.getById(id);

        if (response.data.success) {
          const schoolData = response.data.data;
          setSchool(schoolData);

          // معالجة حقل features إذا كان موجوداً
          if (schoolData.features) {
            try {
              const parsedFeatures = JSON.parse(schoolData.features);
              setFeatures(Array.isArray(parsedFeatures) ? parsedFeatures : []);
            } catch (e) {
              console.error('Error parsing features:', e);
              setFeatures([]);
            }
          }
        } else {
          setError('المدرسة غير موجودة');
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'حدث خطأ أثناء جلب بيانات المدرسة'
        );
        console.error('Error fetching school data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSchoolData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen font-cairo font-arabic bg-white" dir="rtl">
        <div className="flex-1 flex justify-center items-center">
          <div className="text-gray-600">جاري تحميل بيانات المدرسة...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col min-h-screen font-cairo font-arabic bg-white" dir="rtl">
        <div className="flex-1 flex justify-center items-center">
          <div className="text-red-500 text-center">
            {error}
            <br />
            <button
              onClick={() => window.location.reload()}
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!school) {
    return (
      <div className="flex flex-col min-h-screen font-cairo font-arabic bg-white" dir="rtl">
        <div className="flex-1 flex justify-center items-center">
          <div className="text-gray-600">لا توجد بيانات للمدرسة</div>
        </div>
      </div>
    );
  }

  return (
      <div className="flex flex-col min-h-screen font-cairo font-arabic bg-white" dir="rtl">

      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative h-[210px]"
      >
        <img
          src={headerimg}
          alt="خلفية الهيدر"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-600/50 to-cyan-950/10"></div>
        <Header title={`المدارس / ${school.name}`} variant="default" />
      </motion.div>

      {/* نموذج التواصل */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <SchoolInfo school={school} />

      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Briefsummary schoolId={school.school_id}/>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <SchoolEvaluation/>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <GenerelEvaluation schoolId={school.school_id} />
      </motion.div>

      {/* الفوتر */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <Footer />
      </motion.div>

    </div>
  );

}

