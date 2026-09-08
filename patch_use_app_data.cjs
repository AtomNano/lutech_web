const fs = require('fs');
let code = fs.readFileSync('src/hooks/useAppData.ts', 'utf8');

const importTarget = "import { CompanyInfo, PortfolioItem, ServicePackage, ServiceTicket, StaffUser, Technician } from '../types';";
const importReplacement = "import { CompanyInfo, PortfolioItem, ServicePackage, ServiceTicket, StaffUser, Technician, FaqItem } from '../types';";
code = code.replace(importTarget, importReplacement);

const stateTarget = `  const [technicians, setTechnicians] = useState<Technician[]>(() => StorageService.getTechnicians());`;
const stateReplacement = `  const [technicians, setTechnicians] = useState<Technician[]>(() => StorageService.getTechnicians());
  const [faqs, setFaqs] = useState<FaqItem[]>(() => StorageService.getFaqs());
  const [staff, setStaff] = useState<StaffUser[]>(() => StorageService.getStaffUsers());`;
code = code.replace(stateTarget, stateReplacement);

const returnTarget = `  return { loading, companyInfo, tickets, portfolios, services, technicians, refreshAllData };`;
const returnReplacement = `  return { loading, companyInfo, tickets, portfolios, services, technicians, faqs, staff, refreshAllData };`;
code = code.replace(returnTarget, returnReplacement);

const unsubsTarget = `        unsubs.push(FirebaseService.subscribeToPortfolios((ports) => {
          if (ports) {
            setPortfolios(prev => {
              if (ports.length > 0 || prev.length === 0) {
                StorageService.savePortfolios(ports);
                return ports;
              }
              return prev;
            });
          }
        }));`;
const unsubsReplacement = `        unsubs.push(FirebaseService.subscribeToPortfolios((ports) => {
          if (ports) {
            setPortfolios(prev => {
              if (ports.length > 0 || prev.length === 0) {
                StorageService.savePortfolios(ports);
                return ports;
              }
              return prev;
            });
          }
        }));
        
        unsubs.push(FirebaseService.subscribeToServices((srvs) => {
          if (srvs && srvs.length > 0) {
            setServices(srvs);
            StorageService.saveServices(srvs);
          }
        }));
        
        unsubs.push(FirebaseService.subscribeToTechnicians((techs) => {
          if (techs && techs.length > 0) {
            setTechnicians(techs);
            StorageService.saveTechnicians(techs);
          }
        }));
        
        unsubs.push(FirebaseService.subscribeToStaff((staffs) => {
          if (staffs && staffs.length > 0) {
            setStaff(staffs);
            StorageService.saveStaffUsers(staffs);
          }
        }));
        
        unsubs.push(FirebaseService.subscribeToFaqs((items) => {
          if (items && items.length > 0) {
            setFaqs(items);
            StorageService.saveFaqs(items);
          }
        }));`;
code = code.replace(unsubsTarget, unsubsReplacement);

fs.writeFileSync('src/hooks/useAppData.ts', code);
