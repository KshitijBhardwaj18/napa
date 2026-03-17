import { AppSidebar } from '@/components/AppSidebar';
import RoleWrapper from '@/components/RoleWrapper';
import { UserRoleEnum } from '@repo/shared-types/enums';
import React from 'react';

const PrimaryUserLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <RoleWrapper roles={[UserRoleEnum.PRIMARY]}>
      <AppSidebar>{children}</AppSidebar>
    </RoleWrapper>
  );
};

export default PrimaryUserLayout;
