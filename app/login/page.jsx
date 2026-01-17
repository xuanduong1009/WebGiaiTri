"use client";
import React, { useEffect, useState } from 'react';
import AppShell from '../../components/AppShell';
import { supabase } from '../../lib/supabaseClient';

const formatAuthError = (error) => {
  if (!error?.message) return 'Đăng nhập thất bại.';
  if (error.message.includes('Email not confirmed')) {
    return 'Email chưa xác nhận. Vào email để kích hoạt.';
  }
  if (error.message.includes('Invalid login credentials')) {
    return 'Sai email hoặc mật khẩu.';
  }
  return error.message;
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionEmail, setSessionEmail] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (isMounted) {
        setSessionEmail(data?.session?.user?.email || '');
      }
    };
    loadSession();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user?.email || '');
    });
    return () => {
      isMounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setStatus('Nhập email và mật khẩu.');
      return;
    }
    setIsLoading(true);
    setStatus('đang-đăng-nhập');
    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error) {
      setStatus(formatAuthError(error));
      setIsLoading(false);
      return;
    }
    setStatus('ok');
    setIsLoading(false);
    window.location.href = '/profile';
  };

  return (
    <AppShell activeTop="for-you" activeBottom="profile">
      <div className="h-full w-full px-4 pt-16 pb-24 text-white">
        <h2 className="text-xl font-bold">Đăng nhập</h2>
        <p className="text-sm text-gray-300 mt-1">Sử dụng email và mật khẩu.</p>

        {sessionEmail && (
          <div className="mt-4 text-xs text-gray-300">
            Đã đăng nhập: {sessionEmail}. <a className="underline" href="/profile">Mở hồ sơ</a>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-semibold">Email</label>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full h-10 rounded-lg bg-black/40 border border-white/10 px-3 text-sm"
              type="email"
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold">Mật khẩu</label>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full h-10 rounded-lg bg-black/40 border border-white/10 px-3 text-sm"
              type="password"
              minLength={6}
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 rounded-lg bg-neon-purple text-black font-bold disabled:opacity-60"
          >
            {isLoading ? 'Đang xử lý...' : 'Đăng nhập'}
          </button>
          <a className="block text-xs text-gray-300 underline" href="/register">
            Chưa có tài khoản? Đăng ký
          </a>
          {status && (
            <div className="text-xs text-gray-300">Trạng thái: {status}</div>
          )}
        </form>
      </div>
    </AppShell>
  );
}
