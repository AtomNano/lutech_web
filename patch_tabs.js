const fs = require('fs');
const content = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

const newTabHtml = `
        <button
          onClick={() => setActiveTab('portfolio')}
          className={\`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all \${
            activeTab === 'portfolio'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-900/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }\`}
        >
          <Instagram className="w-4 h-4" />
          <span>Konten Portofolio</span>
        </button>
`;

const tabRegex = /(<button[^>]*onClick={\(\) => setActiveTab\('technicians'\)}[^>]*>[\s\S]*?<\/button>)/;
const updatedContent = content.replace(tabRegex, `$1\n${newTabHtml}`);

fs.writeFileSync('src/components/AdminDashboard.tsx', updatedContent);
