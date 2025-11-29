import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import Infinity from "../../../../assets/icons/Infinity.svg";
import alofoq from "../../../../assets/images/alofoq.png";
import lab1 from "../../../../assets/images/lab1.png";
import lab2 from "../../../../assets/images/lab2.png";

const defaultSlides = [
  {
    image: alofoq,
    text: <div><p className="whitespace-pre-line text-white text-3xl font-medium">
                  {`
تأسست المدرسة   عام 2005 كمدرسة خاصة
         تهدف إلى توفير تعليم متكامل وفق أعلى المعايير التربوية. `}

                </p>
                <p className="whitespace-pre-line text-white  font-normal">
                  {`
بدأت المدرسة بعدد صغير من الصفوف والطلاب، ومع مرور السنوات
         توسعت لتشمل المراحل التعليمية كافة من الروضة وحتى الثانوية..  `}

                </p>
                </div>

                ,
  },
  {
    image: lab1,
    text: <div><p className="whitespace-pre-line text-white text-3xl font-medium">
                  {`
شهدت المدرسة عدة محطات بارزة في مسيرتها:  `}

                </p>
                <p className="whitespace-pre-line text-white  font-normal">
                  {`
منها افتتاح مختبرات العلوم والحاسوب عام 2010،
          وإطلاق برنامج الأنشطة اللامنهجية عام 2013،
          وحصولها على اعتماد الوزارة كمدرسة متميزة عام 2018.  `}

                </p>
                </div>,
  },
  {
    image: lab2,
    text: <div><p className="whitespace-pre-line text-white text-3xl font-medium">
                  {`
تتبنّى المدرسة رؤية واضحة تقوم على إعداد جيل واعٍ ومبدع `}

                </p>
                <p className="whitespace-pre-line text-white  font-normal">
                  {`
وتحرص على دمج التكنولوجيا في التعليم وتوفير بيئة محفزة على البحث والاكتشاف.
          `}

                </p>
                </div>,
  },
];
const BASE_URL = 'http://127.0.0.1:8000/storage';


export default function Briefsummary({ schoolId }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [slides, setSlides] = useState(defaultSlides);
  const [loading, setLoading] = useState(true);

 // ✅ دالة لمعالجة URLs للصور
  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/api/placeholder/800/553';
    if (imagePath.startsWith('http')) return imagePath;
    if (imagePath.startsWith('/')) return `${BASE_URL}${imagePath}`;
    return `${BASE_URL}/${imagePath}`;
  };
    // ✅ جلب الإنجازات من API
  const fetchAchievements = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://127.0.0.1:8000/api/schools/school/${schoolId}/achievements`);

      if (response.ok) {
        const result = await response.json();

        // استخراج البيانات من الاستجابة
        const achievementsData = result.data || result.achievements || result;

        if (Array.isArray(achievementsData) && achievementsData.length > 0) {
          // تحويل بيانات API إلى تنسيق الشرائح
          const apiSlides = achievementsData.map(achievement => ({
            image: getImageUrl(achievement.image),
            text: (
              <div>
                <p className="whitespace-pre-line text-white text-3xl font-medium">
                  {achievement.title}
                </p>
                <p className="whitespace-pre-line text-white font-normal mt-4">
                  {achievement.description}
                </p>
                {achievement.date && (
                  <p className="whitespace-pre-line text-yellow-300 font-normal mt-2">
                    {`📅 ${achievement.date}`}
                  </p>
                )}
              </div>
            )
          }));

          setSlides(apiSlides);
        }
        // إذا لم توجد إنجازات، تبقى البيانات الافتراضية
      }
    } catch (error) {
      console.error('❌ خطأ في جلب الإنجازات:', error);
      // في حالة الخطأ، تبقى البيانات الافتراضية
    } finally {
      setLoading(false);
    }
  };

  // ✅ جلب البيانات عند تحميل المكون
  useEffect(() => {
    if (schoolId) {
      fetchAchievements();
    }
  }, [schoolId]);
  // ✅ إذا كان التحميل، نعرض الهيكل الأساسي
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="w-full"
      >
        <div className="relative w-full h-[553px] rounded-xl overflow-hidden mt-14 bg-gray-200 dark:bg-gray-700 animate-pulse">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-300 rounded-full animate-pulse mx-auto mb-4"></div>
              <div className="w-64 h-6 bg-gray-300 rounded animate-pulse mx-auto mb-2"></div>
              <div className="w-96 h-4 bg-gray-300 rounded animate-pulse mx-auto"></div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="w-full"
    >
      {/* العنوان   */}
      <div className="relative w-full h-[553px] rounded-xl overflow-hidden mt-14">
        {/* الصورة */}
        <AnimatePresence mode="wait">
          <motion.img
            key={activeIndex}
            src={slides[activeIndex].image}
            alt="school"
            className="w-full h-full object-cover"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            onError={(e) => {
              // صورة بديلة إذا فشل تحميل الصورة
              e.target.src = defaultSlides[1].image}}
          />
        </AnimatePresence>

        {/* Overlay شفاف */}
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>

        {/* النص في وسط الصورة */}
        <div className="absolute inset-0 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.h2
              key={activeIndex}
              className="text-right px-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              {slides[activeIndex].text}
            </motion.h2>
          </AnimatePresence>
        </div>

        {/* الدوائر بأسفل يسار الصورة */}
        <div className="absolute bottom-4 left-4 flex gap-2">
          {slides.map((_, idx) => (
            <motion.button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`transition-all duration-300 rounded-full ${
                activeIndex === idx
                  ? "w-20 h-4 bg-white"
                  : "w-3 h-3 bg-gray-300"
              }`}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
