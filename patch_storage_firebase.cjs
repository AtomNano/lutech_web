const fs = require('fs');
let code = fs.readFileSync('src/services/storage.ts', 'utf8');

const importTarget = "import {";
const importReplacement = "import { FirebaseService } from './firebaseService';\nimport {";
code = code.replace(importTarget, importReplacement);

// Mirror Tickets
code = code.replace("saveTickets(tickets: ServiceTicket[]): void {\n    saveToStorage(STORAGE_KEYS.TICKETS, tickets);\n  },", 
`saveTickets(tickets: ServiceTicket[]): void {
    saveToStorage(STORAGE_KEYS.TICKETS, tickets);
  },`);
  
code = code.replace(
  "const updated = [...tickets, newTicket];\n    this.saveTickets(updated);",
  "const updated = [...tickets, newTicket];\n    this.saveTickets(updated);\n    FirebaseService.createTicket(newTicket).catch(e => console.error(e));"
);

code = code.replace(
  "tickets[idx] = updated;\n    this.saveTickets(tickets);",
  "tickets[idx] = updated;\n    this.saveTickets(tickets);\n    FirebaseService.updateTicket(id, updates).catch(e => console.error(e));"
);

code = code.replace(
  "this.saveTickets(filtered);\n    return true;",
  "this.saveTickets(filtered);\n    FirebaseService.deleteTicket(id).catch(e => console.error(e));\n    return true;"
);

// Mirror Portfolios
code = code.replace(
  "const updated = [...ports, newPort];\n    this.savePortfolios(updated);",
  "const updated = [...ports, newPort];\n    this.savePortfolios(updated);\n    FirebaseService.createPortfolio(newPort).catch(e => console.error(e));"
);

code = code.replace(
  "ports[idx] = updated;\n    this.savePortfolios(ports);",
  "ports[idx] = updated;\n    this.savePortfolios(ports);\n    FirebaseService.updatePortfolio(id, updates).catch(e => console.error(e));"
);

code = code.replace(
  "this.savePortfolios(filtered);\n    return true;",
  "this.savePortfolios(filtered);\n    FirebaseService.deletePortfolio(id).catch(e => console.error(e));\n    return true;"
);

// Company Info
code = code.replace(
  "saveCompanyInfo(info: CompanyInfo): void {\n    saveToStorage(STORAGE_KEYS.COMPANY, info);\n  },",
  "saveCompanyInfo(info: CompanyInfo): void {\n    saveToStorage(STORAGE_KEYS.COMPANY, info);\n    FirebaseService.saveCompanyInfo(info).catch(e => console.error(e));\n  },"
);

// Services
code = code.replace(
  "const updated = [...services, newService];\n    this.saveServices(updated);",
  "const updated = [...services, newService];\n    this.saveServices(updated);\n    FirebaseService.saveService(newService).catch(e => console.error(e));"
);

code = code.replace(
  "services[idx] = updated;\n    this.saveServices(services);",
  "services[idx] = updated;\n    this.saveServices(services);\n    FirebaseService.saveService(updated).catch(e => console.error(e));"
);

code = code.replace(
  "this.saveServices(filtered);\n    return true;",
  "this.saveServices(filtered);\n    FirebaseService.deleteService(id).catch(e => console.error(e));\n    return true;"
);

// Faqs
code = code.replace(
  "const updated = [...faqs, newFaq];\n    this.saveFaqs(updated);",
  "const updated = [...faqs, newFaq];\n    this.saveFaqs(updated);\n    FirebaseService.saveFaq(newFaq).catch(e => console.error(e));"
);

code = code.replace(
  "faqs[idx] = updated;\n    this.saveFaqs(faqs);",
  "faqs[idx] = updated;\n    this.saveFaqs(faqs);\n    FirebaseService.saveFaq(updated).catch(e => console.error(e));"
);

code = code.replace(
  "this.saveFaqs(filtered);\n    return true;",
  "this.saveFaqs(filtered);\n    FirebaseService.deleteFaq(id).catch(e => console.error(e));\n    return true;"
);

// Technicians
code = code.replace(
  "const updated = [...techs, newTech];\n    this.saveTechnicians(updated);",
  "const updated = [...techs, newTech];\n    this.saveTechnicians(updated);\n    FirebaseService.saveTechnician(newTech).catch(e => console.error(e));"
);

code = code.replace(
  "techs[idx] = updated;\n    this.saveTechnicians(techs);",
  "techs[idx] = updated;\n    this.saveTechnicians(techs);\n    FirebaseService.saveTechnician(updated).catch(e => console.error(e));"
);

code = code.replace(
  "this.saveTechnicians(filtered);\n    return true;",
  "this.saveTechnicians(filtered);\n    FirebaseService.deleteTechnician(id).catch(e => console.error(e));\n    return true;"
);

// Staff
code = code.replace(
  "const updated = [...users, newUser];\n    this.saveStaffUsers(updated);",
  "const updated = [...users, newUser];\n    this.saveStaffUsers(updated);\n    FirebaseService.saveStaff(newUser).catch(e => console.error(e));"
);

code = code.replace(
  "users[idx] = updated;\n    this.saveStaffUsers(users);",
  "users[idx] = updated;\n    this.saveStaffUsers(users);\n    FirebaseService.saveStaff(updated).catch(e => console.error(e));"
);

code = code.replace(
  "this.saveStaffUsers(filtered);\n    return true;",
  "this.saveStaffUsers(filtered);\n    FirebaseService.deleteStaff(id).catch(e => console.error(e));\n    return true;"
);

fs.writeFileSync('src/services/storage.ts', code);
