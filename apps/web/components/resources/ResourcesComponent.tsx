'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, CircleAlert, Filter, Clock } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { Card, CardContent } from '@repo/ui/components/card';
import { Separator } from '@repo/ui/components/separator';
import { useAuth } from '@/contexts/AuthContext';
import { RESOURCE_CATEGORIES } from '@repo/shared-types/constants';
import { useGetResources } from '@/queries/resources';
import { Pills } from '@/components/common/Pills';
import GetHelpComponent from './GetHelpComponent';
import { EnumBadge } from '../general/CustomBadge';
import { cn } from '@repo/ui/lib/utils';
import SearchBox from './SearchBox';
import { DataLoader } from '../general/DataLoader';
import EmptyMessage from '../general/EmptyMessage';

const ResourcesComponent = () => {
  const user = useAuth();
  const userRole = user?.role;
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: resources, isLoading } = useGetResources();

  const constructedPills = useMemo(() => {
    if (!resources) return [];

    let totalCount = 0;
    const pills = RESOURCE_CATEGORIES.map((category) => {
      if (!category.allowedRoles.includes(userRole)) return null;
      const count = resources.filter((resource) => resource.category === category.value).length || 0;
      totalCount += count;
      return {
        label: category.label,
        value: category.value,
        icon: category.icon,
        count,
      };
    });

    const allPills = {
      label: 'All',
      value: 'all',
      icon: Filter,
      count: totalCount,
    };

    return [allPills, ...pills.filter((pill) => pill !== null)];
  }, [resources, userRole]);

  const filteredResources = useMemo(() => {
    if (!resources || !userRole) return [];

    const query = searchQuery?.toLowerCase();

    return resources.filter((resource) => {
      const category = RESOURCE_CATEGORIES.find((cat) => cat.value.toLowerCase() === resource.category.toLowerCase());

      if (!category || !category.allowedRoles.includes(userRole)) return false;

      if (selectedFilter !== 'all' && resource.category !== selectedFilter) return false;

      if (query) {
        return resource.title.toLowerCase().includes(query) || resource.description?.toLowerCase().includes(query);
      }

      return true;
    });
  }, [resources, selectedFilter, searchQuery, userRole]);

  const showBackToTop = filteredResources.length > 0;

  const renderTimeToRead = (timeToRead: number) => {
    if (timeToRead === 0) return null;
    return (
      <div className='flex items-center gap-2 text-sm text-muted-foreground'>
        <Clock className='size-4' />
        <span>{timeToRead} min read</span>
      </div>
    );
  };

  return (
    <div className='p-4 space-y-8' data-scroll-top>
      <div className='flex items-center gap-4 justify-between'>
        <div className='flex items-center gap-4'>
          <div className='text-primary-foreground p-3 rounded-xl bg-secondary'>
            <BookOpen className='size-7' strokeWidth={1.5} />
          </div>
          <div className='space-y-1'>
            <h1 className='text-xl font-semibold text-secondary tracking-tight'>Learning Resources</h1>
            <p className='text-sm text-foreground'>
              Explore guides to stay secure and confident managing your finances
            </p>
          </div>
        </div>
        <Link href='#get-help'>
          <Button>
            <CircleAlert className='size-4 font-semibold' />
            <span className='font-semibold'>Get Help</span>
          </Button>
        </Link>
      </div>

      <SearchBox value={searchQuery} onChange={setSearchQuery} />

      <Pills
        headerLabel='Filter By Topic:'
        showHeader
        pills={constructedPills}
        value={selectedFilter}
        onValueChange={setSelectedFilter}
      />

      {isLoading ? (
        <DataLoader message='Loading resources...' />
      ) : !filteredResources || filteredResources.length === 0 ? (
        <EmptyMessage
          message='No resources found'
          description='Check back later for new resources.'
          icon={<BookOpen className='size-10 text-muted-foreground' />}
        />
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
          {filteredResources.map((resource) => {
            const category = RESOURCE_CATEGORIES.find((cat) => cat.value === resource.category);
            return (
              <Card key={resource.id} className='p-0 overflow-hidden gap-0'>
                <div className='relative h-40 w-full overflow-hidden'>
                  <Image
                    src={resource.imageUrl || '/images/resource-fallback.jpg'}
                    alt={resource.title}
                    fill
                    className={`w-full h-full hover:scale-105 transition-transform duration-500 ${resource.imageUrl ? 'object-cover' : 'object-fit'}`}
                  />
                </div>
                <CardContent className='flex flex-col flex-1 p-4! gap-4'>
                  <div className='flex flex-col flex-1 gap-3'>
                    <h3 className='text-xl font-medium text-primary'>{resource.title}</h3>
                    <p className='font-light'>{resource.description}</p>
                    <div className='mt-auto'>
                      <EnumBadge
                        allCaps={false}
                        className={cn(category?.badgeClassNames, 'tracking-wide')}
                        value={category?.label || ''}
                      />
                    </div>
                  </div>
                  <Separator />
                  <div className='flex items-center justify-between'>
                    {renderTimeToRead(resource.timeToRead)}
                    <Link href={resource.url} className='ml-auto' target='_blank' rel='noopener noreferrer'>
                      <Button>Read</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      <GetHelpComponent showBackToTop={showBackToTop} />
    </div>
  );
};

export default ResourcesComponent;
