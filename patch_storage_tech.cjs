const fs = require('fs');
let code = fs.readFileSync('src/services/storage.ts', 'utf8');

const targetTech = `  getTechnicians(): Technician[] {
    const techs = getFromStorage<Technician[]>(STORAGE_KEYS.TECHNICIANS, initialTechnicians);
    return techs.map(t => ({
      ...t,
      specialization: t.specialization || t.specialty || ['Hardware & Troubleshooting'],
      activeTasksCount: t.activeTasksCount !== undefined ? t.activeTasksCount : (t.activeTicketsCount || 0),
      completedTasksCount: t.completedTasksCount || 15
    }));
  },
  addTechnician(tech: Omit<Technician, 'id'>): Technician {`;

const replacementTech = `  getTechnicians(): Technician[] {
    const techs = getFromStorage<Technician[]>(STORAGE_KEYS.TECHNICIANS, initialTechnicians);
    return techs.map(t => ({
      ...t,
      specialization: t.specialization || t.specialty || ['Hardware & Troubleshooting'],
      activeTasksCount: t.activeTasksCount !== undefined ? t.activeTasksCount : (t.activeTicketsCount || 0),
      completedTasksCount: t.completedTasksCount || 15
    }));
  },
  saveTechnicians(techs: Technician[]): void {
    saveToStorage(STORAGE_KEYS.TECHNICIANS, techs);
  },
  addTechnician(tech: Omit<Technician, 'id'>): Technician {`;

code = code.replace(targetTech, replacementTech);

const targetStaff = `  getStaffUsers(): StaffUser[] {
    return getFromStorage<StaffUser[]>(STORAGE_KEYS.STAFF_USERS, initialStaffUsers);
  },
  addStaffUser(user: Omit<StaffUser, 'id'>): StaffUser {`;

const replacementStaff = `  getStaffUsers(): StaffUser[] {
    return getFromStorage<StaffUser[]>(STORAGE_KEYS.STAFF_USERS, initialStaffUsers);
  },
  saveStaffUsers(users: StaffUser[]): void {
    saveToStorage(STORAGE_KEYS.STAFF_USERS, users);
  },
  addStaffUser(user: Omit<StaffUser, 'id'>): StaffUser {`;

code = code.replace(targetStaff, replacementStaff);

fs.writeFileSync('src/services/storage.ts', code);
