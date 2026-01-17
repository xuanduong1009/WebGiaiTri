"use client";
import React, { useEffect, useState } from 'react';
import AppShell from '../../components/AppShell';
import ProfilePanel from '../../components/ProfilePanel';
import { supabase } from '../../lib/supabaseClient';

export default function ProfilePage() {
  const [isAuthed, setIsAuthed] = useState(false);
  const [profile, setProfile] = useState({
    username: '',
    displayName: '',
    bio: '',
    avatarUrl: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({ following: 0, followers: 0, likes: 0 });
  const [videos, setVideos] = useState([]);
  const [status, setStatus] = useState('');
  const [emailPrefix, setEmailPrefix] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data?.user) {
        if (isMounted) setIsAuthed(false);
        return;
      }
      if (isMounted) setIsAuthed(true);
      if (isMounted) {
        setEmailPrefix(data.user.email ? data.user.email.split('@')[0] : '');
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('username, display_name, bio, avatar_url')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profileData && isMounted) {
        setProfile({
          username: profileData.username || data.user.email?.split('@')[0] || '',
          displayName: profileData.display_name || '',
          bio: profileData.bio || '',
          avatarUrl: profileData.avatar_url || '',
        });
      }

      const { count: followingCount } = await supabase
        .from('follows')
        .select('follower_id', { count: 'exact', head: true })
        .eq('follower_id', data.user.id);

      const { count: followersCount } = await supabase
        .from('follows')
        .select('following_id', { count: 'exact', head: true })
        .eq('following_id', data.user.id);

      const { data: userVideos } = await supabase
        .from('videos')
        .select('id, thumbnail_url, video_url')
        .eq('user_id', data.user.id)
        .order('created_at', { ascending: false });

      let likesCount = 0;
      if (userVideos && userVideos.length > 0) {
        const videoIds = userVideos.map((video) => video.id);
        const { count } = await supabase
          .from('likes')
          .select('video_id', { count: 'exact', head: true })
          .in('video_id', videoIds);
        likesCount = count || 0;
      }

      if (isMounted) {
        setStats({
          following: followingCount || 0,
          followers: followersCount || 0,
          likes: likesCount,
        });
        setVideos(userVideos || []);
        setStatus('');
      }
    };
    loadProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <AppShell activeTop="for-you" activeBottom="profile">
      <div className="h-full w-full px-4 pt-16 pb-24 text-white">
        {!isAuthed ? (
          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <div className="text-lg font-bold">Đăng nhập để tiếp tục</div>
            <div className="text-sm text-gray-300 mt-1">
              Bạn cần tài khoản để tạo hồ sơ và đăng video.
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a
                href="/login"
                className="h-10 rounded-lg bg-neon-purple text-black font-bold flex items-center justify-center"
              >
                Đăng nhập
              </a>
              <a
                href="/register"
                className="h-10 rounded-lg bg-white/10 border border-white/10 font-bold flex items-center justify-center"
              >
                Đăng ký
              </a>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt="profile"
                  className="w-16 h-16 rounded-full border-2 border-white/70 object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="w-16 h-16 rounded-full border-2 border-white/20 bg-white/5" />
              )}
              <div>
                <div className="text-lg font-bold">@{profile.username}</div>
                <div className="text-xs text-gray-300">
                  {profile.displayName || (emailPrefix ? `Email: ${emailPrefix}` : '')}
                </div>
                {profile.bio && <div className="text-xs text-gray-400">Bio: {profile.bio}</div>}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className="mt-4 h-9 px-4 rounded-lg bg-white/10 border border-white/10 text-xs font-semibold"
            >
              {isEditing ? 'Đóng chỉnh sửa' : 'Chỉnh sửa hồ sơ'}
            </button>

            {isEditing && (
              <ProfilePanel
                onSaved={(saved) =>
                  setProfile((prev) => ({
                    ...prev,
                    username: saved.username || prev.username,
                    displayName: saved.displayName || prev.displayName,
                    bio: saved.bio || prev.bio,
                    avatarUrl: saved.avatarUrl || prev.avatarUrl,
                  }))
                }
              />
            )}

            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="text-sm font-bold">{stats.following}</div>
                <div className="text-xs text-gray-400">Following</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="text-sm font-bold">{stats.followers}</div>
                <div className="text-xs text-gray-400">Followers</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="text-sm font-bold">{stats.likes}</div>
                <div className="text-xs text-gray-400">Likes</div>
              </div>
            </div>

            <div className="mt-6">
              <div className="text-sm font-semibold mb-2">Video đã đăng</div>
              {status && <div className="text-xs text-gray-300">{status}</div>}
              {!status && videos.length === 0 && (
                <div className="text-xs text-gray-300">Chưa có video.</div>
              )}
              {videos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {videos.map((video) => (
                    <div
                      key={video.id}
                      className="aspect-[3/4] rounded-lg bg-white/5 border border-white/10 overflow-hidden"
                    >
                      {video.thumbnail_url && (
                        <img
                          src={video.thumbnail_url}
                          alt="thumb"
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <a
              href="/logout"
              className="mt-6 h-10 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center text-xs font-semibold"
            >
              Đăng xuất
            </a>
          </>
        )}
      </div>
    </AppShell>
  );
}
