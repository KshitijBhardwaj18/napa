import { Activity, BookOpen, FileText, LucideIcon, ShieldCheck, Users } from 'lucide-react';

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

const APP_ROUTES = (): NavigationItem[] => {
  return [
    {
      icon: FileText,
      title: 'Document Management',
      url: '/documents',
      isActive: false,
    },
    {
      icon: BookOpen,
      title: 'Resource Management',
      url: '/resources',
      isActive: false,
    },
    {
      icon: Users,
      title: 'Users Management',
      url: '/users',
      isActive: false,
    },
    {
      icon: ShieldCheck,
      title: 'Admin Management',
      url: '/admin-users',
      isActive: false,
    },
    {
      icon: Activity,
      title: 'Admin Audit Logs',
      url: '/admin-audit-logs',
      isActive: false,
    },
  ];
};

export default APP_ROUTES;
