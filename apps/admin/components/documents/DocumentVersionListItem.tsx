'use client';

import React from 'react';
import { Card, CardContent } from '@repo/ui/components/card';
import { Button } from '@repo/ui/components/button';
import { DocumentVersionType } from '@repo/shared-types/types';
import { format } from 'date-fns';
import { EnumBadge } from '@/components/general/CustomBadge';
import { Badge } from '@repo/ui/components/badge';
import { Link, Pencil, Trash2 } from 'lucide-react';

interface DocumentVersionListItemProps {
  version: DocumentVersionType;
  isLatestVersion: boolean;
  onSelectVersion: (version: DocumentVersionType) => void;
  setIsCreateUpdateDialogOpen: (open: boolean) => void;
  setIsDeleteDialogOpen: (open: boolean) => void;
}

export function DocumentVersionListItem({
  version,
  isLatestVersion,
  onSelectVersion,
  setIsCreateUpdateDialogOpen,
  setIsDeleteDialogOpen,
}: DocumentVersionListItemProps) {
  const effectiveDate = version.effectiveDate ? new Date(version.effectiveDate) : null;
  const createdDate = version.createdAt ? new Date(version.createdAt) : null;

  return (
    <Card className='w-full p-3! shadow-none gap-1'>
      <CardContent className='flex items-center justify-between p-0!'>
        <div className='flex items-center gap-4 flex-1'>
          <div className='text-base font-bold w-5'>V{version.version}</div>
          <EnumBadge value={version.documentType} />
        </div>
        <div className='flex items-center gap-6'>
          {isLatestVersion && <Badge variant='secondary'>Latest Version</Badge>}
          <div>
            <p className='text-xs font-medium text-muted-foreground'>Effective Date</p>
            <p className='text-sm font-medium'>{effectiveDate ? format(effectiveDate, 'MMM d, yyyy') : 'N/A'}</p>
          </div>
          <div>
            <p className='text-xs font-medium text-muted-foreground'>Created</p>
            <p className='text-sm font-medium'>{createdDate ? format(createdDate, 'MMM d, yyyy') : 'N/A'}</p>
          </div>
          <div className='flex items-center'>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => {
                setIsCreateUpdateDialogOpen(true);
                onSelectVersion(version);
              }}
              aria-label='Edit'
            >
              <Pencil className='size-4' />
            </Button>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => {
                setIsDeleteDialogOpen(true);
                onSelectVersion(version);
              }}
              aria-label='Delete'
            >
              <Trash2 className='size-4 text-destructive' />
            </Button>
          </div>
        </div>
      </CardContent>
      <div>
        {version.documentUrl && (
          <div className='flex items-center gap-2 text-blue-500 hover:underline'>
            <Link className='size-3.5' />
            <a href={version.documentUrl} target='_blank' rel='noopener noreferrer' className='text-sm'>
              See Document
            </a>
          </div>
        )}
      </div>
    </Card>
  );
}
