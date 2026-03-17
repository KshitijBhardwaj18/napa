'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import WidgetButton from './WidgetButton';
import AssistantWidgetSheet from './AssistantWidgetSheet';
import AITermsGuard from '../AITermsGuard';

const AssistantWidget = ({ isDraggable = false }: { isDraggable?: boolean }) => {
  const auth = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const isLimitedViewDelegate = auth.delegate?.permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW;
  const isSamePage = pathname.includes('/ai-assistant');

  if (isLimitedViewDelegate || isSamePage) return null;

  return (
    <div>
      <WidgetButton isDraggable={isDraggable} onOpenChange={setIsOpen} />
      {isOpen && (
        <AITermsGuard>
          <AssistantWidgetSheet isOpen={isOpen} onOpenChange={setIsOpen} />
        </AITermsGuard>
      )}
    </div>
  );
};

export default AssistantWidget;
