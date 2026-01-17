"use client";
import React, { useEffect, useMemo, useState } from 'react';
import AppShell from '../../components/AppShell';
import { supabase } from '../../lib/supabaseClient';

export default function DiscoverPage() {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    let isMounted = true;
    const fetchVideos = async () => {
      const { data, error } = await supabase
        .from('videos')
        .select('id, title, caption, profiles(username, avatar_url)')
        .order('created_at', { ascending: false })
        .limit(20);

      if (!isMounted) return;
      if (error || !data || data.length === 0) {
        setStatus('Chưa có dữ liệu.');
        return;
      }
      setItems(data);
    };

    fetchVideos();
    return () => {
      isMounted = false;
    };
  }, []);

  const picks = useMemo(() => {
    const lower = query.trim().toLowerCase();
    if (!lower) return items;
    return items.filter((video) => {
      const haystack = `${video.profiles?.username || ''} ${video.caption || ''} ${video.title || ''}`.toLowerCase();
      return haystack.includes(lower);
    });
  }, [query, items]);

  return (
    <AppShell activeTop="for-you" activeBottom="discover">
      <div className="h-full w-full px-4 pt-16 pb-24 text-white">
        <h2 className="text-xl font-bold">Khám phá</h2>
        <p className="text-sm text-gray-300 mt-1">Trend, chủ đề, và gợi ý mới.</p>

        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm kiếm video, tag, user..."
          className="mt-4 w-full h-10 rounded-lg bg-black/40 border border-white/10 px-3 text-sm"
        />

        {status ? (
          <div className="mt-6 text-sm text-gray-300">{status}</div>
        ) : (
          <div className="mt-6 space-y-3">
            {picks.map((video) => (
              <div
                key={video.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10"
              >
                {video.profiles?.avatar_url ? (
                  <img
                    src={video.profiles.avatar_url}
                    alt={video.profiles?.username || 'user'}
                    className="w-10 h-10 rounded-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white/10 border border-white/10" />
                )}
                <div className="flex-1">
                  <div className="font-semibold">
                    {video.profiles?.username ? `@${video.profiles.username}` : 'Chưa đặt tên'}
                  </div>
                  {video.title && <div className="text-xs text-gray-300">{video.title}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
