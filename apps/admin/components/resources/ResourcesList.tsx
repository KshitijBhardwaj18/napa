'use client';

import React from 'react';
import { Card, CardContent } from '@repo/ui/components/card';
import { Button } from '@repo/ui/components/button';
import { BookOpen, FileWarning, Pencil, Trash2 } from 'lucide-react';
import { ResourceType } from '@repo/shared-types/types';
import { useResources, useDeleteResource } from '@/queries';
import EmptyMessage from '@/components/general/EmptyMessage';
import { DataLoader } from '@/components/general/DataLoader';
import { CustomAlertDialog } from '@/components/general/CustomAlertDialog';
import { RESOURCE_CATEGORIES } from '@repo/shared-types/constants';

interface ResourcesListProps {
  selectedResource: ResourceType | null;
  onSelectResource: (resource: ResourceType) => void;
  handleClose: () => void;
  setIsCreateUpdateDialogOpen: (open: boolean) => void;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (open: boolean) => void;
}

export function ResourcesList({
  selectedResource,
  onSelectResource,
  handleClose,
  isDeleteDialogOpen,
  setIsCreateUpdateDialogOpen,
  setIsDeleteDialogOpen,
}: ResourcesListProps) {
  const { data: resources, isLoading, error } = useResources();
  const { mutate: deleteResource, isPending: isDeleting } = useDeleteResource();

  const handleDeleteConfirm = () => {
    if (!selectedResource) return;
    deleteResource(selectedResource.id, {
      onSuccess: () => handleClose(),
    });
  };

  if (isLoading) return <DataLoader />;
  if (error) {
    return (
      <EmptyMessage
        message={error instanceof Error ? error.message : 'Failed to load resources'}
        description='Please try again later.'
        icon={<FileWarning className='size-10 text-muted-foreground' />}
      />
    );
  }
  if (!resources?.length) {
    return (
      <EmptyMessage
        message='No resources found'
        description="You don't have any resources yet. Add a new resource to get started."
        icon={<BookOpen className='size-10 text-muted-foreground' />}
      />
    );
  }

  const categoryLabel = (value: string) => RESOURCE_CATEGORIES.find((c) => c.value === value)?.label ?? value;

  return (
    <>
      <div className='space-y-3'>
        {resources.map((resource) => (
          <Card key={resource.id} className='p-3 shadow-none'>
            <CardContent className='flex items-center justify-between p-0'>
              <div className='flex flex-col gap-1'>
                <p className='font-medium truncate'>{resource.title}</p>
                <p className='text-sm text-muted-foreground'>{resource.description}</p>
                <p className='text-sm text-muted-foreground'>
                  {categoryLabel(resource.category)} · {resource.timeToRead} min read
                </p>
              </div>
              <div className='flex items-center'>
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={() => {
                    setIsCreateUpdateDialogOpen(true);
                    onSelectResource(resource);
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
                    onSelectResource(resource);
                  }}
                  aria-label='Delete'
                >
                  <Trash2 className='size-4 text-destructive' />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <CustomAlertDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleClose}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
        title={`Delete Resource ?`}
        description={`Are you sure you want to delete "${selectedResource?.title}" ? This action cannot be undone. This will remove the resource from the system.`}
        cancelText='Cancel'
        confirmText='Delete'
      />
    </>
  );
}
