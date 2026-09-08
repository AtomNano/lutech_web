const fs = require('fs');
let code = fs.readFileSync('src/services/storage.ts', 'utf8');

const target = `  getTechnicians(): Technician[] {
    return getFromStorage(STORAGE_KEYS.TECHNICIANS, initialTechnicians);
  },
  addTechnician(tech: Omit<Technician, 'id'>): Technician {`;

const replacement = `  getTechnicians(): Technician[] {
    return getFromStorage(STORAGE_KEYS.TECHNICIANS, initialTechnicians);
  },
  saveTechnicians(techs: Technician[]): void {
    saveToStorage(STORAGE_KEYS.TECHNICIANS, techs);
  },
  addTechnician(tech: Omit<Technician, 'id'>): Technician {`;

code = code.replace(target, replacement);
fs.writeFileSync('src/services/storage.ts', code);
