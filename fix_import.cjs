const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

if (!code.includes('RefreshCcw')) {
  // It shouldn't happen, it is used on line 1371
}

code = code.replace(/import \{([^}]+)\} from 'lucide-react';/, (match, p1) => {
  if (!p1.includes('RefreshCcw')) {
    return `import {${p1}, RefreshCcw } from 'lucide-react';`;
  }
  return match;
});

fs.writeFileSync('src/components/AdminDashboard.tsx', code);
