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

export const complaintsService = {
    async getAllComplaints() {
        try {
            const response = await axios.get(`${API_URL}/school-manager/complaints`, {
                headers: getHeaders()
            });

            if (response.data && response.data.success && Array.isArray(response.data.data)) {
                return response.data.data;
            } else if (Array.isArray(response.data)) {
                return response.data;
            } else {
                console.warn('⚠️ Unexpected API response structure:', response.data);
                return [];
            }
        } catch (error) {
            console.error('❌ Error fetching complaints:', error);
            return [];
        }
    },

    async getComplaintById(id) {
        try {
            const response = await axios.get(`${API_URL}/school-manager/complaints/${id}`, {
                headers: getHeaders()
            });
            return response.data;
        } catch (error) {
            console.error('❌ Error fetching complaint details:', error);
            throw error.response?.data || error.message;
        }
    },

    async updateComplaintStatus(id, status) {
        try {
            // تحويل الحالة من العربية إلى الإنجليزية كما في قاعدة البيانات
            const statusMap = {
                'جديدة': 'pending',
                'قيد المراجعة': 'in_review',
                'تم الرد': 'responded',
                'مرفوضة': 'rejected'
            };

            const englishStatus = statusMap[status] || status;

            const response = await axios.post(
                `${API_URL}/school-manager/complaints/${id}/status`,
                { status: englishStatus },
                { headers: getHeaders() }
            );
            return response.data;
        } catch (error) {
            console.error('❌ Error updating complaint status:', error);
            throw error.response?.data || error.message;
        }
    },

    async submitResponse(id, responseText) {
        try {
            const response = await axios.post(
                `${API_URL}/school-manager/complaints/${id}/response`,
                {
                    response: responseText
                    // الحالة يتم تحديثها تلقائياً إلى 'responded' في الكونترولر
                },
                { headers: getHeaders() }
            );
            return response.data;
        } catch (error) {
            console.error('❌ Error submitting response:', error);
            throw error.response?.data || error.message;
        }
    }
};
