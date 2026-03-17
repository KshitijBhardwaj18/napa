'use client';

import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@repo/ui/components/accordion';
import { History } from 'lucide-react';
import { useGetProfileChangeHistory } from '@/queries/settings';
import { DataLoader } from '../../general/DataLoader';
import { format } from 'date-fns';
import EmptyMessage from '../../general/EmptyMessage';

export const ProfileChangeHistory: React.FC = () => {
  const { data: history = [], isLoading } = useGetProfileChangeHistory();

  return (
    <Accordion type='single' collapsible className='w-full bg-card'>
      <AccordionItem value='change-history' className='border rounded-lg'>
        <AccordionTrigger className='px-4 hover:no-underline'>
          <div className='flex items-center gap-2 text-primary'>
            <History className='size-5' />
            <span className='text-base font-semibold'>Profile Change History</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className='px-4'>
          {isLoading ? (
            <DataLoader message='Loading change history...' />
          ) : history.length === 0 ? (
            <EmptyMessage message='No profile change history' className='h-[100px]' />
          ) : (
            <div className='overflow-hidden rounded-xl border bg-card'>
              <table className='w-full text-sm'>
                <thead>
                  <tr className='border-b bg-secondary/5'>
                    <th className='px-4 py-3 text-left font-medium text-primary'>Change Date & Time</th>
                    <th className='px-4 py-3 text-left font-medium text-primary'>Item Changed</th>
                    <th className='px-4 py-3 text-left font-medium text-primary'>Change Location</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((record, index) => (
                    <tr key={index} className='border-b last:border-0'>
                      <td className='px-4 py-3 text-foreground'>
                        {format(new Date(record.createdAt), 'MM/dd/yyyy h:mm a')}
                      </td>
                      <td className='px-4 py-3 text-foreground'>{record.activity?.fieldsChanged.join(', ')}</td>
                      <td className='px-4 py-3 text-foreground'>{record.activity?.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
