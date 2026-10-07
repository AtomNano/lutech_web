import { 
  CompanyInfo, 
  DirectTransaction,
  FaqItem, 
  PortfolioItem, 
  ServicePackage, 
  ServiceTicket, 
  StaffUser, 
  Technician 
} from '../types';

const API_BASE = '/api';

function getAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extra
  };
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('lutek_auth_jwt_v1') : null;
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage read errors
  }
  return headers;
}

export const ApiService = {
  // Staff Auth
  async authenticateStaff(
    identifier: string, 
    passwordInput: string,
    recaptchaOrLocalStaff?: string | StaffUser[]
  ): Promise<{ success: boolean; user?: StaffUser; error?: string; remainingAttempts?: number }> {
    try {
      const recaptchaToken = typeof recaptchaOrLocalStaff === 'string' ? recaptchaOrLocalStaff : undefined;
      const res = await fetch(`${API_BASE}/auth/staff-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password: passwordInput, recaptchaToken })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Autentikasi gagal.' };
      }
      if (data.token) {
        try {
          localStorage.setItem('lutek_auth_jwt_v1', data.token);
        } catch {
          // Ignore storage write errors
        }
      }
      return { success: true, user: data.user };
    } catch (e: any) {
      console.error('API login error:', e);
      return { success: false, error: 'Gagal terhubung ke database backend server.' };
    }
  },

  async authenticateWithGoogle(credential: string): Promise<{ success: boolean; user?: StaffUser; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/auth/google-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Autentikasi akun Google gagal.' };
      }
      if (data.token) {
        try {
          localStorage.setItem('lutek_auth_jwt_v1', data.token);
        } catch {
          // Ignore
        }
      }
      return { success: true, user: data.user };
    } catch (e: any) {
      console.error('API google login error:', e);
      return { success: false, error: 'Gagal terhubung ke database backend server saat Google login.' };
    }
  },

  async logoutStaff(): Promise<void> {
    try {
      localStorage.removeItem('lutek_auth_jwt_v1');
    } catch {
      // Ignore
    }
  },

  async changePassword(identifier: string, currentPassword: string, newPassword: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/auth/change-password`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ identifier, currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Gagal mengubah kata sandi.' };
      }
      return { success: true, message: data.message };
    } catch (e: any) {
      console.error('API changePassword error:', e);
      return { success: false, error: 'Gagal terhubung ke server database backend.' };
    }
  },

  async initializeDefaults(): Promise<void> {
    // Seeded directly in MySQL on the server
  },

  // Company Info
  async getCompanyInfo(): Promise<CompanyInfo | null> {
    try {
      const res = await fetch(`${API_BASE}/company-info`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API getCompanyInfo warning:', e);
    }
    return null;
  },

  async saveCompanyInfo(info: CompanyInfo): Promise<void> {
    try {
      await fetch(`${API_BASE}/company-info`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(info)
      });
    } catch (e) {
      console.error('Failed to save company info to MySQL:', e);
    }
  },

  async updateCompanyInfo(updates: Partial<CompanyInfo>): Promise<void> {
    const current = await this.getCompanyInfo();
    const merged = { ...(current || {}), ...updates };
    await this.saveCompanyInfo(merged as CompanyInfo);
  },

  subscribeToCompanyInfo(callback: (info: CompanyInfo) => void): () => void {
    let active = true;
    const load = async () => {
      const data = await this.getCompanyInfo();
      if (data && active) callback(data);
    };
    load();
    const timer = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  },

  // Tickets
  async getTickets(includeDeleted = false): Promise<ServiceTicket[]> {
    try {
      const res = await fetch(`${API_BASE}/tickets${includeDeleted ? '?includeDeleted=true' : ''}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API getTickets warning:', e);
    }
    return [];
  },

  async getTicketById(id: string): Promise<ServiceTicket | null> {
    try {
      const cleanId = id.trim();
      if (!cleanId) return null;
      const res = await fetch(`${API_BASE}/tickets/${encodeURIComponent(cleanId)}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API getTicketById warning:', e);
    }
    return null;
  },

  async searchTickets(query: string): Promise<ServiceTicket[]> {
    try {
      const cleanQ = query.trim();
      if (!cleanQ) return [];
      const res = await fetch(`${API_BASE}/tickets/search?q=${encodeURIComponent(cleanQ)}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API searchTickets warning:', e);
    }
    return [];
  },

  async createTicket(ticket: ServiceTicket): Promise<void> {
    try {
      await fetch(`${API_BASE}/tickets`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(ticket)
      });
    } catch (e) {
      console.error('Failed to create ticket in MySQL:', e);
    }
  },

  async updateTicket(id: string, updates: Partial<ServiceTicket>): Promise<{ success: boolean; error?: string; ticket?: ServiceTicket }> {
    try {
      const res = await fetch(`${API_BASE}/tickets/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        console.error('Failed to update ticket in MySQL:', data.error || res.statusText);
        return { success: false, error: data.error || `HTTP ${res.status}: Gagal memperbarui data di server.` };
      }
      return { success: true, ticket: data.ticket };
    } catch (e: any) {
      console.error('Failed to update ticket in MySQL:', e);
      return { success: false, error: e.message || 'Koneksi ke server database backend gagal.' };
    }
  },

  async deleteTicket(id: string, permanent = false): Promise<void> {
    try {
      await fetch(`${API_BASE}/tickets/${encodeURIComponent(id)}${permanent ? '?permanent=true' : ''}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
    } catch (e) {
      console.error('Failed to delete ticket from MySQL:', e);
    }
  },

  subscribeToTickets(callback: (tickets: ServiceTicket[]) => void): () => void {
    let active = true;
    const load = async () => {
      const list = await this.getTickets();
      if (list && active) callback(list);
    };
    load();
    const timer = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  },

  // Technicians
  async getTechnicians(): Promise<Technician[]> {
    try {
      const res = await fetch(`${API_BASE}/technicians`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API getTechnicians warning:', e);
    }
    return [];
  },

  async saveTechnician(tech: Technician): Promise<void> {
    try {
      await fetch(`${API_BASE}/technicians`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(tech)
      });
    } catch (e) {
      console.error('Failed to save technician to MySQL:', e);
    }
  },

  async deleteTechnician(id: string): Promise<void> {
    try {
      await fetch(`${API_BASE}/technicians/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
    } catch (e) {
      console.error('Failed to delete technician from MySQL:', e);
    }
  },

  subscribeToTechnicians(callback: (techs: Technician[]) => void): () => void {
    let active = true;
    const load = async () => {
      const list = await this.getTechnicians();
      if (list && list.length > 0 && active) callback(list);
    };
    load();
    const timer = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  },

  // Services
  async getServices(): Promise<ServicePackage[]> {
    try {
      const res = await fetch(`${API_BASE}/services`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API getServices warning:', e);
    }
    return [];
  },

  async saveService(service: ServicePackage): Promise<void> {
    try {
      await fetch(`${API_BASE}/services`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(service)
      });
    } catch (e) {
      console.error('Failed to save service to MySQL:', e);
    }
  },

  async deleteService(id: string): Promise<void> {
    try {
      await fetch(`${API_BASE}/services/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
    } catch (e) {
      console.error('Failed to delete service from MySQL:', e);
    }
  },

  subscribeToServices(callback: (services: ServicePackage[]) => void): () => void {
    let active = true;
    const load = async () => {
      const list = await this.getServices();
      if (list && list.length > 0 && active) callback(list);
    };
    load();
    const timer = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  },

  // Portfolios
  async fetchPortfolios(): Promise<PortfolioItem[]> {
    try {
      const res = await fetch(`${API_BASE}/portfolios`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API fetchPortfolios warning:', e);
    }
    return [];
  },

  async createPortfolio(item: PortfolioItem): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/portfolios`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(item)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${res.status}: Gagal menyimpan portofolio ke server`);
      }
    } catch (e) {
      console.error('Failed to create portfolio in MySQL:', e);
      throw e;
    }
  },

  async updatePortfolio(id: string, updates: Partial<PortfolioItem>): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/portfolios`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ ...updates, id })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${res.status}: Gagal memperbarui portofolio di server`);
      }
    } catch (e) {
      console.error('Failed to update portfolio in MySQL:', e);
      throw e;
    }
  },

  async deletePortfolio(id: string): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/portfolios/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${res.status}: Gagal menghapus portofolio dari server`);
      }
    } catch (e) {
      console.error('Failed to delete portfolio from MySQL:', e);
      throw e;
    }
  },

  subscribeToPortfolios(callback: (portfolios: PortfolioItem[]) => void): () => void {
    let active = true;
    const load = async () => {
      const list = await this.fetchPortfolios();
      if (list && active) callback(list);
    };
    load();
    const timer = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  },

  // FAQs
  async getFaqs(): Promise<FaqItem[]> {
    try {
      const res = await fetch(`${API_BASE}/faqs`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API getFaqs warning:', e);
    }
    return [];
  },

  async saveFaq(faq: FaqItem): Promise<void> {
    try {
      await fetch(`${API_BASE}/faqs`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(faq)
      });
    } catch (e) {
      console.error('Failed to save faq to MySQL:', e);
    }
  },

  async deleteFaq(id: string): Promise<void> {
    try {
      await fetch(`${API_BASE}/faqs/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
    } catch (e) {
      console.error('Failed to delete faq from MySQL:', e);
    }
  },

  subscribeToFaqs(callback: (faqs: FaqItem[]) => void): () => void {
    let active = true;
    const load = async () => {
      const list = await this.getFaqs();
      if (list && list.length > 0 && active) callback(list);
    };
    load();
    const timer = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  },

  // Staff
  async getStaff(): Promise<StaffUser[]> {
    try {
      const res = await fetch(`${API_BASE}/staff`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API getStaff warning:', e);
    }
    return [];
  },

  async saveStaff(staff: StaffUser): Promise<void> {
    try {
      await fetch(`${API_BASE}/staff`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(staff)
      });
    } catch (e) {
      console.error('Failed to save staff to MySQL:', e);
    }
  },

  async deleteStaff(id: string): Promise<void> {
    try {
      await fetch(`${API_BASE}/staff/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
    } catch (e) {
      console.error('Failed to delete staff from MySQL:', e);
    }
  },

  subscribeToStaff(callback: (staff: StaffUser[]) => void): () => void {
    let active = true;
    const load = async () => {
      const list = await this.getStaff();
      if (list && list.length > 0 && active) callback(list);
    };
    load();
    const timer = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  },

  // Direct Non-Ticket Transactions (Kas Masuk / Pembayaran Cepat)
  async getDirectTransactions(): Promise<DirectTransaction[]> {
    try {
      const res = await fetch(`${API_BASE}/direct-transactions`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API getDirectTransactions warning:', e);
    }
    return [];
  },

  async saveDirectTransaction(tx: DirectTransaction): Promise<{ success: boolean; transaction?: DirectTransaction }> {
    try {
      const res = await fetch(`${API_BASE}/direct-transactions`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(tx)
      });
      if (res.ok) {
        const data = await res.json();
        return { success: true, transaction: data.transaction || tx };
      }
    } catch (e) {
      console.error('Failed to save direct transaction to MySQL:', e);
    }
    return { success: false };
  },

  async deleteDirectTransaction(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/direct-transactions/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      return res.ok;
    } catch (e) {
      console.error('Failed to delete direct transaction from MySQL:', e);
      return false;
    }
  }
};
