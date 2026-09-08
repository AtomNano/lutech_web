const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

// fix setActiveTab('portfolio') to setActiveTab('portfolios')
code = code.replace("setActiveTab('portfolio');", "setActiveTab('portfolios');");

// fix AdminTab comparisons
code = code.replace("{(activeTab === 'staff' || activeTab === 'technicians') && (", "{(activeTab as string === 'staff' || activeTab as string === 'technicians') && (");

// remove viewingDetailTicket.serialNumber (using deviceSerial)
code = code.replace("{viewingDetailTicket.serialNumber && ` • SN: ${viewingDetailTicket.serialNumber}`}", "{viewingDetailTicket.deviceSerial && ` • SN: ${viewingDetailTicket.deviceSerial}`}");
code = code.replace("{viewingDetailTicket.serialNumber && ` • SN: ${viewingDetailTicket.serialNumber}`}", "{viewingDetailTicket.deviceSerial && ` • SN: ${viewingDetailTicket.deviceSerial}`}");

// remove viewingDetailTicket.warrantyPeriod (using warranty)
code = code.replace("{viewingDetailTicket.warrantyPeriod || '30 - 90 Hari Resmi LUTECH'}", "{viewingDetailTicket.warranty || '30 - 90 Hari Resmi LUTECH'}");

// remove estimatedCost (using totalFee)
code = code.replace("estimatedCost: Number(estimatedCostInput),", "");
code = code.replace("estimatedCost: Number(estimatedCostInput)", "");
code = code.replace("estimatedCost: Number(estimatedCostInput),", "");

// fix progressLogs to progressLog
code = code.replace("progressLogs:", "progressLog:");
code = code.replace("progressLogs:", "progressLog:");
code = code.replace("ticket.progressLogs", "ticket.progressLog");
code = code.replace("t.progressLogs", "t.progressLog");

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
