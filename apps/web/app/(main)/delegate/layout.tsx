import { AppSidebar } from '@/components/AppSidebar';
import RoleWrapper from '@/components/RoleWrapper';
import { UserRoleEnum } from '@repo/shared-types/enums';
import React from 'react';

const DelegateUserLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <RoleWrapper roles={[UserRoleEnum.DELEGATE]}>
      <AppSidebar>{children}</AppSidebar>
    </RoleWrapper>
  );
};

export default DelegateUserLayout;
