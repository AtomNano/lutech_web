const fs = require('fs');
let code = fs.readFileSync('src/services/storage.ts', 'utf8');

const techsTarget = `  getTechnicians(): Technician[] {
    return getFromStorage(STORAGE_KEYS.TECHNICIANS, initialTechnicians);
  },`;
const techsReplacement = `  getTechnicians(): Technician[] {
    return getFromStorage(STORAGE_KEYS.TECHNICIANS, initialTechnicians);
  },
  saveTechnicians(techs: Technician[]): void {
    saveToStorage(STORAGE_KEYS.TECHNICIANS, techs);
  },`;
code = code.replace(techsTarget, techsReplacement);

const srvTarget = `  getServices(): ServicePackage[] {
    return getFromStorage(STORAGE_KEYS.SERVICES, initialServicePackages);
  },`;
const srvReplacement = `  getServices(): ServicePackage[] {
    return getFromStorage(STORAGE_KEYS.SERVICES, initialServicePackages);
  },
  saveServices(services: ServicePackage[]): void {
    saveToStorage(STORAGE_KEYS.SERVICES, services);
  },`;
code = code.replace(srvTarget, srvReplacement);

const faqsTarget = `  getFaqs(): FaqItem[] {
    return getFromStorage(STORAGE_KEYS.FAQS, initialFaqs);
  },`;
const faqsReplacement = `  getFaqs(): FaqItem[] {
    return getFromStorage(STORAGE_KEYS.FAQS, initialFaqs);
  },
  saveFaqs(faqs: FaqItem[]): void {
    saveToStorage(STORAGE_KEYS.FAQS, faqs);
  },`;
code = code.replace(faqsTarget, faqsReplacement);

fs.writeFileSync('src/services/storage.ts', code);
