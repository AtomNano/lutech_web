import { useState, useEffect, useCallback } from 'react';
import { CompanyInfo, PortfolioItem, ServicePackage, ServiceTicket, StaffUser, Technician, FaqItem } from '../types';
import { FirebaseService } from '../services/firebaseService';
import { StorageService } from '../services/storage';
import { initialCompanyInfo } from '../data/initialData';

export function useAppData() {
  const [loading, setLoading] = useState(true);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(() => StorageService.getCompanyInfo());
  const [tickets, setTickets] = useState<ServiceTicket[]>(() => StorageService.getTickets());
  const [portfolios, setPortfolios] = useState<PortfolioItem[]>(() => StorageService.getPortfolios());
  const [services, setServices] = useState<ServicePackage[]>(() => StorageService.getServices());
  const [technicians, setTechnicians] = useState<Technician[]>(() => StorageService.getTechnicians());
  const [faqs, setFaqs] = useState<FaqItem[]>(() => StorageService.getFaqs());
  const [staff, setStaff] = useState<StaffUser[]>(() => StorageService.getStaffUsers());

  const refreshAllData = useCallback(async () => {
    // 1. Refresh from local storage
    setCompanyInfo(StorageService.getCompanyInfo());
    setTickets(StorageService.getTickets());
    const localPorts = StorageService.getPortfolios();
    setPortfolios(localPorts);
    setServices(StorageService.getServices());
    setTechnicians(StorageService.getTechnicians());

    // 2. Refresh portfolios from Cloud Firestore if available
    try {
      const cloudPorts = await FirebaseService.fetchPortfolios();
      if (cloudPorts) {
        if (cloudPorts.length > 0 || localPorts.length === 0) {
          setPortfolios(cloudPorts);
          StorageService.savePortfolios(cloudPorts);
        }
      }
    } catch (e) {
      console.warn('Could not fetch cloud portfolios during manual refresh:', e);
    }
  }, []);

  useEffect(() => {
    let unsubs: (() => void)[] = [];

    const init = async () => {
      try {
        await FirebaseService.initializeDefaults();
        
        unsubs.push(FirebaseService.subscribeToCompanyInfo((info) => {
          if (info) setCompanyInfo(info);
        }));
        unsubs.push(FirebaseService.subscribeToTickets((tList) => {
          if (tList) {
            setTickets(tList);
            StorageService.saveTickets(tList);
          }
        }));
        unsubs.push(FirebaseService.subscribeToPortfolios((ports) => {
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
        }));
      } catch (err) {
        console.error("Firebase init error:", err);
      } finally {
        setLoading(false);
      }
    };
    init();

    // Listen to native browser storage events from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (!e.key || e.key.startsWith('lutek_')) {
        setCompanyInfo(StorageService.getCompanyInfo());
        setTickets(StorageService.getTickets());
        setPortfolios(StorageService.getPortfolios());
        setServices(StorageService.getServices());
        setTechnicians(StorageService.getTechnicians());
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      unsubs.forEach(fn => fn());
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return { loading, companyInfo, tickets, portfolios, services, technicians, faqs, staff, refreshAllData };
}

