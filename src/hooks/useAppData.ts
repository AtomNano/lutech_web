import { useState, useEffect, useCallback } from 'react';
import { CompanyInfo, PortfolioItem, ServicePackage, ServiceTicket, StaffUser, Technician } from '../types';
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

  const refreshAllData = useCallback(async () => {
    // 1. Refresh from local storage
    setCompanyInfo(StorageService.getCompanyInfo());
    setTickets(StorageService.getTickets());
    setPortfolios(StorageService.getPortfolios());
    setServices(StorageService.getServices());
    setTechnicians(StorageService.getTechnicians());

    // 2. Refresh portfolios from Cloud Firestore if available
    try {
      const cloudPorts = await FirebaseService.fetchPortfolios();
      if (cloudPorts && cloudPorts.length > 0) {
        setPortfolios(cloudPorts);
        StorageService.savePortfolios(cloudPorts);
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
        
        unsubs.push(FirebaseService.subscribeToCompanyInfo(setCompanyInfo));
        unsubs.push(FirebaseService.subscribeToTickets(setTickets));
        unsubs.push(FirebaseService.subscribeToPortfolios((ports) => {
          if (ports && ports.length > 0) {
            setPortfolios(ports);
            StorageService.savePortfolios(ports);
          }
        }));
        
        setLoading(false);
      } catch (err) {
        console.error("Firebase init error:", err);
        setLoading(false);
      }
    };
    init();

    // Listen to cross-component storage & portfolio events
    const handleCustomEvents = (e: any) => {
      if (e.detail && Array.isArray(e.detail)) {
        setPortfolios(e.detail);
      } else {
        refreshAllData();
      }
    };

    window.addEventListener('lutek_portfolio_updated', handleCustomEvents);
    window.addEventListener('lutek_storage_updated', handleCustomEvents);
    window.addEventListener('storage', handleCustomEvents);

    return () => {
      unsubs.forEach(fn => fn());
      window.removeEventListener('lutek_portfolio_updated', handleCustomEvents);
      window.removeEventListener('lutek_storage_updated', handleCustomEvents);
      window.removeEventListener('storage', handleCustomEvents);
    };
  }, [refreshAllData]);

  return { loading, companyInfo, tickets, portfolios, services, technicians, refreshAllData };
}

