const fs = require('fs');
let code = fs.readFileSync('src/services/storage.ts', 'utf8');

const target2 = `  getStaffUsers(): StaffUser[] {
    return getFromStorage<StaffUser[]>(STORAGE_KEYS.STAFF_USERS, initialStaffUsers);
  },
  addStaffUser(user: Omit<StaffUser, 'id'>): StaffUser {`;

const replacement2 = `  getStaffUsers(): StaffUser[] {
    return getFromStorage<StaffUser[]>(STORAGE_KEYS.STAFF_USERS, initialStaffUsers);
  },
  saveStaffUsers(users: StaffUser[]): void {
    saveToStorage(STORAGE_KEYS.STAFF_USERS, users);
  },
  addStaffUser(user: Omit<StaffUser, 'id'>): StaffUser {`;

code = code.replace(target2, replacement2);
fs.writeFileSync('src/services/storage.ts', code);
