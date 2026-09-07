const fs = require('fs');
let code = fs.readFileSync('src/components/TicketTracker.tsx', 'utf8');

code = code.replace(/ticket\.technicianName/g, "(ticket.assignedTechnician || ticket.technicianName || 'Tim Teknisi LUTECH')");

fs.writeFileSync('src/components/TicketTracker.tsx', code);
