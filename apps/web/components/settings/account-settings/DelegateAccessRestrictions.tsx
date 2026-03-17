'use client';

import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@repo/ui/components/accordion';
import { Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { PermissionsGridDisplay } from './PermissionGridDisplay';

export const DelegateAccessRestrictions: React.FC = () => {
  const { delegate } = useAuth();

  if (!delegate) return null;

  return (
    <Accordion type='single' collapsible className='w-full bg-card'>
      <AccordionItem value='delegate-access-restrictions' className='border rounded-lg'>
        <AccordionTrigger className='px-4 hover:no-underline'>
          <div className='flex items-center gap-2 text-primary'>
            <Users className='size-5' />
            <span className='text-base font-semibold'>Delegate Access & Restrictions</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className='px-4'>
          <PermissionsGridDisplay permissionLevel={delegate.permissionLevel} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
