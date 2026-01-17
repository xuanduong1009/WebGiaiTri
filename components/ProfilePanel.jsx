"use client";
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const ProfilePanel = ({ onSaved }) => {
  const [userId, setUserId] = useState(null);
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        if (isMounted) setStatus('Cần đăng nhập');
        return;
      }
      if (isMounted) setUserId(userData.user.id);

      const { data } = await supabase
        .from('profiles')
        .select('username, display_name, bio')
        .eq('id', userData.user.id)
        .single();

      if (data && isMounted) {
        setUsername(data.username || '');
        setDisplayName(data.display_name || '');
        setBio(data.bio || '');
      }
    };

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSave = async () => {
    if (!userId) {
      setStatus('Cần đăng nhập');
      return;
    }
    setStatus('dang-luu');
    let avatarUrl = '';

    if (avatarFile) {
      const fileExt = avatarFile.name.split('.').pop();
      const filePath = `${userId}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, avatarFile, { cacheControl: '3600', upsert: true });
      if (uploadError) {
        setStatus(uploadError.message);
        return;
      }
      const { data: publicData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      avatarUrl = publicData?.publicUrl || '';
    }

    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      username,
      display_name: displayName,
      bio,
      ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
    });
    if (error) {
      setStatus(error.message);
      return;
    }
    setStatus('ok');
    if (onSaved) {
      onSaved({ username, displayName, bio, avatarUrl });
    }
  };

  return (
    <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
      <div>
        <div className="text-sm font-semibold">Ảnh đại diện</div>
        <input
          type="file"
          accept="image/*"
          onChange={(event) => setAvatarFile(event.target.files?.[0] || null)}
          className="mt-2 w-full text-xs text-gray-300"
        />
      </div>
      <div>
        <div className="text-sm font-semibold">Username</div>
        <input
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className="mt-2 w-full h-10 rounded-lg bg-black/40 border border-white/10 px-3 text-sm"
        />
      </div>
      <div>
        <div className="text-sm font-semibold">Tên hiển thị</div>
        <input
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          className="mt-2 w-full h-10 rounded-lg bg-black/40 border border-white/10 px-3 text-sm"
        />
      </div>
      <div>
        <div className="text-sm font-semibold">Bio</div>
        <input
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          className="mt-2 w-full h-10 rounded-lg bg-black/40 border border-white/10 px-3 text-sm"
        />
      </div>
      <button
        type="button"
        onClick={handleSave}
        className="w-full h-10 rounded-lg bg-neon-purple text-black font-bold"
      >
        Luu ho so
      </button>
      {status && <div className="text-xs text-gray-300">Trạng thái: {status}</div>}
    </div>
  );
};

export default ProfilePanel;
