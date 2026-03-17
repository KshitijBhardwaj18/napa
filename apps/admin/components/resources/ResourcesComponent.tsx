'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Button } from '@repo/ui/components/button';
import { PlusCircle } from 'lucide-react';
import { ResourcesList } from './ResourcesList';
import { ResourceType } from '@repo/shared-types/types';
import CreateUpdateResourceDialog from './CreateUpdateResourceDialog';

export default function ResourcesComponent() {
  const [isCreateUpdateOpen, setIsCreateUpdateOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<ResourceType | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleClose = () => {
    setIsCreateUpdateOpen(false);
    setIsDeleteDialogOpen(false);
    setSelectedResource(null);
  };

  return (
    <div className='space-y-4'>
      <Card className='gap-3'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle>Resource Management</CardTitle>
            <Button
              onClick={() => {
                setIsCreateUpdateOpen(true);
                setSelectedResource(null);
              }}
            >
              <PlusCircle className='size-4' />
              Add Resource
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ResourcesList
            selectedResource={selectedResource}
            onSelectResource={setSelectedResource}
            handleClose={handleClose}
            isDeleteDialogOpen={isDeleteDialogOpen}
            setIsCreateUpdateDialogOpen={setIsCreateUpdateOpen}
            setIsDeleteDialogOpen={setIsDeleteDialogOpen}
          />
        </CardContent>
      </Card>
      <CreateUpdateResourceDialog isOpen={isCreateUpdateOpen} onClose={handleClose} resource={selectedResource} />
    </div>
  );
}
