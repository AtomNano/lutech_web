import { ProjectInquiry } from '../types';
import { StorageService } from './storage';

const API_BASE = '/api/inquiries';

function getAuthHeaders(): HeadersInit {
  const token = StorageService.getAuthToken?.() || localStorage.getItem('lutech_auth_token') || sessionStorage.getItem('lutech_auth_token') || '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const InquiryService = {
  async submitInquiry(payload: Omit<ProjectInquiry, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<ProjectInquiry> {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Gagal menyimpan pesanan proyek.');
    }
    return data.inquiry as ProjectInquiry;
  },

  async fetchInquiries(): Promise<ProjectInquiry[]> {
    const res = await fetch(API_BASE, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      throw new Error('Gagal memuat daftar order proyek.');
    }
    return (await res.json()) as ProjectInquiry[];
  },

  async updateInquiry(id: string, updates: Partial<ProjectInquiry>): Promise<ProjectInquiry> {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Gagal memperbarui status proyek.');
    }
    return data.inquiry as ProjectInquiry;
  },

  async deleteInquiry(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      throw new Error('Gagal menghapus order proyek.');
    }
  },
};
