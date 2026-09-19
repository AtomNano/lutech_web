import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, auth } from '../lib/firebase';
import { FaqItem } from '../types';
import { CompanyInfo, PortfolioItem, ServicePackage, ServiceTicket, StaffUser, Technician } from '../types';
import { initialCompanyInfo, initialPortfolioItems, initialServicePackages, initialServiceTickets, initialStaffUsers, initialTechnicians, initialTrafficStats } from '../data/initialData';

/**
 * Deep sanitization helper that strips out all undefined values recursively,
 * ensuring Firestore never encounters unsupported undefined field values.
 */
function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return data;
  }
  if (Array.isArray(data)) {
    return data
      .filter((item) => item !== undefined)
      .map((item) => (typeof item === 'object' && item !== null ? sanitizeForFirestore(item) : item)) as unknown as T;
  }
  if (typeof data === 'object') {
    const clean: Record<string, any> = {};
    for (const [key, val] of Object.entries(data as Record<string, any>)) {
      if (val !== undefined) {
        if (typeof val === 'object' && val !== null) {
          clean[key] = sanitizeForFirestore(val);
        } else {
          clean[key] = val;
        }
      }
    }
    return clean as T;
  }
  return data;
}

export const FirebaseService = {
  // We will initialize collections with default data if empty (dummy tickets and portfolio are left empty)
  async initializeDefaults() {
    try {
      const companySnap = await getDoc(doc(db, 'config', 'companyInfo'));
      if (!companySnap.exists()) {
        await setDoc(doc(db, 'config', 'companyInfo'), sanitizeForFirestore(initialCompanyInfo));
      }

      // Purge old dummy tickets if they exist so user starts completely clean
      const dummyTicketIds = ['LTK-202608-8821', 'LTK-202608-8794', 'LTK-202608-8750', 'LTK-202608-8902'];
      for (const id of dummyTicketIds) {
        try {
          const snap = await getDoc(doc(db, 'tickets', id));
          if (snap.exists()) {
            await deleteDoc(doc(db, 'tickets', id));
          }
        } catch (_) {}
      }

      // Purge old dummy portfolios if they exist
      const dummyPortIds = ['port-1', 'port-2', 'port-3', 'port-4', 'port-5', 'port-6'];
      for (const id of dummyPortIds) {
        try {
          const snap = await getDoc(doc(db, 'portfolios', id));
          if (snap.exists()) {
            await deleteDoc(doc(db, 'portfolios', id));
          }
        } catch (_) {}
      }

      const techSnap = await getDocs(collection(db, 'technicians'));
      if (techSnap.empty) {
        for (const tech of initialTechnicians) {
          await setDoc(doc(db, 'technicians', tech.id), sanitizeForFirestore(tech));
        }
      }

      const serviceSnap = await getDocs(collection(db, 'services'));
      if (serviceSnap.empty) {
        for (const service of initialServicePackages) {
          await setDoc(doc(db, 'services', service.id), sanitizeForFirestore(service));
        }
      }

      const staffSnap = await getDocs(collection(db, 'staff'));
      if (staffSnap.empty) {
        for (const staff of initialStaffUsers) {
          await setDoc(doc(db, 'staff', staff.id), sanitizeForFirestore(staff));
        }
      }
    } catch (e) {
      console.warn('Firebase initializeDefaults warning:', e);
    }
  },

  // Listeners
  subscribeToTickets(callback: (tickets: ServiceTicket[]) => void) {
    const q = query(collection(db, 'tickets'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const tickets = snapshot.docs.map(d => d.data() as ServiceTicket);
      callback(tickets);
    }, (err) => {
      console.warn('Firestore tickets subscription warning:', err);
    });
  },

  subscribeToPortfolios(callback: (portfolios: PortfolioItem[]) => void) {
    const q = query(collection(db, 'portfolios'), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const ports = snapshot.docs.map(d => d.data() as PortfolioItem);
      callback(ports);
    }, (err) => {
      console.warn('Firestore portfolios subscription warning:', err);
    });
  },

  subscribeToCompanyInfo(callback: (info: CompanyInfo) => void) {
    return onSnapshot(doc(db, 'config', 'companyInfo'), (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as CompanyInfo);
      }
    }, (err) => {
      console.warn('Firestore company subscription warning:', err);
    });
  },

  // Services
  subscribeToServices(callback: (services: ServicePackage[]) => void) {
    return onSnapshot(collection(db, 'services'), (snapshot) => {
      const items = snapshot.docs.map(d => d.data() as ServicePackage);
      callback(items);
    });
  },
  async saveService(service: ServicePackage) {
    await setDoc(doc(db, 'services', service.id), sanitizeForFirestore(service));
  },
  async deleteService(id: string) {
    await deleteDoc(doc(db, 'services', id));
  },

  // Technicians
  subscribeToTechnicians(callback: (techs: Technician[]) => void) {
    return onSnapshot(collection(db, 'technicians'), (snapshot) => {
      const items = snapshot.docs.map(d => d.data() as Technician);
      callback(items);
    });
  },
  async saveTechnician(tech: Technician) {
    await setDoc(doc(db, 'technicians', tech.id), sanitizeForFirestore(tech));
  },
  async deleteTechnician(id: string) {
    await deleteDoc(doc(db, 'technicians', id));
  },

  // Staff
  subscribeToStaff(callback: (staff: StaffUser[]) => void) {
    return onSnapshot(collection(db, 'staff'), (snapshot) => {
      const items = snapshot.docs.map(d => d.data() as StaffUser);
      callback(items);
    });
  },
  async saveStaff(staff: StaffUser) {
    await setDoc(doc(db, 'staff', staff.id), sanitizeForFirestore(staff));
  },
  async deleteStaff(id: string) {
    await deleteDoc(doc(db, 'staff', id));
  },

  // FAQs
  subscribeToFaqs(callback: (faqs: FaqItem[]) => void) {
    return onSnapshot(collection(db, 'faqs'), (snapshot) => {
      const items = snapshot.docs.map(d => d.data() as FaqItem);
      callback(items);
    });
  },
  async saveFaq(faq: FaqItem) {
    await setDoc(doc(db, 'faqs', faq.id), sanitizeForFirestore(faq));
  },
  async deleteFaq(id: string) {
    await deleteDoc(doc(db, 'faqs', id));
  },

  // Firebase Auth Migration Login
  async authenticateStaff(identifier: string, passwordInput: string, localStaffList: StaffUser[]): Promise<{success: boolean, user?: StaffUser, error?: string}> {
    const cleanId = identifier.trim().toLowerCase();
    const effectiveStaffList = Array.isArray(localStaffList) && localStaffList.length > 0 
      ? [...localStaffList, ...initialStaffUsers]
      : initialStaffUsers;
    const staffUser = effectiveStaffList.find(u => u.username.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId);
    
    if (!staffUser) {
      return { success: false, error: 'Akun staf tidak ditemukan dalam sistem.' };
    }

    // DEV MODE: bypass Firebase Auth, use local password directly
    const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';
    if (isDev) {
      if (staffUser.password === passwordInput) {
        return { success: true, user: staffUser };
      }
      return { success: false, error: 'Kata sandi salah.' };
    }

    try {
      // Attempt Firebase Auth sign in
      await signInWithEmailAndPassword(auth, staffUser.email, passwordInput);
      return { success: true, user: staffUser };
    } catch (err: any) {
      const code = err.code || '';
      const isNotFound = code === 'auth/user-not-found' || code === 'auth/invalid-credential' || code === 'auth/invalid-login-credentials';
      const isNetworkOrConfig = code === 'auth/network-request-failed' || code === 'auth/internal-error' || code === 'auth/too-many-requests' || !code;
      
      // Fallback: match local password (covers fresh setup, network issues, or unconfigured auth)
      if ((isNotFound || isNetworkOrConfig) && staffUser.password === passwordInput) {
        try {
          // Migrate to Firebase Auth if it's a "not found" case
          if (isNotFound) {
            await createUserWithEmailAndPassword(auth, staffUser.email, passwordInput);
          }
          return { success: true, user: staffUser };
        } catch {
          // Even if migration fails, allow login via local password
          return { success: true, user: staffUser };
        }
      }

      // Wrong password in Firebase Auth
      if (code === 'auth/wrong-password' || isNotFound) {
        return { success: false, error: 'Kata sandi salah.' };
      }

      return { success: false, error: 'Kredensial salah atau tidak valid.' };
    }
  },
  
  async logoutStaff() {
    await signOut(auth);
  },

  // Company Info Operations
  async saveCompanyInfo(info: CompanyInfo) {
    try {
      const clean = sanitizeForFirestore(info);
      await setDoc(doc(db, 'config', 'companyInfo'), clean, { merge: true });
    } catch (e) {
      console.error('Failed to save company info to Firestore:', e);
      throw e;
    }
  },

  async updateCompanyInfo(updates: Partial<CompanyInfo>) {
    try {
      const clean = sanitizeForFirestore(updates);
      await setDoc(doc(db, 'config', 'companyInfo'), clean, { merge: true });
    } catch (e) {
      console.error('Failed to update company info in Firestore:', e);
      throw e;
    }
  },

  // Ticket Operations
  async createTicket(ticket: ServiceTicket) {
    const clean = sanitizeForFirestore(ticket);
    await setDoc(doc(db, 'tickets', ticket.id), clean);
  },

  async updateTicket(id: string, updates: Partial<ServiceTicket>) {
    const clean = sanitizeForFirestore(updates);
    await setDoc(doc(db, 'tickets', id), clean, { merge: true });
  },

  async deleteTicket(id: string) {
    await deleteDoc(doc(db, 'tickets', id));
  },

  // Portfolio Operations
  async fetchPortfolios(): Promise<PortfolioItem[]> {
    try {
      const q = query(collection(db, 'portfolios'), orderBy('date', 'desc'));
      const snapshot = await getDocs(q);
      const items = snapshot.docs.map(d => d.data() as PortfolioItem);
      return items;
    } catch (err) {
      console.warn('Failed to fetch portfolios from Firestore:', err);
      return [];
    }
  },

  async createPortfolio(item: PortfolioItem) {
    const clean = sanitizeForFirestore(item);
    await setDoc(doc(db, 'portfolios', item.id), clean);
  },

  async updatePortfolio(id: string, updates: Partial<PortfolioItem>) {
    const clean = sanitizeForFirestore(updates);
    await setDoc(doc(db, 'portfolios', id), clean, { merge: true });
  },

  async deletePortfolio(id: string) {
    await deleteDoc(doc(db, 'portfolios', id));
  }
};

