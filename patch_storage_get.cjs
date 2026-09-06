const fs = require('fs');
let code = fs.readFileSync('src/services/storage.ts', 'utf8');

const target = '  getTickets(): ServiceTicket[] {\n    const tickets = getFromStorage<ServiceTicket[]>(STORAGE_KEYS.TICKETS, initialServiceTickets);';
const replacement = '  getTickets(includeDeleted: boolean = false): ServiceTicket[] {\n    let tickets = getFromStorage<ServiceTicket[]>(STORAGE_KEYS.TICKETS, initialServiceTickets);\n    if (!includeDeleted) {\n      tickets = tickets.filter(t => !t.isDeleted);\n    }';

code = code.replace(target, replacement);
fs.writeFileSync('src/services/storage.ts', code);
