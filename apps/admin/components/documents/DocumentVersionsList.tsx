'use client';

import React from 'react';
import { useDocumentVersions, useDeleteDocumentVersion } from '@/queries';
import { DocumentVersionListItem } from './DocumentVersionListItem';
import EmptyMessage from '@/components/general/EmptyMessage';
import { DocumentTypeEnum } from '@repo/shared-types/enums';
import { DataLoader } from '../general/DataLoader';
import { DocumentVersionType } from '@repo/shared-types/types';
import { CustomAlertDialog } from '@/components/general/CustomAlertDialog';

interface DocumentVersionsListProps {
  documentType?: DocumentTypeEnum;
  selectedVersion: DocumentVersionType | null;
  onSelectVersion: (version: DocumentVersionType) => void;
  handleClose: () => void;
  setIsCreateUpdateDialogOpen: (open: boolean) => void;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (open: boolean) => void;
}

export function DocumentVersionsList({
  documentType,
  selectedVersion,
  onSelectVersion,
  handleClose,
  setIsCreateUpdateDialogOpen,
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
}: DocumentVersionsListProps) {
  const { data: versions, isLoading, error } = useDocumentVersions(documentType);
  const { mutate: deleteDocumentVersion, isPending: isDeleting } = useDeleteDocumentVersion();

  const latestVersionByType = versions?.reduce(
    (acc, current) => {
      const existing = acc[current.documentType];
      if (!existing || current.version > existing.version) {
        acc[current.documentType] = current;
      }
      return acc;
    },
    {} as Record<DocumentTypeEnum, (typeof versions)[number]>,
  );

  const handleDeleteConfirm = () => {
    if (!selectedVersion) return;
    deleteDocumentVersion(selectedVersion.id, {
      onSuccess: () => handleClose(),
    });
  };

  if (isLoading) {
    return <DataLoader />;
  }

  if (error) {
    return <EmptyMessage message={error instanceof Error ? error.message : 'Failed to load document versions'} />;
  }

  if (!versions || versions.length === 0) {
    return <EmptyMessage message='No document versions found' />;
  }

  return (
    <>
      <div className='space-y-3'>
        {versions.map((version, index) => {
          const isLatestVersion = version.version === latestVersionByType?.[version.documentType]?.version;
          return (
            <DocumentVersionListItem
              key={`${version.documentType}-${version.version}-${index}`}
              version={version}
              isLatestVersion={isLatestVersion}
              onSelectVersion={onSelectVersion}
              setIsCreateUpdateDialogOpen={setIsCreateUpdateDialogOpen}
              setIsDeleteDialogOpen={setIsDeleteDialogOpen}
            />
          );
        })}
      </div>

      <CustomAlertDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleClose}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
        title='Delete Document Version?'
        description={`Are you sure you want to delete "${selectedVersion?.documentType} V${selectedVersion?.version}"? This action cannot be undone. This will remove the document version from the system.`}
        cancelText='Cancel'
        confirmText='Delete'
      />
    </>
  );
}
