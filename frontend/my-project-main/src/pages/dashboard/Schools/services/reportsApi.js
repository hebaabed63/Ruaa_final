import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const getAuthToken = () => {
    return localStorage.getItem('token');
};

const getHeaders = () => {
    return {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    };
};

export const reportService = {
    /**
     * جلب التقارير المستلمة مع إمكانية التصفية
     */
    async getReceivedReports(filters = {}) {
        try {
            const params = new URLSearchParams();

            if (filters.search) params.append('search', filters.search);
            if (filters.status) params.append('status', filters.status);
            if (filters.priority) params.append('priority', filters.priority);
            if (filters.per_page) params.append('per_page', filters.per_page);
            if (filters.page) params.append('page', filters.page);

            const response = await axios.get(`${API_URL}/school-manager/reports?${params}`, {
                headers: getHeaders()
            });

            return response.data;
        } catch (error) {
            console.error('❌ Error fetching reports:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * جلب تفاصيل تقرير معين
     */
    async getReportDetails(id) {
        try {
            const response = await axios.get(`${API_URL}/school-manager/reports/${id}`, {
                headers: getHeaders()
            });
            return response.data;
        } catch (error) {
            console.error('❌ Error fetching report details:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * تحميل ملف التقرير
     */
    async downloadReport(id) {
        try {
            const response = await axios.get(`${API_URL}/school-manager/reports/${id}/download`, {
                headers: getHeaders(),
                responseType: 'blob'
            });
            return response.data;
        } catch (error) {
            console.error('❌ Error downloading report:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * تحديث حالة التقرير
     */
    async updateReportStatus(id, statusData) {
        try {
            const response = await axios.post(
                `${API_URL}/school-manager/reports/${id}/status`,
                statusData,
                { headers: getHeaders() }
            );
            return response.data;
        } catch (error) {
            console.error('❌ Error updating report status:', error);
            throw error.response?.data || error.message;
        }
    },

    /**
     * جلب إحصائيات التقارير
     */
    async getReportsStats() {
        try {
            const response = await axios.get(`${API_URL}/school-manager/reports-stats`, {
                headers: getHeaders()
            });
            return response.data;
        } catch (error) {
            console.error('❌ Error fetching reports stats:', error);
            throw error.response?.data || error.message;
        }
    }
};
