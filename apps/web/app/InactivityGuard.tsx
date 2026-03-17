'use client';
import { authRoutes, openRoutes } from '@/proxy';
import { signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useIdleTimer } from 'react-idle-timer';

export const LAST_ACTIVITY_KEY = 'last_activity_at';
export const INACTIVITY_LIMIT = 15 * 60 * 1000; // 15 minutes

export function setLastActivity() {
  localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
}

export function clearLastActivity() {
  localStorage.removeItem(LAST_ACTIVITY_KEY);
}

export function getLastActivity(): number | null {
  const v = localStorage.getItem(LAST_ACTIVITY_KEY);
  return v ? Number(v) : null;
}

export const InactivityGuard = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [isInitialInactivityChecked, setIsInitialInactivityChecked] = useState(false);

  const checkInitialInactivity = (pathname: string) => {
    if (authRoutes.includes(pathname) || openRoutes.includes(pathname)) {
      return;
    }

    const last = getLastActivity();

    const now = Date.now();
    if (last && now - last > INACTIVITY_LIMIT) {
      signOut({
        callbackUrl: '/login',
      });
    }
  };

  useEffect(() => {
    if (!isInitialInactivityChecked) {
      checkInitialInactivity(pathname);
      setIsInitialInactivityChecked(true);
    }
  }, [pathname, isInitialInactivityChecked]);

  const onIdle = () => {
    signOut({
      callbackUrl: '/login',
    });
  };

  const onAction = () => {
    if (isInitialInactivityChecked) {
      setLastActivity();
    }
  };

  useIdleTimer({
    onIdle,
    onAction,
    timeout: INACTIVITY_LIMIT,
    promptBeforeIdle: 0,
    events: [
      'mousemove',
      'keydown',
      'wheel',
      'DOMMouseScroll',
      'mousewheel',
      'mousedown',
      'touchstart',
      'touchmove',
      'MSPointerDown',
      'MSPointerMove',
      'visibilitychange',
      'focus',
      'scroll',
      'touchstart',
    ],
    immediateEvents: [],
    debounce: 0,
    throttle: 0,
    eventsThrottle: 200,
    startOnMount: true,
    startManually: false,
    stopOnIdle: false,
    crossTab: true,
    name: 'idle-timer',
    syncTimers: 0,
    leaderElection: false,
  });
  return <>{children}</>;
};
