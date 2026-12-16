export interface CyberAdvisoryItem {
  id: string;
  title: string;
  source: string;
  date: string;
  category: 'APK Malware' | 'Trading Scam' | 'Phishing' | 'Fake Shopping' | 'Job Fraud';
  summary: string;
  indicators: string[];
  link: string;
}

export const I4C_ACTIVE_ADVISORIES: CyberAdvisoryItem[] = [
  {
    id: 'i4c-01',
    title: 'I4C Alert: Fake RTO e-Challan & Parivahan APK Malware Campaign',
    source: 'I4C / CyberDost (MHA)',
    date: 'Active Threat',
    category: 'APK Malware',
    summary:
      'Fraudsters send WhatsApp messages with fake traffic challan links prompting users to install malicious .apk files that steal SMS OTPs and banking credentials.',
    indicators: ['challan', 'parivahan', 'rto-fine', 'echallan', '.apk'],
    link: 'https://cybercrime.gov.in',
  },
  {
    id: 'i4c-02',
    title: 'Fake Institutional IPO & Stock Trading Apps via WhatsApp/Telegram',
    source: 'I4C & SEBI Investor Alert',
    date: 'Active Threat',
    category: 'Trading Scam',
    summary:
      'Clone apps mimicking Zerodha, Angel One, Groww, and foreign institutional desks promise 300% IPO allotment profits and block withdrawals.',
    indicators: ['zerodha', 'angelone', 'groww', 'ipo-allot', 'wealth-vip', 'sebi-pro'],
    link: 'https://mha.gov.in',
  },
  {
    id: 'i4c-03',
    title: 'Fake PM Yojana & Electricity Bill Disconnection Phishing Portals',
    source: 'CERT-In / I4C Advisory',
    date: 'Active Threat',
    category: 'Phishing',
    summary:
      'Lookalike domains impersonating government subsidy schemes (PM Kisan, Awas Yojana) and state electricity boards to harvest UPI PINs and debit card details.',
    indicators: ['pm-kisan', 'pmkisan', 'yojana', 'bescom', 'electricity-bill', 'kyc-update'],
    link: 'https://cybercrime.gov.in',
  },
  {
    id: 'i4c-04',
    title: 'Social Media 90% Discount Clearance & Fake Courier Customs Websites',
    source: 'NCRP Threat Intelligence',
    date: 'Active Threat',
    category: 'Fake Shopping',
    summary:
      'Disposable domains promoted on Instagram/Facebook offering flagship phones or ethnic wear at 85-90% off with prepaid-only UPI payment and no Cash on Delivery.',
    indicators: ['sale-90', 'mega-offer', 'clearance', 'indiapost-track', 'customs-pay'],
    link: 'https://cybercrime.gov.in',
  },
];
