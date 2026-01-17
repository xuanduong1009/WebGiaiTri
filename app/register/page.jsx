"use client";
import React, { useEffect, useState } from 'react';
import AppShell from '../../components/AppShell';
import { supabase } from '../../lib/supabaseClient';

const formatAuthError = (error) => {
  if (!error?.message) return 'Đăng ký thất bại.';
  if (error.message.includes('User already registered')) {
    return 'Email đã tồn tại. Hãy đăng nhập.';
  }
  if (error.message.includes('Password should be at least')) {
    return 'Mật khẩu tối thiểu 6 ký tự.';
  }
  return error.message;
};

export default function RegisterPage() {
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

  const handleRegister = async (event) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setStatus('Nhập email và mật khẩu.');
      return;
    }
    if (password.length < 6) {
      setStatus('Mật khẩu tối thiểu 6 ký tự.');
      return;
    }
    setIsLoading(true);
    setStatus('đang-đăng-ký');
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/profile`,
      },
    });
    if (error) {
      setStatus(formatAuthError(error));
      setIsLoading(false);
      return;
    }
    if (!data?.session) {
      setStatus('Đã gửi email xác nhận. Vào email để kích hoạt.');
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
        <h2 className="text-xl font-bold">Đăng ký</h2>
        <p className="text-sm text-gray-300 mt-1">Tạo tài khoản mới.</p>

        {sessionEmail && (
          <div className="mt-4 text-xs text-gray-300">
            Đã đăng nhập: {sessionEmail}. <a className="underline" href="/profile">Mở hồ sơ</a>
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-6 space-y-4">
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
            {isLoading ? 'Đang xử lý...' : 'Đăng ký'}
          </button>
          <a className="block text-xs text-gray-300 underline" href="/login">
            Đã có tài khoản? Đăng nhập
          </a>
          {status && (
            <div className="text-xs text-gray-300">Trạng thái: {status}</div>
          )}
        </form>
      </div>
    </AppShell>
  );
}
