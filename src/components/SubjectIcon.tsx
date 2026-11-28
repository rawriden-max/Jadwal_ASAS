import React from 'react';
import {
  Atom,
  BookMarked,
  BookOpen,
  BookText,
  Calculator,
  Code2,
  Compass,
  Dna,
  FlaskConical,
  Globe,
  HeartHandshake,
  Landmark,
  Languages,
  Library,
  Map,
  MoonStar,
  Scale,
  ScrollText,
  Shield,
  Sigma,
  TrendingUp,
  Users
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Atom,
  BookMarked,
  BookOpen,
  BookText,
  Calculator,
  Code2,
  Compass,
  Dna,
  FlaskConical,
  Globe,
  HeartHandshake,
  Landmark,
  Languages,
  Library,
  Map,
  MoonStar,
  Scale,
  ScrollText,
  Shield,
  Sigma,
  TrendingUp,
  Users
};

export const SubjectIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-4 h-4'
}) => {
  const IconComp = ICON_MAP[name] || BookOpen;
  return <IconComp className={className} />;
};
