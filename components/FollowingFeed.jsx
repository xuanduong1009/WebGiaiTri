"use client";
import React, { useEffect, useState } from 'react';
import VideoCard from './VideoCard';
import { supabase } from '../lib/supabaseClient';

const normalizeVideo = (row) => ({
  id: row.id,
  userId: row.user_id,
  username: row.profiles?.username || 'user',
  caption: row.caption || '',
  songName: row.title || 'Unknown',
  likes: row.likes_count ? `${row.likes_count}` : '0',
  comments: row.comments_count ? `${row.comments_count}` : '0',
  url: row.video_url,
  avatar: row.profiles?.avatar_url || 'https://i.pravatar.cc/150?img=1',
  tags: row.tags || [],
});

const FollowingFeed = () => {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchFollowing = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        if (isMounted) setStatus('Cần đăng nhập để xem Following.');
        return;
      }

      const { data: follows, error: followsError } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', userData.user.id);

      if (followsError || !follows || follows.length === 0) {
        if (isMounted) setStatus('Chưa follow ai.');
        return;
      }

      const followingIds = follows.map((row) => row.following_id);
      const { data: videos, error: videosError } = await supabase
        .from('videos')
        .select('id, user_id, title, caption, video_url, profiles(username, avatar_url)')
        .in('user_id', followingIds)
        .order('created_at', { ascending: false })
        .limit(20);

      if (!isMounted) return;
      if (videosError || !videos || videos.length === 0) {
        setStatus('Chưa có video mới.');
        return;
      }
      setItems(videos.map(normalizeVideo));
    };

    fetchFollowing();
    return () => {
      isMounted = false;
    };
  }, []);

  if (status) {
    return (
      <div className="h-full w-full flex items-center justify-center text-white text-lg">
        {status}
      </div>
    );
  }

  return (
    <>
      {items.map((video) => (
        <VideoCard key={video.id} data={video} />
      ))}
    </>
  );
};

export default FollowingFeed;
