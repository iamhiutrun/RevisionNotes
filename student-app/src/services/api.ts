import axios from 'axios';
import { RevisionContent, QuestionSet } from '../types';
import { API_CONFIG, API_ENDPOINTS, API_HEADERS } from '../constants/apiConstants';

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': API_HEADERS.CONTENT_TYPE,
    'Accept': API_HEADERS.ACCEPT,
  },
});

// Revision Content API
export const revisionContentAPI = {
  getAll: async (params?: { subject?: string; topic?: string; difficulty?: string; page?: number; limit?: number }) => {
    const response = await api.get<{ success: boolean; data: RevisionContent[]; total: number }>(API_ENDPOINTS.REVISION_CONTENT, { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<{ success: boolean; data: RevisionContent }>(API_ENDPOINTS.REVISION_CONTENT_BY_ID(id));
    return response.data;
  },
};

// Question Sets API
export const questionSetsAPI = {
  getAll: async (params?: { page?: number; limit?: number }) => {
    const response = await api.get<{ success: boolean; data: QuestionSet[]; total: number }>(API_ENDPOINTS.QUESTION_SETS, { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<{ success: boolean; data: QuestionSet }>(API_ENDPOINTS.QUESTION_SET_BY_ID(id));
    return response.data;
  },
};

// Courses API
export const coursesAPI = {
  getAll: async () => {
    const response = await api.get<{ success: boolean; data: any[] }>(API_ENDPOINTS.COURSES);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<{ success: boolean; data: any }>(API_ENDPOINTS.COURSE_BY_ID(id));
    return response.data;
  },
};

export default api;
