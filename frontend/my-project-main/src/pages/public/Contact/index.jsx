import React, { useState, useEffect, useContext, createContext } from 'react';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'react-hot-toast';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { contactAPI } from '../../../services/apiService';
import ContactForm from './components/ContactForm';
import MapSection from './components/MapSection';
import headerimg from '../../../assets/images/headerimg1.png';

// 🟢 إنشاء الـ Context
const ContactContext = createContext();

// 🟣 Hook مخصص للوصول إلى بيانات التواصل من الـ Context
export const useContactData = () => {
  const context = useContext(ContactContext);
  if (!context) {
    throw new Error("useContactData يجب أن يُستخدم داخل ContactProvider");
  }
  return context;
};

// 🟢 مزود البيانات (Provider)
const ContactProvider = ({ children }) => {
  const [contactData, setContactData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submissionCount, setSubmissionCount] = useState(0);

  // 🟡 جلب بيانات التواصل من الـ API الحقيقي
  const fetchContactData = async () => {
    try {
      setLoading(true);
      const response = await contactAPI.getInfo();
      setContactData(response.data);
      setError(null);
    } catch (err) {
      setError('فشل في تحميل بيانات الاتصال');
      console.error('Error fetching contact data:', err);
    } finally {
      setLoading(false);
    }
  };

  // 🟣 إرسال نموذج التواصل
  const submitForm = async (formData) => {
    try {
      const response = await contactAPI.send(formData);
      setSubmissionCount((prev) => prev + 1);
      toast.success(response.data?.message || "تم إرسال رسالتك بنجاح!", {
        duration: 4000,
        position: 'top-center',
        style: { fontFamily: 'Cairo, sans-serif', direction: 'rtl', textAlign: 'right' }
      });
      return response.data;
    } catch (err) {
      toast.error(err.message || 'حدث خطأ أثناء الإرسال', {
        duration: 4000,
        position: 'top-center',
        style: { fontFamily: 'Cairo, sans-serif', direction: 'rtl', textAlign: 'right' }
      });
      throw err;
    }
  };

  useEffect(() => {
    fetchContactData();
  }, []);

  const value = {
    contactData,
    loading,
    error,
    submissionCount,
    refreshData: fetchContactData,
    submitForm,
  };

  return (
    <ContactContext.Provider value={value}>
      {children}
      <Toaster />
    </ContactContext.Provider>
  );
};

// 🌀 مكون التحميل
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen bg-white">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
      <p className="text-gray-600 font-cairo">جاري التحميل...</p>
    </div>
  </div>
);

// ❌ مكون الخطأ
const ErrorMessage = ({ error, onRetry }) => (
  <div className="flex items-center justify-center min-h-screen bg-white">
    <div className="text-center p-8">
      <div className="text-red-500 text-xl mb-4">⚠️</div>
      <p className="text-gray-800 font-cairo mb-4">{error}</p>
      <button
        onClick={onRetry}
        className="bg-primary-500 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors font-cairo"
      >
        إعادة المحاولة
      </button>
    </div>
  </div>
);

// 🧭 محتوى صفحة التواصل
const ContactContent = () => {
  const { contactData, loading, error, refreshData } = useContactData();

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} onRetry={refreshData} />;
  if (!contactData) return <ErrorMessage error="لا توجد بيانات متاحة" onRetry={refreshData} />;

  return (
    <motion.div
      className="flex flex-col min-h-screen font-cairo bg-gradient-to-br from-blue-50/30 via-white to-indigo-50/40"
      dir={contactData.pageInfo?.isRTL ? "rtl" : "ltr"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* 🏞️ الهيدر */}
      <div className="relative h-[210px]">
        <img
          src={headerimg}
          alt="خلفية الهيدر"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-600/50 to-cyan-950/10"></div>
        <Header title={contactData.pageInfo?.title} variant="default" />
      </div>

      {/* ✉️ نموذج التواصل */}
      <main className="flex-grow relative overflow-hidden">
        {/* مؤثرات خلفية */}
        <motion.div
          className="absolute top-20 left-10 w-64 h-64 bg-gradient-to-br from-blue-200/10 to-indigo-300/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-40 right-20 w-48 h-48 bg-gradient-to-br from-purple-200/8 to-pink-300/8 rounded-full blur-2xl"
          animate={{ scale: [1, 1.3, 1], opacity: [0.08, 0.2, 0.08] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 3 }}
        />

        <motion.section
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="py-16 relative z-10"
        >
          <ContactForm data={contactData.pageInfo} />
        </motion.section>

        <motion.section
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
          className="py-16 relative z-10"
        >
          <MapSection data={contactData.mapInfo} />
        </motion.section>
      </main>

      <Footer />
    </motion.div>
  );
};

// 🌟 المكون الرئيسي
export default function Contact() {
  return (
    <ContactProvider>
      <ContactContent />
    </ContactProvider>
  );
}
