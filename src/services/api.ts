const API_BASE_URL = 'http://localhost:3001/api';

const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

const authHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getAuthToken()}`,
});

// Course API
export const courseAPI = {
  async getAll(filters?: { examBoard?: string; level?: string; status?: string; search?: string }) {
    const params = new URLSearchParams();
    if (filters?.examBoard && filters.examBoard !== 'all') params.append('examBoard', filters.examBoard);
    if (filters?.level && filters.level !== 'all') params.append('level', filters.level);
    if (filters?.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);
    
    const response = await fetch(`${API_BASE_URL}/courses?${params}`, {
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch courses');
    return response.json();
  },

  async getById(id: string) {
    const response = await fetch(`${API_BASE_URL}/courses/${id}`, {
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch course');
    return response.json();
  },

  async create(data: any) {
    const response = await fetch(`${API_BASE_URL}/courses`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create course');
    }
    return response.json();
  },

  async update(id: string, data: any) {
    const response = await fetch(`${API_BASE_URL}/courses/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update course');
    return response.json();
  },

  async delete(id: string) {
    const response = await fetch(`${API_BASE_URL}/courses/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error('Failed to delete course');
    return response.json();
  },
};

// Unit API
export const unitAPI = {
  async getById(courseId: string, unitId: string) {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/units/${unitId}`, {
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch unit');
    return response.json();
  },

  async create(courseId: string, data: any) {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/units`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create unit');
    return response.json();
  },

  async update(courseId: string, unitId: string, data: any) {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/units/${unitId}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update unit');
    return response.json();
  },

  async delete(courseId: string, unitId: string) {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/units/${unitId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error('Failed to delete unit');
    return response.json();
  },
};

// Section API
export const sectionAPI = {
  async get(courseId: string, unitId: string, sectionId: string) {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/units/${unitId}/sections/${sectionId}`, {
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch section');
    return response.json();
  },

  async create(courseId: string, unitId: string, data: any) {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/units/${unitId}/sections`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create section');
    return response.json();
  },

  async update(courseId: string, unitId: string, sectionId: string, data: any) {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/units/${unitId}/sections/${sectionId}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update section');
    return response.json();
  },

  async delete(courseId: string, unitId: string, sectionId: string) {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/units/${unitId}/sections/${sectionId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error('Failed to delete section');
    return response.json();
  },
};
