'use client';

import React from 'react';
import { CheckCircle, ShieldCheck } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@repo/ui/components/accordion';

const tips = [
  'Use a strong, unique password with 12+ characters.',
  'Keep two-factor authentication enabled.',
  'Review delegate access permissions quarterly.',
  'Always log out of shared computers.',
];

export const SecurityTipsSection: React.FC = () => {
  return (
    <Accordion type='single' collapsible className='w-full bg-card' defaultValue='security-tips'>
      <AccordionItem value='security-tips' className='border rounded-lg'>
        <AccordionTrigger className='px-4 hover:no-underline'>
          <div className='flex items-center gap-2 text-primary font-semibold'>
            <ShieldCheck className='size-5' />
            <span>Security Tips</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className='px-4' id='security-tips'>
          <div className='rounded-xl bg-secondary/5 p-4'>
            <ul className='space-y-3 text-foreground'>
              {tips.map((tip) => (
                <li key={tip} className='flex items-center gap-2'>
                  <CheckCircle className='size-4' />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default SecurityTipsSection;
