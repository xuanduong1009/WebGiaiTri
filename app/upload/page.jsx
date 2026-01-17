"use client";
import React, { useState } from 'react';
import AppShell from '../../components/AppShell';
import { supabase } from '../../lib/supabaseClient';

export default function UploadPage() {
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');

  const handleUpload = async () => {
    setStatus('đang-tải');
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user) {
      setStatus('Cần đăng nhập');
      return;
    }
    if (!file) {
      setStatus('Chọn file video');
      return;
    }

    const fileExt = file.name.split('.').pop();
    const filePath = `${userData.user.id}/${Date.now()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('videos')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) {
      setStatus(uploadError.message);
      return;
    }

    const { data: publicData } = supabase.storage.from('videos').getPublicUrl(filePath);
    const videoUrl = publicData?.publicUrl;
    if (!videoUrl) {
      setStatus('Không lấy được link video');
      return;
    }

    const { error: insertError } = await supabase.from('videos').insert({
      user_id: userData.user.id,
      title,
      caption,
      video_url: videoUrl,
    });

    if (insertError) {
      setStatus(insertError.message);
      return;
    }

    setStatus('ok');
    setTitle('');
    setCaption('');
    setFile(null);
  };

  return (
    <AppShell activeTop="for-you" activeBottom="upload">
      <div className="h-full w-full px-4 pt-16 pb-24 text-white">
        <h2 className="text-xl font-bold">Tạo video mới</h2>
        <p className="text-sm text-gray-300 mt-1">Tải file, thêm mô tả và chọn nhạc.</p>

        <div className="mt-6 space-y-4">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="text-sm font-semibold">Tải video</div>
            <input
              type="file"
              accept="video/*"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              className="mt-2 w-full text-xs text-gray-300"
            />
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
            <div>
              <div className="text-sm font-semibold">Mô tả</div>
              <input
                value={caption}
                onChange={(event) => setCaption(event.target.value)}
                className="mt-2 w-full h-10 rounded-lg bg-black/40 border border-white/10 px-3 text-sm"
              />
            </div>
            <div>
              <div className="text-sm font-semibold">Âm thanh</div>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-2 w-full h-10 rounded-lg bg-black/40 border border-white/10 px-3 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={handleUpload}
              className="w-full h-10 rounded-lg bg-neon-purple text-black font-bold"
            >
              Đăng tải
            </button>
            {status && (
              <div className="text-xs text-gray-300">Trạng thái: {status}</div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
