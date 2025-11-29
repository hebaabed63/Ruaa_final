// src/pages/dashboard/Schools/hooks/useReports.js
import { useState, useEffect } from 'react';
import { reportService } from '../services/reportsApi';

/**
 * Custom hook for managing supervisor reports
 * خطاف مخصص لإدارة تقارير المشرفين
 */
export const useReports = () => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    draft: 0,
    submitted: 0,
    reviewed: 0,
    approved: 0,
    rejected: 0,
    with_files: 0,
    urgent_priority: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReports = async (filters = {}) => {
    try {
      setLoading(true);
      const response = await reportService.getReceivedReports(filters);

      if (response.success) {
        setReports(response.data);
      } else {
        setError(response.message || 'فشل في جلب البيانات');
      }
    } catch (err) {
      setError('حدث خطأ في جلب البيانات');
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await reportService.getReportsStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const updateReportStatus = async (reportId, statusData) => {
    try {
      const response = await reportService.updateReportStatus(reportId, statusData);
      if (response.success) {
        setReports(prevReports =>
          prevReports.map(report =>
            report.id === reportId
              ? { ...report, ...response.data }
              : report
          )
        );
        return response;
      }
      throw new Error(response.message);
    } catch (err) {
      console.error('Error updating report status:', err);
      throw err;
    }
  };

  const downloadReport = async (reportId) => {
    try {
      return await reportService.downloadReport(reportId);
    } catch (err) {
      console.error('Error downloading report:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchReports();
    fetchStats();
  }, []);

  return {
    reports,
    stats,
    loading,
    error,
    fetchReports,
    fetchStats,
    updateReportStatus,
    downloadReport,
    refetchReports: fetchReports
  };
};

/**
 * Custom hook for managing calendar data
 * خطاف مخصص لإدارة بيانات التقويم
 */
export const useCalendarData = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        // محاكاة جلب بيانات التقويم
        const mockEvents = [
          {
            id: 1,
            title: 'اجتماع مع المشرفين',
            date: new Date().toISOString().split('T')[0],
            type: 'meeting'
          },
          {
            id: 2,
            title: 'تسليم التقارير',
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            type: 'deadline'
          }
        ];
        setEvents(mockEvents);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch calendar events');
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const addAppointment = async (appointment) => {
    try {
      // محاكاة إضافة موعد
      const newEvent = {
        id: Date.now(),
        ...appointment,
        type: 'appointment'
      };
      setEvents(prev => [...prev, newEvent]);
      return { success: true, data: newEvent };
    } catch (err) {
      return { success: false, error: 'Failed to add appointment' };
    }
  };

  return {
    events,
    loading,
    error,
    addAppointment
  };
};

export default useReports;
