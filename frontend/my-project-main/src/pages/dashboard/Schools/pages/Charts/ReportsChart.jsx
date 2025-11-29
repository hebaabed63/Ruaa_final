import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js';
import { getReportsChart } from '../../services/apiService'; // عدلي المسار حسب مشروعك

ChartJS.register(ArcElement, Tooltip);

const ReportsChart = () => {
  const defaultData = { present: 49, absent: 51 };
  const [attendance, setAttendance] = useState(defaultData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const result = await getReportsChart();
        if (result.success) {
          setAttendance({
            present: result.data.present ?? defaultData.present,
            absent: result.data.absent ?? defaultData.absent,
          });
        } else {
          console.warn("❌ بيانات الحضور غير موجودة، استخدام القيم الافتراضية");
        }
      } catch (error) {
        console.error("❌ خطأ في جلب بيانات الحضور:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  const data = {
    labels: ['الحضور', 'الغياب'],
    datasets: [
      {
        data: [attendance.present, attendance.absent],
        backgroundColor: ['#69A450', '#EDEDED'],
        borderWidth: 0,
      },
    ],
  };

  const options = {
    cutout: '70%',
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    maintainAspectRatio: false,
    responsive: true,
    animation: { animateRotate: true, animateScale: true, duration: 2000, easing: 'easeOutQuart' }
  };

  return (
    <motion.div className="bg-[#F9F9F9] dark:bg-gray-800 p-4 rounded-lg shadow-md w-full h-full flex flex-col justify-between"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      {/* Header */}
      <motion.div className="flex justify-between items-center mb-4" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
        <motion.h3 className="text-right font-bold text-slate-950 dark:text-gray-100" whileHover={{ scale: 1.05 }}>الحضور</motion.h3>
      </motion.div>

      {/* Chart */}
      <motion.div className="relative flex-grow flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.5 }}>
        <div className="relative w-full h-full max-h-[250px]">
          <Doughnut data={data} options={options} />
          <motion.div className="absolute inset-0 flex items-center justify-center" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 1.0 }}>
            <motion.span className="text-2xl font-bold text-gray-700 dark:text-gray-100" whileHover={{ scale: 1.1 }}>
              {attendance.present}%
            </motion.span>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ReportsChart;
