import React from 'react';
import AppShell from '../../components/AppShell';
import FollowingFeed from '../../components/FollowingFeed';

export default function FollowingPage() {
  return (
    <AppShell activeTop="following" activeBottom="home">
      <FollowingFeed />
    </AppShell>
  );
}
