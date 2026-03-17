import { UserRoleEnum } from '../enums/auth.enum';
import { Smartphone, TrendingUp, BookOpen, CreditCard, TriangleAlert, Shield, BookA } from 'lucide-react';

export const RESOURCE_CATEGORIES = [
  {
    label: 'Technology Basics',
    value: 'technology-basics',
    icon: Smartphone,
    allowedRoles: [UserRoleEnum.PRIMARY],
    badgeClassNames: 'bg-indigo-50 text-indigo-700 ring-indigo-700/10 border-indigo-700/30 hover:bg-indigo-50',
  },
  {
    label: 'Financial Management',
    value: 'financial-management',
    icon: TrendingUp,
    allowedRoles: [UserRoleEnum.PRIMARY],
    badgeClassNames: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10 border-emerald-600/30 hover:bg-emerald-50',
  },
  {
    label: 'Retirement Planning',
    value: 'retirement-planning',
    icon: BookOpen,
    allowedRoles: [UserRoleEnum.PRIMARY],
    badgeClassNames: 'bg-yellow-50 text-yellow-800 ring-yellow-600/20 border-yellow-600/30 hover:bg-yellow-50',
  },
  {
    label: 'Budgeting',
    value: 'budgeting',
    icon: CreditCard,
    allowedRoles: [UserRoleEnum.PRIMARY],
    badgeClassNames: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10 border-emerald-600/30 hover:bg-emerald-50',
  },
  {
    label: 'Scam Prevention',
    value: 'scam-prevention',
    icon: TriangleAlert,
    allowedRoles: [UserRoleEnum.PRIMARY, UserRoleEnum.DELEGATE],
    badgeClassNames: 'bg-red-50 text-red-700 ring-red-600/10 border-red-600/30 hover:bg-red-50',
  },
  {
    label: 'Fraud & Security',
    value: 'fraud-security',
    icon: Shield,
    allowedRoles: [UserRoleEnum.PRIMARY, UserRoleEnum.DELEGATE],
    badgeClassNames: 'bg-red-50 text-red-700 ring-red-600/10 border-red-600/30 hover:bg-red-50',
  },
  {
    label: 'Financial Capacity Assessments',
    value: 'financial-capacity-assessments',
    icon: Shield,
    allowedRoles: [UserRoleEnum.PRIMARY, UserRoleEnum.DELEGATE],
    badgeClassNames: 'bg-purple-50 text-purple-700 ring-purple-700/10 border-purple-700/30 hover:bg-purple-50',
  },
  {
    label: 'Caregiver Resources',
    value: 'caregiver-resources',
    icon: BookA,
    allowedRoles: [UserRoleEnum.DELEGATE],
    badgeClassNames: 'bg-purple-50 text-purple-700 ring-purple-700/10 border-purple-700/30 hover:bg-purple-50',
  },
  {
    label: 'Sentinel App Help',
    value: 'sentinel-app-help',
    icon: TrendingUp,
    allowedRoles: [UserRoleEnum.PRIMARY, UserRoleEnum.DELEGATE],
    badgeClassNames: 'bg-blue-50 text-blue-700 ring-blue-700/10 border-blue-700/30 hover:bg-blue-50',
  },
];
