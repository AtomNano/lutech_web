import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { CompanyInfo, PortfolioItem, ServicePackage, ServiceTicket, StaffUser, Technician } from '../types';
import { initialCompanyInfo, initialPortfolioItems, initialServicePackages, initialServiceTickets, initialStaffUsers, initialTechnicians, initialTrafficStats } from '../data/initialData';

export const FirebaseService = {
  // We will initialize collections with default data if empty (dummy tickets and portfolio are left empty)
  async initializeDefaults() {
    try {
      const companySnap = await getDoc(doc(db, 'config', 'companyInfo'));
      if (!companySnap.exists()) {
        await setDoc(doc(db, 'config', 'companyInfo'), initialCompanyInfo);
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
          await setDoc(doc(db, 'technicians', tech.id), tech);
        }
      }

      const serviceSnap = await getDocs(collection(db, 'services'));
      if (serviceSnap.empty) {
        for (const service of initialServicePackages) {
          await setDoc(doc(db, 'services', service.id), service);
        }
      }

      const staffSnap = await getDocs(collection(db, 'staff'));
      if (staffSnap.empty) {
        for (const staff of initialStaffUsers) {
          await setDoc(doc(db, 'staff', staff.id), staff);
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

  // Ticket Operations
  async createTicket(ticket: ServiceTicket) {
    await setDoc(doc(db, 'tickets', ticket.id), ticket);
  },

  async updateTicket(id: string, updates: Partial<ServiceTicket>) {
    await updateDoc(doc(db, 'tickets', id), updates);
  },

  async deleteTicket(id: string) {
    await deleteDoc(doc(db, 'tickets', id));
  },

  // Portfolio Operations
  async createPortfolio(item: PortfolioItem) {
    await setDoc(doc(db, 'portfolios', item.id), item);
  },

  async updatePortfolio(id: string, updates: Partial<PortfolioItem>) {
    await updateDoc(doc(db, 'portfolios', id), updates);
  },

  async deletePortfolio(id: string) {
    await deleteDoc(doc(db, 'portfolios', id));
  }
};

