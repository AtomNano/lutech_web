export type SiteKey = 'hub' | 'service' | 'iot' | 'code';

export const SITE_META: Record<SiteKey, {
  name: string;
  shortName: string;
  title: string;
  tagline: string;
  subdomain: string;
  path: string;
  accent: string;
}> = {
  hub: {
    name: 'LUTECH Ecosystem',
    shortName: 'Main Hub',
    title: 'LUTECH — Integrated Technology Ecosystem | Service, IoT & Code',
    tagline: 'Pusat Ekosistem Teknologi Terpadu: Servis Komputer, Riset IoT & Software House',
    subdomain: 'https://lutech.luthfiserver.site',
    path: '/',
    accent: 'amber',
  },
  service: {
    name: 'LUTECH Service',
    shortName: 'Service',
    title: 'LUTECH Service — Pusat Servis PC, Laptop & Tracking Real-Time Padang',
    tagline: 'Solusi Perbaikan Hardware, Upgrade & Tracking Tiket Real-Time',
    subdomain: 'https://service.luthfiserver.site',
    path: '/service',
    accent: 'amber',
  },
  iot: {
    name: 'LUTECH IoT',
    shortName: 'IoT',
    title: 'LUTECH IoT — Jasa Custom Microcontroller, Riset & Tugas Akhir IoT',
    tagline: 'Engineering ESP32, STM32, Arduino, Raspberry Pi & Cloud Telemetry',
    subdomain: 'https://iot.luthfiserver.site',
    path: '/iot',
    accent: 'cyan',
  },
  code: {
    name: 'LUTECH Code',
    shortName: 'Code',
    title: 'LUTECH Code — Software House, Web App, SaaS & Sistem Informasi',
    tagline: 'Pengembangan Website Profesional, Aplikasi Bisnis & Sistem Kustom',
    subdomain: 'https://code.luthfiserver.site',
    path: '/code',
    accent: 'violet',
  },
};

export function isProductionMultiSubdomainHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host.endsWith('.luthfiserver.site') || host === 'luthfiserver.site';
}

export function detectCurrentSite(): SiteKey {
  if (typeof window === 'undefined') return 'hub';
  const host = window.location.hostname.toLowerCase();
  const pathname = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);

  // 1. Subdomain detection (primary in production)
  if (host.startsWith('service.')) return 'service';
  if (host.startsWith('iot.')) return 'iot';
  if (host.startsWith('code.')) return 'code';

  // 2. Explicit path detection (works on localhost, IP, and main domain fallback)
  if (pathname === '/iot' || pathname.startsWith('/iot/')) return 'iot';
  if (pathname === '/code' || pathname.startsWith('/code/')) return 'code';
  if (pathname === '/service' || pathname.startsWith('/service/')) return 'service';

  // 3. Explicit query param (?site=iot|code|service|hub)
  const siteParam = (params.get('site') || '').toLowerCase();
  if (siteParam === 'iot' || siteParam === 'code' || siteParam === 'service' || siteParam === 'hub') {
    return siteParam;
  }

  // 4. Preserve legacy Lutech Service deep links (tickets, booking, admin, services, portfolio)
  const viewParam = (params.get('view') || '').toLowerCase();
  if (
    params.get('track') || params.get('ticket') || params.get('id') ||
    pathname.startsWith('/track') || pathname.startsWith('/lacak') || pathname.startsWith('/tiket') || pathname.startsWith('/ticket') ||
    pathname.startsWith('/booking') || params.has('booking') || viewParam === 'booking' ||
    pathname.startsWith('/services') || viewParam === 'services' ||
    pathname.startsWith('/portfolio') || viewParam === 'portfolio' ||
    pathname.startsWith('/admin') || pathname.startsWith('/login') ||
    hash.startsWith('#admin') || hash.startsWith('#login') ||
    viewParam === 'admin' || viewParam === 'login'
  ) {
    return 'service';
  }

  // 5. Default landing for lutech.luthfiserver.site & localhost: Main Hub
  return 'hub';
}

export function getSiteUrl(target: SiteKey): string {
  if (isProductionMultiSubdomainHost()) {
    return `${SITE_META[target].subdomain}/`;
  }
  return SITE_META[target].path;
}

export function navigateToSite(target: SiteKey, onLocalSwitch?: (site: SiteKey) => void): void {
  if (typeof window === 'undefined') return;
  if (isProductionMultiSubdomainHost()) {
    const targetUrl = SITE_META[target].subdomain;
    const currentOrigin = window.location.origin.toLowerCase();
    if (currentOrigin !== targetUrl.toLowerCase()) {
      window.location.href = `${targetUrl}/`;
      return;
    }
  }
  const nextPath = SITE_META[target].path;
  if (window.location.pathname !== nextPath) {
    window.history.pushState({ site: target }, '', nextPath);
  }
  if (onLocalSwitch) {
    onLocalSwitch(target);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
