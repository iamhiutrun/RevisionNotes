import axios from 'axios';
import { RevisionContent, QuestionSet } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Revision Content API
export const revisionContentAPI = {
  getAll: async (params?: { subject?: string; topic?: string; difficulty?: string; page?: number; limit?: number }) => {
    const response = await api.get<{ success: boolean; data: RevisionContent[]; total: number }>('/revision-content', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<{ success: boolean; data: RevisionContent }>(`/revision-content/${id}`);
    return response.data;
  },
};

// Question Sets API
export const questionSetsAPI = {
  getAll: async (params?: { page?: number; limit?: number }) => {
    const response = await api.get<{ success: boolean; data: QuestionSet[]; total: number }>('/question-sets', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<{ success: boolean; data: QuestionSet }>(`/question-sets/${id}`);
    return response.data;
  },
};

export default api;
