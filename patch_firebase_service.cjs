const fs = require('fs');
let code = fs.readFileSync('src/services/firebaseService.ts', 'utf8');

// Add more subscriptions and Auth logic
const importTarget = "import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy } from 'firebase/firestore';\nimport { db } from '../lib/firebase';";
const importReplacement = `import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, auth } from '../lib/firebase';
import { FaqItem } from '../types';`;
code = code.replace(importTarget, importReplacement);

// Add missing subscriptions and operations
const operationsTarget = `  // Company Info Operations`;
const operationsReplacement = `  // Services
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
    const staffUser = localStaffList.find(u => u.username.toLowerCase() === cleanId || u.email.toLowerCase() === cleanId);
    
    if (!staffUser) {
      return { success: false, error: 'Akun staf tidak ditemukan dalam sistem.' };
    }

    try {
      // Attempt Firebase Auth sign in
      await signInWithEmailAndPassword(auth, staffUser.email, passwordInput);
      return { success: true, user: staffUser };
    } catch (err: any) {
      // If user not found in Firebase Auth, but matches our DB record password, migrate them!
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential' || err.code === 'auth/invalid-login-credentials') {
        if (staffUser.password === passwordInput) {
          try {
            await createUserWithEmailAndPassword(auth, staffUser.email, passwordInput);
            return { success: true, user: staffUser };
          } catch (createErr: any) {
            return { success: false, error: 'Gagal memigrasi akun ke sistem keamanan baru: ' + createErr.message };
          }
        }
      }
      return { success: false, error: 'Kredensial salah atau tidak valid.' };
    }
  },
  
  async logoutStaff() {
    await signOut(auth);
  },

  // Company Info Operations`;
code = code.replace(operationsTarget, operationsReplacement);

fs.writeFileSync('src/services/firebaseService.ts', code);
