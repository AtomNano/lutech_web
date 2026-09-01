import { useState, useEffect } from 'react';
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

  useEffect(() => {
    let unsubs: (() => void)[] = [];

    const init = async () => {
      try {
        await FirebaseService.initializeDefaults();
        
        unsubs.push(FirebaseService.subscribeToCompanyInfo(setCompanyInfo));
        unsubs.push(FirebaseService.subscribeToTickets(setTickets));
        unsubs.push(FirebaseService.subscribeToPortfolios(setPortfolios));
        
        setLoading(false);
      } catch (err) {
        console.error("Firebase init error:", err);
        setLoading(false);
      }
    };
    init();

    return () => {
      unsubs.forEach(fn => fn());
    };
  }, []);

  return { loading, companyInfo, tickets, portfolios, services, technicians };
}
