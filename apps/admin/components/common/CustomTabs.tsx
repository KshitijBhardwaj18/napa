'use client';

import * as React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@repo/ui/components/tabs';
import { cn } from '@repo/ui/lib/utils';
import { LucideIcon } from 'lucide-react';

export interface TabItem {
  value: string;
  label: string;
  icon: LucideIcon;
  content?: React.ReactNode;
}

interface CustomTabsProps {
  tabs: TabItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  tabsListClassName?: string;
  tabsTriggerClassName?: string;
}

export function CustomTabs({
  tabs,
  defaultValue,
  value,
  onValueChange,
  className,
  tabsListClassName,
  tabsTriggerClassName,
}: CustomTabsProps) {
  return (
    <Tabs defaultValue={defaultValue} value={value} onValueChange={onValueChange} className={cn(className)}>
      <TabsList
        className={cn(
          'bg-transparent inline-flex h-auto w-full items-center justify-start gap-0 rounded-none border-b-2 border-border p-0',
          tabsListClassName,
        )}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className={cn(
                'text-muted-foreground data-[state=active]:text-secondary data-[state=active]:border-b-2 data-[state=active]:border-secondary data-[state=active]:bg-transparent inline-flex h-12 items-center justify-center gap-2 rounded-none border-b-2 border-transparent px-4 py-2 text-sm font-semibold transition-colors hover:text-foreground focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5 border-0 shadow-none!',
                tabsTriggerClassName,
              )}
            >
              <Icon className='size-5' />
              <span>{tab.label}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className='mt-0'>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
