import React from 'react';
import AppShell from '../components/AppShell';
import VideoFeed from '../components/VideoFeed';

export default function Home() {
  return (
    <AppShell activeTop="for-you" activeBottom="home">
      <VideoFeed />
    </AppShell>
  );
}
