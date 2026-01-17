"use client";
import React, { useState } from 'react';
import AppShell from '../../components/AppShell';
import { supabase } from '../../lib/supabaseClient';

export default function LogoutPage() {
  const [status, setStatus] = useState('');

  const handleLogout = async () => {
    setStatus('dang-dang-xuat');
    const { error } = await supabase.auth.signOut();
    if (error) {
      setStatus(error.message);
      return;
    }
    setStatus('ok');
  };

  return (
    <AppShell activeTop="for-you" activeBottom="profile">
      <div className="h-full w-full px-4 pt-16 pb-24 text-white">
        <h2 className="text-xl font-bold">Đăng xuất</h2>
        <p className="text-sm text-gray-300 mt-1">Thoát tài khoản hiện tại.</p>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 w-full h-10 rounded-lg bg-neon-purple text-black font-bold"
        >
          Đăng xuất
        </button>
        {status && (
          <div className="text-xs text-gray-300 mt-3">Trạng thái: {status}</div>
        )}
      </div>
    </AppShell>
  );
}
