import React from 'react';
import Link from 'next/link';

const getTopClassName = (isActive) =>
  `cursor-pointer ${isActive ? 'border-b-2 border-neon-purple pb-1 text-white' : 'opacity-60 text-white'}`;

const getBottomClassName = (isActive) =>
  `flex flex-col items-center gap-1 cursor-pointer ${isActive ? 'text-white' : 'opacity-50 text-white'}`;

const AppShell = ({ children, activeTop, activeBottom }) => {
  return (
    <main className="flex justify-center bg-black h-screen w-full overflow-hidden">
      <div className="w-full md:w-[450px] h-full bg-deep-dark relative shadow-2xl shadow-neon-purple/20 flex flex-col">
        <div className="absolute top-0 left-0 right-0 z-50 flex justify-center items-center pt-4 pb-2 bg-gradient-to-b from-black/60 to-transparent text-white font-bold text-lg gap-6">
          <Link
            href="/following"
            className={getTopClassName(activeTop === 'following')}
            aria-current={activeTop === 'following' ? 'page' : undefined}
          >
            Đang Follow
          </Link>
          <Link
            href="/"
            className={getTopClassName(activeTop === 'for-you')}
            aria-current={activeTop === 'for-you' ? 'page' : undefined}
          >
            Dành cho bạn
          </Link>
        </div>
        <div className="flex-1 w-full h-full overflow-y-scroll snap-y snap-mandatory scroll-smooth no-scrollbar">
          {children}
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-black border-t border-gray-800 flex justify-around items-center text-white z-50">
          <Link
            href="/"
            className={getBottomClassName(activeBottom === 'home')}
            aria-current={activeBottom === 'home' ? 'page' : undefined}
          >
            <span className="text-xs font-bold">Trang chủ</span>
          </Link>
          <Link
            href="/discover"
            className={getBottomClassName(activeBottom === 'discover')}
            aria-current={activeBottom === 'discover' ? 'page' : undefined}
          >
            <span className="text-xs font-bold">Khám phá</span>
          </Link>
          <Link
            href="/upload"
            className="w-12 h-8 bg-gradient-to-r from-cyan-500 to-neon-purple rounded-lg flex items-center justify-center cursor-pointer hover:scale-105 transition"
            aria-label="Tạo mới"
          >
            <span className="text-black font-bold text-xl">+</span>
          </Link>
          <Link
            href="/mailbox"
            className={getBottomClassName(activeBottom === 'mailbox')}
            aria-current={activeBottom === 'mailbox' ? 'page' : undefined}
          >
            <span className="text-xs font-bold">Hộp thư</span>
          </Link>
          <Link
            href="/profile"
            className={getBottomClassName(activeBottom === 'profile')}
            aria-current={activeBottom === 'profile' ? 'page' : undefined}
          >
            <span className="text-xs font-bold">Hồ sơ</span>
          </Link>
        </div>
      </div>
    </main>
  );
};

export default AppShell;
