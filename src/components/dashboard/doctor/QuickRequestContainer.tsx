import React from 'react';
import { getRecentQuickRequestItems } from '@/lib/actions/doctor-actions';
import QuickRequest from './QuickRequest';

export default async function QuickRequestContainer() {
  const recentItems = await getRecentQuickRequestItems();
  
  return <QuickRequest recentItems={recentItems} />;
}
