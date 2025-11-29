import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUser, FaFolder, FaCalendar, FaCheck, FaClock, FaTimes, FaComment, FaPaperPlane, FaExclamationTriangle, FaRedo } from 'react-icons/fa';
import { complaintsService } from '../services/complaintsApi';

const ComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openComplaint, setOpenComplaint] = useState(null);
  const [responses, setResponses] = useState({});
  const [responseErrors, setResponseErrors] = useState({});
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // دالة لتحويل role من رقم إلى نص
  const getRoleText = (roleId) => {
    const roles = {
      1: 'مدير',
      2: 'معلم',
      3: 'طالب',
      4: 'ولي أمر',
      5: 'مشرف'
    };
    return roles[roleId] || 'غير محدد';
  };

  // دالة لتحويل status من إنجليزي إلى عربي (محدثة)
  const getStatusText = (status) => {
    const statuses = {
      'pending': 'جديدة',
      'in_review': 'قيد المراجعة',
      'responded': 'تم الرد',
      'rejected': 'مرفوضة'
    };
    return statuses[status] || status;
  };

  // دالة لمعالجة البيانات القادمة من الـ API
  const processComplaintData = (data) => {
    if (!data || !Array.isArray(data)) {
      return [];
    }

    return data.map(complaint => ({
      id: complaint.id || Math.random(),
      sender: complaint.sender || 'مستخدم غير معروف',
      role: getRoleText(complaint.role),
      type: complaint.type,
      date: complaint.date || 'غير محدد',
      status: getStatusText(complaint.status),
      summary: complaint.summary || 'لا يوجد ملخص',
      details: complaint.details || 'لا توجد تفاصيل إضافية',
      attachment: complaint.attachment,
      response: complaint.response,
      responded_at: complaint.responded_at
    }));
  };

  // جلب البيانات من الـ API
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await complaintsService.getAllComplaints();

      const processedData = processComplaintData(data);
      setComplaints(processedData);

      if (processedData.length === 0) {
        setError('لا توجد شكاوى لعرضها');
      }
    } catch (err) {
      console.error('❌ Error fetching complaints:', err);
      setError('فشل في تحميل الشكاوى. يرجى المحاولة مرة أخرى.');
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const toggleDetails = async (id) => {
    if (openComplaint === id) {
      setOpenComplaint(null);
      setResponseErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
      return;
    }
    setOpenComplaint(id);
  };

  const handleResponseChange = (id, value) => {
    setResponses({
      ...responses,
      [id]: value
    });

    if (responseErrors[id]) {
      setResponseErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
    }
  };

  // ✅ أضف هذه الدالة المفقودة
  const validateResponse = (response) => {
    if (!response || response.trim().length < 10) {
      return "الرد يجب أن يحتوي على 10 أحرف على الأقل";
    }
    return null;
  };

  const handleSubmitResponse = async (id) => {
    const response = responses[id] || "";
    const error = validateResponse(response);

    if (error) {
      setResponseErrors({
        ...responseErrors,
        [id]: error
      });
      return;
    }

    try {
      await complaintsService.submitResponse(id, response);
      setSuccessMessage('تم إرسال الرد بنجاح!');

      setTimeout(() => {
        fetchComplaints();
        setSuccessMessage(null);
      }, 2000);

      setTimeout(() => {
        setOpenComplaint(null);
        setResponses(prev => {
          const newResponses = { ...prev };
          delete newResponses[id];
          return newResponses;
        });
      }, 1500);

    } catch (err) {
      console.error('❌ Error submitting response:', err);
      setResponseErrors({
        ...responseErrors,
        [id]: 'فشل في إرسال الرد. يرجى المحاولة مرة أخرى.'
      });
    }
  };

  // دالة منفصلة لتحديث الحالة فقط
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await complaintsService.updateComplaintStatus(id, newStatus);
      setSuccessMessage(`تم تحديث الحالة إلى "${newStatus}" بنجاح!`);

      setTimeout(() => {
        fetchComplaints();
        setSuccessMessage(null);
      }, 2000);

    } catch (err) {
      console.error('❌ Error updating status:', err);
      setError('فشل في تحديث الحالة. يرجى المحاولة مرة أخرى.');
    }
  };

  // تحديث getStatusClass ليتناسب مع الحالات الجديدة
  const getStatusClass = (status) => {
    switch (status) {
      case "جديدة":
        return "bg-green-100 text-green-700";
      case "قيد المراجعة":
        return "bg-yellow-100 text-yellow-700";
      case "تم الرد":
        return "bg-blue-100 text-blue-700";
      case "مرفوضة":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "جديدة":
        return <FaCheck className="text-green-500" />;
      case "قيد المراجعة":
        return <FaClock className="text-yellow-500" />;
      case "تم الرد":
        return <FaComment className="text-blue-500" />;
      case "مرفوضة":
        return <FaTimes className="text-red-500" />;
      default:
        return <FaComment className="text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64" dir="rtl">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"
        />
      </div>
    );
  }

  if (error && complaints.length === 0) {
    return (
      <div className="flex justify-center items-center h-64" dir="rtl">
        <div className="text-center">
          <FaExclamationTriangle className="text-red-500 text-4xl mx-auto mb-4" />
          <p className="text-red-500 text-xl mb-4">{error}</p>
          <button
            onClick={fetchComplaints}
            className="flex items-center bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600 transition-colors mx-auto"
          >
            <FaRedo className="ml-2" />
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <motion.h1
          className="text-3xl font-bold text-gray-800"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          الشكاوى
        </motion.h1>

        <button
          onClick={fetchComplaints}
          className="flex items-center bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
        >
          <FaRedo className="ml-2" />
          تحديث
        </button>
      </div>

      {/* رسائل النجاح */}
      {successMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4"
        >
          {successMessage}
        </motion.div>
      )}

      {/* Stats Summary - محدث */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 mr-4">
              <FaExclamationTriangle className="text-green-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">جديدة</p>
              <p className="text-2xl font-bold text-gray-800">
                {complaints.filter(c => c.status === "جديدة").length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-100 mr-4">
              <FaClock className="text-yellow-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">قيد المراجعة</p>
              <p className="text-2xl font-bold text-gray-800">
                {complaints.filter(c => c.status === "قيد المراجعة").length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 mr-4">
              <FaComment className="text-blue-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">تم الرد</p>
              <p className="text-2xl font-bold text-gray-800">
                {complaints.filter(c => c.status === "تم الرد").length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-red-100 mr-4">
              <FaTimes className="text-red-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">مرفوضة</p>
              <p className="text-2xl font-bold text-gray-800">
                {complaints.filter(c => c.status === "مرفوضة").length}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-4"
        >
          {error}
        </motion.div>
      )}

      {/* Complaints List */}
      <div className="space-y-4">
        <AnimatePresence>
          {complaints.map((complaint, index) => (
            <motion.div
              key={complaint.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{
                scale: 1.02,
                boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
              }}
              className="bg-white p-5 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100"
            >
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-white mr-3">
                    <FaUser />
                  </div>
                  <div>
                    <p className="text-gray-800 font-semibold">
                      {complaint.sender}
                    </p>
                    <p className="text-gray-500 text-sm">
                      {complaint.role}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm text-gray-500 flex items-center justify-end">
                    <FaCalendar className="ml-1" />
                    {complaint.date}
                  </span>
                </div>
              </div>

              <div className="flex justify-between mb-3">
                <p className="flex items-center text-gray-700">
                  <FaFolder className="ml-2 text-gray-400" /> {complaint.type}
                </p>
                <span className={`px-3 py-1 rounded-full text-sm flex items-center ${getStatusClass(complaint.status)}`}>
                  {getStatusIcon(complaint.status)}
                  <span className="mr-1">{complaint.status}</span>
                </span>
              </div>

              <p className="text-gray-600 mb-4">💬 {complaint.summary}</p>

              <div className="flex justify-between items-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleDetails(complaint.id)}
                  className="text-pink-600 hover:text-pink-700 font-semibold flex items-center"
                >
                  عرض التفاصيل
                  <motion.span
                    animate={{ rotate: openComplaint === complaint.id ? 180 : 0 }}
                    className="mr-2"
                  >
                    ▼
                  </motion.span>
                </motion.button>

                {/* أزرار تغيير الحالة */}
                {complaint.status !== "تم الرد" && complaint.status !== "مرفوضة" && (
                  <div className="flex space-x-2 space-x-reverse">
                    <button
                      onClick={() => handleUpdateStatus(complaint.id, "قيد المراجعة")}
                      className="bg-yellow-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-yellow-600"
                    >
                      نقل للمراجعة
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(complaint.id, "مرفوضة")}
                      className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600"
                    >
                      رفض
                    </button>
                  </div>
                )}
              </div>

              {/* Complaint details + response form */}
              <AnimatePresence>
                {openComplaint === complaint.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{
                      duration: 0.4,
                      type: "spring",
                      stiffness: 300,
                      damping: 30
                    }}
                    className="mt-5 p-5 bg-gray-50 rounded-xl border border-gray-200"
                  >
                    <h3 className="font-bold text-gray-800 mb-3">تفاصيل الشكوى:</h3>
                    <p className="text-gray-700 mb-5 leading-relaxed">{complaint.details}</p>

                    {complaint.response && (
                      <div className="mb-5 p-4 bg-blue-50 rounded-lg">
                        <h3 className="font-bold text-gray-800 mb-2">الرد السابق:</h3>
                        <p className="text-gray-700">{complaint.response}</p>
                        {complaint.responded_at && (
                          <p className="text-sm text-gray-500 mt-2">
                            تم الرد في: {complaint.responded_at}
                          </p>
                        )}
                      </div>
                    )}

                    {complaint.status !== "تم الرد" && (
                      <>
                        <h3 className="font-bold text-gray-800 mb-3">الرد على الشكوى:</h3>
                        <textarea
                          value={responses[complaint.id] || ""}
                          onChange={(e) => handleResponseChange(complaint.id, e.target.value)}
                          className={`w-full border rounded-lg p-3 text-sm mb-2 transition-all ${
                            responseErrors[complaint.id]
                              ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                              : "border-gray-300 focus:ring-pink-500 focus:border-pink-500"
                          }`}
                          placeholder="أدخل الرد على الشكوى..."
                          rows="4"
                        />
                        {responseErrors[complaint.id] && (
                          <motion.p
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-500 text-sm mb-3"
                          >
                            {responseErrors[complaint.id]}
                          </motion.p>
                        )}

                        <div className="flex justify-end">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleSubmitResponse(complaint.id)}
                            className="flex items-center bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white px-5 py-2 rounded-lg transition-all shadow-md hover:shadow-lg"
                          >
                            <FaPaperPlane className="ml-2" />
                            إرسال الرد
                          </motion.button>
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ComplaintsPage;
