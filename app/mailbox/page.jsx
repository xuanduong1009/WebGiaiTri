"use client";
import React, { useEffect, useState } from 'react';
import AppShell from '../../components/AppShell';
import { supabase } from '../../lib/supabaseClient';

export default function MailboxPage() {
  const [status, setStatus] = useState('Đang tải...');

  useEffect(() => {
    let isMounted = true;
    const checkAuth = async () => {
      const { data } = await supabase.auth.getUser();
      if (!isMounted) return;
      if (!data?.user) {
        setStatus('Cần đăng nhập để xem thông báo.');
        return;
      }
      setStatus('Chưa có thông báo.');
    };

    checkAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <AppShell activeTop="for-you" activeBottom="mailbox">
      <div className="h-full w-full px-4 pt-16 pb-24 text-white">
        <h2 className="text-xl font-bold">Hộp thư</h2>
        <p className="text-sm text-gray-300 mt-1">Thông báo mới nhất.</p>
        <div className="mt-6 text-sm text-gray-300">{status}</div>
      </div>
    </AppShell>
  );
}
