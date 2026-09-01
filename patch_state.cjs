const fs = require('fs');
let content = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

const stateVars = `
  // Portfolio Admin
  const [portfolios, setPortfolios] = useState(() => StorageService.getPortfolios());
  const [isAddingPortfolio, setIsAddingPortfolio] = useState(false);
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);
  
  const [portTitle, setPortTitle] = useState('');
  const [portCategory, setPortCategory] = useState('Service Motherboard');
  const [portDeviceModel, setPortDeviceModel] = useState('');
  const [portCustomerInitials, setPortCustomerInitials] = useState('');
  const [portProblem, setPortProblem] = useState('');
  const [portSolution, setPortSolution] = useState('');
  const [portComponents, setPortComponents] = useState('');
  const [portInstagramUrl, setPortInstagramUrl] = useState('');
  const [portMediaType, setPortMediaType] = useState<'video' | 'image'>('video');
  const [portMediaUrl, setPortMediaUrl] = useState('');
  const [portThumbnailUrl, setPortThumbnailUrl] = useState('');

  const resetPortfolioForm = () => {
    setPortTitle(''); setPortCategory('Service Motherboard'); setPortDeviceModel('');
    setPortCustomerInitials(''); setPortProblem(''); setPortSolution('');
    setPortComponents(''); setPortInstagramUrl(''); setPortMediaType('video');
    setPortMediaUrl(''); setPortThumbnailUrl('');
    setEditingPortfolioId(null);
  };

  const handleEditPortfolio = (id: string) => {
    const p = portfolios.find(x => x.id === id);
    if (!p) return;
    setPortTitle(p.title);
    setPortCategory(p.category);
    setPortDeviceModel(p.deviceModel);
    setPortCustomerInitials(p.customerInitials || '');
    setPortProblem(p.problem);
    setPortSolution(p.solution);
    setPortComponents(p.replacedComponents ? p.replacedComponents.join(', ') : '');
    setPortInstagramUrl(p.instagramUrl);
    setPortMediaType(p.mediaType);
    setPortMediaUrl(p.mediaUrl);
    setPortThumbnailUrl(p.thumbnailUrl || '');
    setEditingPortfolioId(p.id);
    setIsAddingPortfolio(true);
  };

  const handleSavePortfolio = () => {
    const componentsList = portComponents.split(',').map(s => s.trim()).filter(Boolean);
    const newPort = {
      title: portTitle,
      category: portCategory,
      deviceModel: portDeviceModel,
      customerInitials: portCustomerInitials,
      problem: portProblem,
      solution: portSolution,
      replacedComponents: componentsList,
      instagramUrl: portInstagramUrl,
      mediaType: portMediaType,
      mediaUrl: portMediaUrl,
      thumbnailUrl: portThumbnailUrl,
      tags: [portCategory.split(' ')[0].toLowerCase()]
    };
    if (editingPortfolioId) {
      StorageService.updatePortfolio(editingPortfolioId, newPort);
    } else {
      StorageService.addPortfolio(newPort as any);
    }
    setPortfolios(StorageService.getPortfolios());
    setIsAddingPortfolio(false);
    resetPortfolioForm();
  };

  const handleDeletePortfolio = (id: string) => {
    if (window.confirm('Yakin ingin menghapus portofolio ini?')) {
      StorageService.deletePortfolio(id);
      setPortfolios(StorageService.getPortfolios());
    }
  };
`;

const stateAnchor = "// Company Settings";
content = content.replace(stateAnchor, stateVars + '\n  ' + stateAnchor);
fs.writeFileSync('src/components/AdminDashboard.tsx', content);
