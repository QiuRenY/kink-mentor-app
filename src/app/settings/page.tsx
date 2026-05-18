'use client';

import { useRouter } from 'next/navigation';
import SettingsPage from '@/components/SettingsPage';

export default function Settings() {
  const router = useRouter();

  return (
    <SettingsPage
      onBack={() => router.push('/')}
      onLogout={() => router.push('/')}
    />
  );
}
