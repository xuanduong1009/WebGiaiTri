"use client";
import React, { useEffect, useRef, useState } from 'react';
import { Heart, MessageCircle, Share2, Music, Volume2, VolumeX } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const VideoCard = ({ data }) => {
  const videoRef = useRef(null);
  const cardRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followStatus, setFollowStatus] = useState('');

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsUserPaused(true);
    } else {
      const playPromise = videoRef.current.play();
      if (playPromise) {
        playPromise.catch(() => {});
      }
      setIsUserPaused(false);
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const { currentTime, duration } = videoRef.current;
    setProgress(duration ? (currentTime / duration) * 100 : 0);
  };

  useEffect(() => {
    const cardEl = cardRef.current;
    const videoEl = videoRef.current;
    if (!cardEl || !videoEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isUserPaused) {
          const playPromise = videoEl.play();
          if (playPromise) {
            playPromise.catch(() => {});
          }
          setIsPlaying(true);
        } else {
          videoEl.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.6 }
    );

    observer.observe(cardEl);
    return () => observer.disconnect();
  }, [isUserPaused]);

  useEffect(() => {
    let isMounted = true;
    const checkFollow = async () => {
      if (!data.userId) return;
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user || userData.user.id === data.userId) return;

      const { data: followRow } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', userData.user.id)
        .eq('following_id', data.userId)
        .maybeSingle();

      if (isMounted) {
        setIsFollowing(!!followRow);
      }
    };

    checkFollow();
    return () => {
      isMounted = false;
    };
  }, [data.userId]);

  const handleFollow = async () => {
    if (!data.userId) return;
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user || userData.user.id === data.userId) {
      setFollowStatus('Cần đăng nhập');
      return;
    }

    if (isFollowing) {
      await supabase
        .from('follows')
        .delete()
        .eq('follower_id', userData.user.id)
        .eq('following_id', data.userId);
      setIsFollowing(false);
      return;
    }

    await supabase.from('follows').insert({
      follower_id: userData.user.id,
      following_id: data.userId,
    });
    setIsFollowing(true);
  };

  return (
    <div ref={cardRef} className="relative w-full h-full snap-start bg-deep-dark overflow-hidden flex-shrink-0">
      <video
        ref={videoRef}
        className="w-full h-full object-cover cursor-pointer"
        src={data.url}
        loop
        muted={isMuted}
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onDoubleClick={() => setIsLiked(true)}
        onTimeUpdate={handleTimeUpdate}
      />
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20">
          <div className="w-16 h-16 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm">
            <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[20px] border-l-white border-b-[10px] border-b-transparent ml-1"></div>
          </div>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90 pointer-events-none" />
      <div className="absolute bottom-20 right-4 flex flex-col items-center gap-6 z-20">
        <div className="relative group cursor-pointer" onClick={handleFollow}>
          <div className="w-12 h-12 rounded-full border-2 border-white p-0.5 overflow-hidden">
            <img
              src={data.avatar}
              alt="User"
              className="w-full h-full object-cover rounded-full"
              loading="lazy"
            />
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-neon-purple w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {isFollowing ? '✓' : '+'}
          </div>
        </div>
        <button
          type="button"
          className="flex flex-col items-center gap-1 cursor-pointer"
          onClick={() => setIsLiked(!isLiked)}
          aria-pressed={isLiked}
        >
          <div className={`p-2 rounded-full transition-all ${isLiked ? 'text-red-500' : 'text-white'}`}>
            <Heart size={32} fill={isLiked ? "currentColor" : "none"} />
          </div>
          <span className="text-white text-xs font-semibold">{data.likes}</span>
        </button>
        <div className="flex flex-col items-center gap-1 cursor-pointer">
          <div className="p-2 rounded-full text-white"><MessageCircle size={32} /></div>
          <span className="text-white text-xs font-semibold">{data.comments}</span>
        </div>
        <div className="flex flex-col items-center gap-1 cursor-pointer">
          <div className="p-2 rounded-full text-white"><Share2 size={32} /></div>
          <span className="text-white text-xs font-semibold">Share</span>
        </div>
        <button
          type="button"
          className="flex flex-col items-center gap-1 cursor-pointer"
          onClick={toggleMute}
          aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        >
          <div className="p-2 rounded-full text-white">
            {isMuted ? <VolumeX size={28} /> : <Volume2 size={28} />}
          </div>
          <span className="text-white text-xs font-semibold">{isMuted ? 'Tắt tiếng' : 'Bật tiếng'}</span>
        </button>
        <div className="mt-2 animate-spin-slow">
          <div className="w-10 h-10 bg-gray-800 rounded-full border-4 border-gray-900 flex items-center justify-center bg-gradient-to-tr from-neon-purple to-dark-purple">
            <Music size={16} className="text-white" />
          </div>
        </div>
      </div>
      <div className="absolute bottom-24 left-4 right-16 z-20 text-white">
        <h3 className="font-bold text-lg mb-1 hover:underline cursor-pointer">@{data.username}</h3>
        <p className="text-sm mb-3 line-clamp-2 text-gray-200">
          {data.caption}{' '}
          <span className="font-bold text-neon-purple">
            {data.tags?.map((tag) => `#${tag}`).join(' ')}
          </span>
        </p>
        <div className="flex items-center gap-2 opacity-90">
          <Music size={14} />
          <div className="text-sm overflow-hidden w-1/2">
            <p className="whitespace-nowrap animate-marquee">{data.songName} - Âm thanh gốc</p>
          </div>
        </div>
      </div>
      <div className="absolute left-0 right-0 bottom-16 h-1 bg-white/10">
        <div className="h-full bg-neon-purple transition-all" style={{ width: `${progress}%` }} />
      </div>
      {followStatus && (
        <div className="absolute bottom-14 left-4 text-xs text-gray-200">{followStatus}</div>
      )}
    </div>
  );
};

export default VideoCard;
