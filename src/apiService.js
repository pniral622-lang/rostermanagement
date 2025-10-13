const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class APIService {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.accessToken = null;
        this.refreshToken = null;
    }

    // Token management
    setTokens(accessToken, refreshToken) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        
        // Store tokens in localStorage for persistence
        if (accessToken) localStorage.setItem('accessToken', accessToken);
        if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    }

    getTokens() {
        if (!this.accessToken) {
            this.accessToken = localStorage.getItem('accessToken');
            this.refreshToken = localStorage.getItem('refreshToken');
        }
        return { accessToken: this.accessToken, refreshToken: this.refreshToken };
    }

    clearTokens() {
        this.accessToken = null;
        this.refreshToken = null;
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
    }

    // Refresh access token
    async refreshAccessToken() {
        const { refreshToken } = this.getTokens();
        
        if (!refreshToken) {
            throw new Error('No refresh token available');
        }

        try {
            const response = await fetch(`${this.baseURL}/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refreshToken }),
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Token refresh failed');
            }

            this.setTokens(data.accessToken, data.refreshToken);
            return data.accessToken;
        } catch (error) {
            this.clearTokens();
            throw error;
        }
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const { accessToken } = this.getTokens();
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        };

        // Add authorization header if access token is available
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            let response = await fetch(url, config);
            
            // Handle non-JSON responses (like PDF downloads)
            if (options.responseType === 'blob') {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.blob();
            }

            const data = await response.json();
            
            // Handle 401 Unauthorized - try to refresh token and retry once
            if (response.status === 401 && !endpoint.includes('/auth/')) {
                try {
                    await this.refreshAccessToken();
                    
                    // Retry the request with new token
                    const { accessToken: newToken } = this.getTokens();
                    config.headers.Authorization = `Bearer ${newToken}`;
                    
                    response = await fetch(url, config);
                    
                    if (options.responseType === 'blob') {
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                        return response.blob();
                    }
                    
                    const retryData = await response.json();
                    if (!response.ok) {
                        throw new Error(retryData.error || `HTTP error! status: ${response.status}`);
                    }
                    return retryData;
                } catch (refreshError) {
                    // Token refresh failed, clear tokens and propagate error
                    this.clearTokens();
                    throw new Error('Session expired. Please log in again.');
                }
            }
            
            if (!response.ok) {
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error(`API request failed: ${endpoint}`, error);
            throw error;
        }
    }

    // Employee API methods
    async getEmployees() {
        return this.request('/employees');
    }

    async getEmployee(id) {
        return this.request(`/employees/${id}`);
    }

    async createEmployee(employee) {
        return this.request('/employees', {
            method: 'POST',
            body: employee,
        });
    }

    async updateEmployee(id, employee) {
        return this.request(`/employees/${id}`, {
            method: 'PUT',
            body: employee,
        });
    }

    async deleteEmployee(id) {
        return this.request(`/employees/${id}`, {
            method: 'DELETE',
        });
    }

    // Shift API methods
    async getShifts(filters = {}) {
        const queryParams = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, value);
            }
        });
        
        const queryString = queryParams.toString();
        const endpoint = queryString ? `/shifts?${queryString}` : '/shifts';
        return this.request(endpoint);
    }

    async getShift(id) {
        return this.request(`/shifts/${id}`);
    }

    async createShift(shift) {
        return this.request('/shifts', {
            method: 'POST',
            body: shift,
        });
    }

    async updateShift(id, shift) {
        return this.request(`/shifts/${id}`, {
            method: 'PUT',
            body: shift,
        });
    }

    async deleteShift(id) {
        return this.request(`/shifts/${id}`, {
            method: 'DELETE',
        });
    }

    async assignShift(id, employeeId) {
        return this.request(`/shifts/${id}/assign`, {
            method: 'POST',
            body: { employeeId },
        });
    }

    async releaseShift(id, options = {}) {
        const body = {};
        if (options.date) body.date = options.date;
        return this.request(`/shifts/${id}/release`, {
            method: 'POST',
            body,
        });
    }

    // Notification API methods
    async getNotifications(filters = {}) {
        const queryParams = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, value);
            }
        });
        
        const queryString = queryParams.toString();
        const endpoint = queryString ? `/notifications?${queryString}` : '/notifications';
        return this.request(endpoint);
    }

    async getNotification(id) {
        return this.request(`/notifications/${id}`);
    }

    async createNotification(notification) {
        return this.request('/notifications', {
            method: 'POST',
            body: notification,
        });
    }

    async updateNotification(id, notification) {
        return this.request(`/notifications/${id}`, {
            method: 'PUT',
            body: notification,
        });
    }

    async deleteNotification(id) {
        return this.request(`/notifications/${id}`, {
            method: 'DELETE',
        });
    }

    async markNotificationAsRead(id) {
        return this.request(`/notifications/${id}/read`, {
            method: 'PUT',
        });
    }

    async markMultipleNotificationsAsRead(notificationIds) {
        return this.request('/notifications/read-multiple', {
            method: 'POST',
            body: { notificationIds },
        });
    }

    // History auto-fill based on assigned shifts
    async autoFillHistory({ date, employeeId }) {
        return this.request('/history/auto-fill', {
            method: 'POST',
            body: { date, employeeId },
        });
    }

    // PDF API methods
    async generateRosterPDF(options = {}) {
        return this.request('/pdf/roster', {
            method: 'POST',
            body: { options },
            responseType: 'blob',
        });
    }

    async generateAnalyticalPDF(options = {}) {
        return this.request('/pdf/analytics', {
            method: 'POST',
            body: { options },
            responseType: 'blob',
        });
    }

    async previewRosterPDF(options = {}) {
        return this.request('/pdf/roster/preview', {
            method: 'POST',
            body: { options },
            responseType: 'blob',
        });
    }

    async generateCustomPDF(shifts, employees, options = {}) {
        return this.request('/pdf/custom', {
            method: 'POST',
            body: { shifts, employees, options },
            responseType: 'blob',
        });
    }

    async getPDFServiceStatus() {
        return this.request('/pdf/status');
    }

    async cleanupPDFFiles(maxAge) {
        return this.request('/pdf/cleanup', {
            method: 'POST',
            body: { maxAge },
        });
    }

    // History API methods
    async getHistory(filters = {}) {
        const queryParams = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, value);
            }
        });
        
        const queryString = queryParams.toString();
        const endpoint = queryString ? `/history?${queryString}` : '/history';
        return this.request(endpoint);
    }

    async getHistoryRecord(id) {
        return this.request(`/history/${id}`);
    }

    async createHistory(history) {
        return this.request('/history', {
            method: 'POST',
            body: history,
        });
    }

    async updateHistory(id, history) {
        return this.request(`/history/${id}`, {
            method: 'PUT',
            body: history,
        });
    }

    async deleteHistory(id) {
        return this.request(`/history/${id}`, {
            method: 'DELETE',
        });
    }

    async getHistorySummary(employeeId, filters = {}) {
        const queryParams = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                queryParams.append(key, value);
            }
        });
        
        const queryString = queryParams.toString();
        const endpoint = queryString
            ? `/history/employee/${employeeId}/summary?${queryString}`
            : `/history/employee/${employeeId}/summary`;
        return this.request(endpoint);
    }

    // Authentication API methods
    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: { email, password },
        });
        
        this.setTokens(data.accessToken, data.refreshToken);
        return data;
    }

    async logout() {
        try {
            await this.request('/auth/logout', {
                method: 'POST',
            });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.clearTokens();
        }
    }

    async refreshToken() {
        return this.refreshAccessToken();
    }

    async getCurrentUser() {
        return this.request('/auth/me');
    }

    async updateProfile(profileData) {
        return this.request('/auth/me', {
            method: 'PUT',
            body: profileData,
        });
    }

    async changePassword(currentPassword, newPassword) {
        return this.request('/auth/change-password', {
            method: 'PUT',
            body: { currentPassword, newPassword },
        });
    }

    async verifyToken() {
        return this.request('/auth/verify-token', {
            method: 'POST',
        });
    }

    // Health check
    async getHealthStatus() {
        return this.request('/health');
    }

    // Utility method to download blob as file
    downloadBlob(blob, filename) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    }
}

// Create singleton instance
const apiService = new APIService();

export default apiService;
