import { DelegatePermissionLevelEnum, UserRoleEnum } from '@repo/shared-types/enums';
import { BookOpen, CreditCard, LayoutDashboard, LucideIcon, Settings, Sparkles, UsersRound } from 'lucide-react';

interface NavigationSubItem {
  title: string;
  href: string;
  badge?: string;
}

interface NavigationItem {
  title: string;
  url: string;
  icon: LucideIcon;
  isActive?: boolean;
  items?: NavigationSubItem[];
  isHidden?: boolean;
}

const APP_ROUTES = (role?: UserRoleEnum, permissionLevel?: DelegatePermissionLevelEnum): NavigationItem[] => {
  return [
    {
      icon: LayoutDashboard,
      title: 'Dashboard',
      url: '/dashboard',
      isActive: false,
    },
    {
      icon: CreditCard,
      title: 'Accounts',
      url: '/accounts',
      isActive: false,
    },
    {
      icon: UsersRound,
      title: 'Delegates',
      url: '/delegates',
      isActive: false,
      isHidden: role === UserRoleEnum.DELEGATE && permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW,
    },
    {
      icon: BookOpen,
      title: 'Resources',
      url: '/resources',
      isActive: false,
    },
    {
      icon: Sparkles,
      title: 'AI Assistant',
      url: '/ai-assistant',
      isActive: false,
      isHidden: role === UserRoleEnum.DELEGATE && permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW,
    },
    {
      icon: Settings,
      title: 'Settings',
      url: '/settings',
      isActive: false,
    },
  ];
};

export default APP_ROUTES;
