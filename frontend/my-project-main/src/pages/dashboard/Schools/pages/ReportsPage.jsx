import React, { useState, useEffect } from "react";
import {
  FaSearch,
  FaDownload,
  FaFileAlt,
  FaExclamationTriangle,
  FaEye,
  FaCheck,
  FaTimes,
  FaClock,
  FaEdit,
  FaTimesCircle
} from "react-icons/fa";
import { motion } from "framer-motion";
import { reportService } from "../services/reportsApi";

export default function ReportsPage() {
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchInput, setSearchInput] = useState(""); // المدخل المؤقت للبحث
    const [searchTerm, setSearchTerm] = useState(""); // مصطلح البحث الفعلي
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedReport, setSelectedReport] = useState(null);
    const [showReportModal, setShowReportModal] = useState(false);
    const [downloadLoading, setDownloadLoading] = useState(null);

    // تعريف classes للحالات والأولويات
    const statusClasses = {
        "draft": "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
        "submitted": "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
        "reviewed": "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
        "approved": "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
        "rejected": "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };

    const priorityClasses = {
        "low": "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
        "medium": "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
        "high": "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
        "urgent": "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };

    // جلب التقارير من API
    const fetchReports = async (filters = {}) => {
        try {
            setLoading(true);
            setError(null);

            const response = await reportService.getReceivedReports(filters);

            if (response.success) {
                setReports(response.data);
            } else {
                setError(response.message || 'فشل في جلب البيانات');
            }
        } catch (err) {
            console.error('Error fetching reports:', err);
            setError('حدث خطأ في جلب البيانات');
        } finally {
            setLoading(false);
        }
    };

    // جلب التقارير مع التصفية
    useEffect(() => {
        const filters = {
            search: searchTerm,
            status: statusFilter,
            priority: priorityFilter,
            per_page: rowsPerPage,
            page: currentPage
        };
        fetchReports(filters);
    }, [currentPage, rowsPerPage, searchTerm, statusFilter, priorityFilter]);

    // دالة البحث
    const handleSearch = () => {
        setSearchTerm(searchInput);
        setCurrentPage(1); // العودة للصفحة الأولى عند البحث
    };

    // البحث عند الضغط على Enter
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    // مسح البحث
    const handleClearSearch = () => {
        setSearchInput("");
        setSearchTerm("");
        setCurrentPage(1);
    };

    const handleDownloadReport = async (reportId, reportTitle) => {
        try {
            setDownloadLoading(reportId);

            const blob = await reportService.downloadReport(reportId);

            // إنشاء رابط تحميل للبيانات المستلمة
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;

            // تحديد امتداد الملف بناءً على نوع المحتوى
            let fileExtension = 'pdf';
            if (blob.type.includes('word')) {
                fileExtension = 'docx';
            } else if (blob.type.includes('excel') || blob.type.includes('sheet')) {
                fileExtension = 'xlsx';
            } else if (blob.type.includes('image')) {
                fileExtension = blob.type.split('/')[1];
            }

            // استخدام عنوان التقرير كاسم للملف
            const fileName = `${reportTitle || 'report'}.${fileExtension}`;
            link.setAttribute('download', fileName);

            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            // إظهار رسالة نجاح
            alert(`تم تحميل التقرير "${reportTitle}" بنجاح`);

        } catch (err) {
            console.error('Error downloading report:', err);
            alert('فشل في تحميل التقرير: ' + (err.message || 'يرجى المحاولة مرة أخرى'));
        } finally {
            setDownloadLoading(null);
        }
    };

    const handleStatusUpdate = async (reportId, status, comments = '') => {
        try {
            const statusData = { status };
            if (comments) {
                statusData.review_comments = comments;
            }

            const response = await reportService.updateReportStatus(reportId, statusData);

            if (response.success) {
                // تحديث التقرير في القائمة المحلية
                setReports(prevReports =>
                    prevReports.map(report =>
                        report.id === reportId
                            ? { ...report, ...response.data }
                            : report
                    )
                );

                alert('تم تحديث حالة التقرير بنجاح');
            } else {
                throw new Error(response.message);
            }
        } catch (err) {
            console.error('Error updating report status:', err);
            alert('فشل في تحديث حالة التقرير: ' + err.message);
        }
    };

    const handleViewDetails = (report) => {
        setSelectedReport(report);
        setShowReportModal(true);
    };

    const closeReportModal = () => {
        setShowReportModal(false);
        setSelectedReport(null);
    };

    // تصفية محلي إضافي إذا لزم الأمر
    const filteredReports = reports.filter(report => {
        return report.title?.includes(searchTerm) ||
               report.supervisor_name?.includes(searchTerm) ||
               report.description?.includes(searchTerm);
    });

    const totalPages = Math.ceil(filteredReports.length / rowsPerPage);

    if (loading) {
        return (
            <div className="min-h-screen bg-white dark:bg-gray-900 p-8 flex items-center justify-center" dir="rtl">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"
                />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-white dark:bg-gray-900 p-8 flex items-center justify-center" dir="rtl">
                <div className="text-center">
                    <FaExclamationTriangle className="text-red-500 text-4xl mx-auto mb-4" />
                    <p className="text-red-500 text-xl mb-4">{error}</p>
                    <button
                        onClick={() => fetchReports()}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                    >
                        إعادة المحاولة
                    </button>
                </div>
            </div>
        );
    }

    return (
        <motion.div
            className="min-h-screen bg-white dark:bg-gray-900 p-8"
            dir="rtl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            {/* Header + Search */}
            <motion.div
                className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <motion.div
                    className="text-right"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                >
                    <h1 className="text-4xl font-bold mb-2 text-gray-900 dark:text-gray-100">التقارير المستلمة</h1>
                    <p className="text-gray-500 dark:text-gray-400">عرض التقارير الوصفية والملفات من المشرفين</p>
                </motion.div>

                <motion.div
                    className="flex items-center gap-2"
                    whileHover={{ scale: 1.05 }}
                >
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="ابحث في التقارير..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            className="w-64 border border-gray-300 dark:border-gray-600 rounded-lg pl-10 pr-10 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500"
                        />
                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />

                        {/* زر مسح البحث */}
                        {searchInput && (
                            <button
                                onClick={handleClearSearch}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <FaTimesCircle className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    {/* زر البحث */}
                    <motion.button
                        onClick={handleSearch}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <FaSearch className="h-4 w-4" />
                        بحث
                    </motion.button>
                </motion.div>
            </motion.div>

            {/* Filters */}
            <motion.div
                className="mb-6 flex flex-wrap gap-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                    <option value="">جميع الحالات</option>
                    <option value="draft">مسودة</option>
                    <option value="submitted">مقدمة</option>
                    <option value="reviewed">قيد المراجعة</option>
                    <option value="approved">معتمدة</option>
                    <option value="rejected">مرفوضة</option>
                </select>

                <select
                    value={priorityFilter}
                    onChange={(e) => {
                        setPriorityFilter(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                    <option value="">جميع الأولويات</option>
                    <option value="low">منخفضة</option>
                    <option value="medium">متوسطة</option>
                    <option value="high">عالية</option>
                    <option value="urgent">طارئة</option>
                </select>

                {/* عرض مصطلح البحث الحالي */}
                {searchTerm && (
                    <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900 px-3 py-2 rounded-lg">
                        <span className="text-sm text-blue-600 dark:text-blue-300">
                            البحث عن: "{searchTerm}"
                        </span>
                        <button
                            onClick={handleClearSearch}
                            className="text-blue-400 hover:text-blue-600 dark:hover:text-blue-200"
                        >
                            <FaTimes className="h-3 w-3" />
                        </button>
                    </div>
                )}
            </motion.div>

            {/* Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mt-4"
            >
                {/* Header */}
                <motion.div
                    className="grid grid-cols-7 bg-gray-100 dark:bg-gray-800 p-3 text-right font-semibold text-gray-500 dark:text-gray-200 rounded-t-lg"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                >
                    <div>اسم التقرير</div>
                    <div>المشرف</div>
                    <div>التاريخ</div>
                    <div>الحالة</div>
                    <div>الأولوية</div>
                    <div>الملف</div>
                    <div>الإجراءات</div>
                </motion.div>

                {/* Rows */}
                <div className="space-y-2">
                    {reports.map((report, index) => (
                        <motion.div
                            key={report.id}
                            className="grid grid-cols-7 bg-white dark:bg-gray-700 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600 items-center text-sm"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
                            whileHover={{
                                scale: 1.02,
                                boxShadow: "0 4px 12px rgba(100, 200, 204, 0.3)",
                                transition: { duration: 0.2 }
                            }}
                            whileTap={{ scale: 0.98 }}
                        >
                            {/* اسم التقرير */}
                            <div className="text-gray-800 dark:text-gray-200 font-medium">
                                {report.title}
                                {report.has_description && (
                                    <span className="text-xs text-green-600 mr-2" title="يحتوي على تقرير وصفي">📄</span>
                                )}
                            </div>

                            {/* المشرف */}
                            <div className="text-gray-600 dark:text-gray-400">
                                {report.supervisor_name}
                            </div>

                            {/* التاريخ */}
                            <div className="text-gray-600 dark:text-gray-400">
                                {report.submission_date}
                            </div>

                            {/* الحالة */}
                            <div>
                                <span className={statusClasses[report.status_value]}>
                                    {report.status}
                                </span>
                            </div>

                            {/* الأولوية */}
                            <div>
                                <span className={priorityClasses[report.priority_value]}>
                                    {report.priority}
                                </span>
                            </div>

                            {/* الملف */}
                            <div className="flex justify-center">
                                <motion.button
                                    onClick={() => handleDownloadReport(report.id, report.title)}
                                    className={`p-2 rounded-full ${report.has_file ? 'text-blue-500 hover:text-blue-700' : 'text-gray-400 cursor-not-allowed'}`}
                                    whileHover={{ scale: report.has_file ? 1.1 : 1 }}
                                    whileTap={{ scale: 0.9 }}
                                    disabled={!report.has_file || downloadLoading === report.id}
                                    title={report.has_file ? "تحميل الملف" : "لا يوجد ملف مرفق"}
                                >
                                    {downloadLoading === report.id ? (
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                            className="w-5 h-5 border-t-2 border-b-2 border-blue-500 rounded-full"
                                        />
                                    ) : (
                                        <FaDownload className="h-5 w-5" />
                                    )}
                                </motion.button>
                            </div>

                            {/* الإجراءات */}
                            <div className="flex justify-center gap-2">
                                {/* عرض التفاصيل */}
                                <motion.button
                                    onClick={() => handleViewDetails(report)}
                                    className="p-2 text-green-500 hover:text-green-700 rounded-full"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    title="عرض التفاصيل"
                                >
                                    <FaEye className="h-5 w-5" />
                                </motion.button>

                                {/* إجراءات المراجعة - تظهر فقط للحالات المسموح بها */}
                                {report.can_review && (
                                    <>
                                        <motion.button
                                            onClick={() => handleStatusUpdate(report.id, 'approved', 'تم اعتماد التقرير')}
                                            className="p-2 text-green-500 hover:text-green-700 rounded-full"
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                            title="اعتماد التقرير"
                                        >
                                            <FaCheck className="h-5 w-5" />
                                        </motion.button>
                                        <motion.button
                                            onClick={() => {
                                                const comments = prompt('أدخل سبب الرفض:');
                                                if (comments) {
                                                    handleStatusUpdate(report.id, 'rejected', comments);
                                                }
                                            }}
                                            className="p-2 text-red-500 hover:text-red-700 rounded-full"
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                            title="رفض التقرير"
                                        >
                                            <FaTimes className="h-5 w-5" />
                                        </motion.button>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {reports.length === 0 && (
                    <motion.div
                        className="bg-white dark:bg-gray-700 rounded-lg p-8 text-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <FaFileAlt className="text-4xl text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500 dark:text-gray-400">
                            {searchTerm ? `لا توجد تقارير مطابقة لـ "${searchTerm}"` : "لا توجد تقارير مستلمة"}
                        </p>
                        {searchTerm && (
                            <button
                                onClick={handleClearSearch}
                                className="mt-2 text-blue-500 hover:text-blue-700"
                            >
                                مسح البحث
                            </button>
                        )}
                    </motion.div>
                )}
            </motion.div>

            {/* Pagination */}
            <motion.div
                className="flex items-center justify-between px-4 py-3 mt-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.9 }}
            >
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 dark:text-gray-300">عرض</span>
                    <motion.select
                        value={rowsPerPage}
                        onChange={(e) => {
                            setRowsPerPage(Number(e.target.value));
                            setCurrentPage(1);
                        }}
                        className="border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        whileFocus={{ scale: 1.05 }}
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                    </motion.select>
                    <span className="text-sm text-gray-600 dark:text-gray-300">صف في كل صفحة</span>
                </div>

                <div className="flex items-center gap-1">
                    <motion.button
                        className="px-3 py-1 border rounded bg-gray-200 dark:bg-gray-600 dark:text-gray-200 disabled:opacity-50"
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        السابق
                    </motion.button>

                    {Array.from({length: totalPages}, (_, i) => i + 1).map((page) => (
                        <motion.button
                            key={page}
                            className={`px-3 py-1 rounded ${
                                currentPage === page
                                    ? "bg-[#64C8CC] text-white"
                                    : "bg-gray-200 dark:bg-gray-600 dark:text-gray-200"
                            }`}
                            onClick={() => setCurrentPage(page)}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            {page}
                        </motion.button>
                    ))}

                    <motion.button
                        className="px-3 py-1 border rounded bg-gray-200 dark:bg-gray-600 dark:text-gray-200 disabled:opacity-50"
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                    >
                        التالي
                    </motion.button>
                </div>
            </motion.div>

            {/* Modal لعرض التفاصيل */}
            {showReportModal && selectedReport && (
                <motion.div
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={closeReportModal}
                >
                    <motion.div
                        className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                تفاصيل التقرير
                            </h2>
                            <button
                                onClick={closeReportModal}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                                <FaTimesCircle className="h-6 w-6" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                            <div className="space-y-4">
                                {/* معلومات أساسية */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            عنوان التقرير
                                        </label>
                                        <p className="text-gray-900 dark:text-gray-100 font-medium">
                                            {selectedReport.title}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            المشرف
                                        </label>
                                        <p className="text-gray-600 dark:text-gray-400">
                                            {selectedReport.supervisor_name}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            الحالة
                                        </label>
                                        <span className={statusClasses[selectedReport.status_value]}>
                                            {selectedReport.status}
                                        </span>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            الأولوية
                                        </label>
                                        <span className={priorityClasses[selectedReport.priority_value]}>
                                            {selectedReport.priority}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        تاريخ الإرسال
                                    </label>
                                    <p className="text-gray-600 dark:text-gray-400">
                                        {selectedReport.submission_date}
                                    </p>
                                </div>

                                {/* التقرير الوصفي */}
                                {selectedReport.has_description && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            التقرير الوصفي
                                        </label>
                                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                                            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                                {selectedReport.description || 'لا يوجد وصف'}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* تعليقات المراجعة */}
                                {selectedReport.review_comments && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            تعليقات المراجعة
                                        </label>
                                        <div className="bg-yellow-50 dark:bg-yellow-900 rounded-lg p-4 border border-yellow-200 dark:border-yellow-700">
                                            <p className="text-yellow-700 dark:text-yellow-300 whitespace-pre-wrap">
                                                {selectedReport.review_comments}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* معلومات الملف */}
                                {selectedReport.has_file && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            الملف المرفق
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <FaFileAlt className="text-blue-500" />
                                            <span className="text-gray-600 dark:text-gray-400">
                                                ملف مرفق ({selectedReport.file_url ? 'متاح للتحميل' : 'غير متوفر'})
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-end gap-2 p-6 border-t border-gray-200 dark:border-gray-700">
                            {selectedReport.has_file && (
                                <motion.button
                                    onClick={() => {
                                        handleDownloadReport(selectedReport.id, selectedReport.title);
                                        closeReportModal();
                                    }}
                                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    disabled={downloadLoading === selectedReport.id}
                                >
                                    {downloadLoading === selectedReport.id ? (
                                        <>
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                                className="w-4 h-4 border-t-2 border-b-2 border-white rounded-full"
                                            />
                                            جاري التحميل...
                                        </>
                                    ) : (
                                        <>
                                            <FaDownload className="h-4 w-4" />
                                            تحميل الملف
                                        </>
                                    )}
                                </motion.button>
                            )}
                            <button
                                onClick={closeReportModal}
                                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                            >
                                إغلاق
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </motion.div>
    );
}
