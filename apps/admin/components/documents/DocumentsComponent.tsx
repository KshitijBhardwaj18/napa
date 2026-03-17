'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Button } from '@repo/ui/components/button';
import { PlusCircle } from 'lucide-react';
import { DocumentVersionsList } from './DocumentVersionsList';
import { CreateUpdateDocumentVersionDialog } from './CreateUpdateDocumentVersionDialog';
import { DOCUMENTS } from '@repo/shared-types/constants';
import { DocumentVersionType } from '@repo/shared-types/types';

export default function DocumentsComponent() {
  const [isCreateUpdateDialogOpen, setIsCreateUpdateDialogOpen] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<DocumentVersionType | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleClose = () => {
    setIsCreateUpdateDialogOpen(false);
    setIsDeleteDialogOpen(false);
    setSelectedVersion(null);
  };

  return (
    <div className='space-y-4'>
      <Card className='py-2! px-4! gap-2 shadow-none'>
        <p>
          Terms and Conditions:{' '}
          <a href={DOCUMENTS.TERMS_AND_CONDITIONS} target='_blank' className='underline text-blue-500'>
            {DOCUMENTS.TERMS_AND_CONDITIONS}
          </a>
        </p>
        <p>
          Privacy Policy:{' '}
          <a href={DOCUMENTS.PRIVACY_POLICY} target='_blank' className='underline text-blue-500'>
            {DOCUMENTS.PRIVACY_POLICY}
          </a>
        </p>
      </Card>
      <Card className='gap-3'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <CardTitle>Document Management</CardTitle>
            <Button
              onClick={() => {
                setIsCreateUpdateDialogOpen(true);
                setSelectedVersion(null);
              }}
            >
              <PlusCircle className='size-4' />
              Create New Version
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <DocumentVersionsList
            selectedVersion={selectedVersion}
            onSelectVersion={setSelectedVersion}
            handleClose={handleClose}
            isDeleteDialogOpen={isDeleteDialogOpen}
            setIsCreateUpdateDialogOpen={setIsCreateUpdateDialogOpen}
            setIsDeleteDialogOpen={setIsDeleteDialogOpen}
          />
        </CardContent>
      </Card>

      <CreateUpdateDocumentVersionDialog
        open={isCreateUpdateDialogOpen}
        onOpenChange={(open) => !open && handleClose()}
        documentVersion={selectedVersion}
      />
    </div>
  );
}
