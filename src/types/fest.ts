export interface FestFaq {
  q: string;
  a: string;
}

export interface FestEvent {
  id: string;
  slug: string;
  title: string;
  committeeId: string;
  day?: 'Day 1' | 'Day 2';
  startTime?: string; // 24h "09:30"
  endTime?: string;   // 24h "11:30"
  venue?: string;
  format: 'Solo' | 'Team';
  teamSize: string;
  fee: number | null;
  feeLabel?: string;
  roundsCount?: number;
  prizePool?: string;
  preSub: boolean;
  preSubDeadline?: string;
  description: string;
  rules: string[];
  registrationUrl?: string;
  whatsappUrl?: string;
  coordinatorName: string;
  coordinatorPhone: string;
  teacherHeadName?: string;
  teacherHeadPhone?: string;
  posterUrl?: string;
  subtitle?: string;
  rounds?: string[];
  topics?: string[];
  isFlagship?: boolean;
  onSpotEntry?: boolean;
  faqs?: FestFaq[];
}

export interface Committee {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  department: string;
  tagline: string;
  description: string;
  status: 'live' | 'coming_soon';
  featuredRealm?: boolean;
  realmOrder?: number;
  accentHex: string;
  leadName: string;
  leadPhone: string;
  instagramHandle: string;
}
