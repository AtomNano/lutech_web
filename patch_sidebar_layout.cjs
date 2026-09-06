const fs = require('fs');

// Patch AdminSidebar.tsx
let sidebarCode = fs.readFileSync('src/components/admin/AdminSidebar.tsx', 'utf8');
sidebarCode = sidebarCode.replace('w-64 min-w-[16rem] h-screen max-h-screen bg-white', 'w-64 min-w-[16rem] h-full bg-white');
// Also allow sidebar content to scroll if it gets too tall
sidebarCode = sidebarCode.replace('shrink-0 overflow-hidden', 'shrink-0 overflow-y-auto');
fs.writeFileSync('src/components/admin/AdminSidebar.tsx', sidebarCode);

// Patch AdminDashboard.tsx
let dashboardCode = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');
dashboardCode = dashboardCode.replace('<div className="h-screen max-h-screen w-full', '<div className="h-[100dvh] w-full');
dashboardCode = dashboardCode.replace('<main className="flex-1 flex flex-col min-w-0 h-screen max-h-screen', '<main className="flex-1 flex flex-col min-w-0 h-[100dvh]');
fs.writeFileSync('src/components/AdminDashboard.tsx', dashboardCode);

// Patch App.tsx
let appCode = fs.readFileSync('src/App.tsx', 'utf8');
appCode = appCode.replace("isDedicatedAdmin ? 'h-screen overflow-hidden' : 'min-h-screen'", "isDedicatedAdmin ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'");
fs.writeFileSync('src/App.tsx', appCode);

