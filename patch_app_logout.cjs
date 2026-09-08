const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const target = `  const handleAdminLogout = () => {
    StorageService.clearAuthSession();
    setCurrentStaffUser(null);`;
const replacement = `  const handleAdminLogout = () => {
    StorageService.clearAuthSession();
    FirebaseService.logoutStaff().catch(e => console.error(e));
    setCurrentStaffUser(null);`;
code = code.replace(target, replacement);

fs.writeFileSync('src/App.tsx', code);
