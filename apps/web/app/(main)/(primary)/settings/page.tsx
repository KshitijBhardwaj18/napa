import { Metadata } from 'next';
import SettingsComponent from '@/components/settings/SettingsComponent';

export const metadata: Metadata = {
  title: 'Settings | Sentinel',
  description: 'Settings | Sentinel',
};

const SettingsPage = () => {
  return <SettingsComponent />;
};

export default SettingsPage;
