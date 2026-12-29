import type { LucideIcon } from 'lucide-react';
import {
  Brain,
  Briefcase,
  Calculator,
  Clapperboard,
  Cpu,
  Feather,
  Flame,
  HeartHandshake,
  Leaf,
  Mic,
  Microscope,
  Music,
  Scale,
  Sigma,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

export interface CommitteeVisual {
  icon: LucideIcon;
  pigmentA: string;
  pigmentB: string;
  angle: number;
}

export const COMMITTEE_VISUALS: Record<string, CommitteeVisual> = {
  bnb: { icon: Cpu, pigmentA: '#2B3875', pigmentB: '#C88D32', angle: 128 },
  cultural: { icon: Music, pigmentA: '#A64B2A', pigmentB: '#D99B38', angle: 138 },
  microbiology: { icon: Microscope, pigmentA: '#385433', pigmentB: '#2E6F73', angle: 132 },
  'green-club': { icon: Leaf, pigmentA: '#385433', pigmentB: '#C68D36', angle: 148 },
  commerce: { icon: Briefcase, pigmentA: '#B68135', pigmentB: '#233063', angle: 135 },
  accounting: { icon: Calculator, pigmentA: '#8A5A1E', pigmentB: '#2B3875', angle: 142 },
  economics: { icon: TrendingUp, pigmentA: '#385433', pigmentB: '#8A5A1E', angle: 140 },
  legal: { icon: Scale, pigmentA: '#1E2448', pigmentB: '#8F363B', angle: 134 },
  marathi: { icon: Feather, pigmentA: '#752B11', pigmentB: '#C9953B', angle: 146 },
  'mass-media': { icon: Clapperboard, pigmentA: '#8F363B', pigmentB: '#2B3875', angle: 136 },
  maths: { icon: Sigma, pigmentA: '#1E2448', pigmentB: '#C88D32', angle: 126 },
  'mind-labs': { icon: Brain, pigmentA: '#3B4A8B', pigmentB: '#2E6F73', angle: 133 },
  nss: { icon: HeartHandshake, pigmentA: '#1E2448', pigmentB: '#B8382C', angle: 136 },
  wdc: { icon: Flame, pigmentA: '#752B11', pigmentB: '#6B3458', angle: 150 },
  connexion: { icon: Mic, pigmentA: '#9E4726', pigmentB: '#2B3875', angle: 137 },
};

const FALLBACK_VISUAL: CommitteeVisual = {
  icon: Sparkles,
  pigmentA: '#2B3875',
  pigmentB: '#C88D32',
  angle: 135,
};

export function getCommitteeVisual(committeeId: string): CommitteeVisual {
  return COMMITTEE_VISUALS[committeeId] ?? FALLBACK_VISUAL;
}

export function getCommitteeBackdrop(committeeId: string): string {
  const { pigmentA, pigmentB, angle } = getCommitteeVisual(committeeId);
  return `linear-gradient(${angle}deg, ${pigmentA}22 0%, #E3C188 38%, #ECD29F 70%, ${pigmentB}26 100%)`;
}
