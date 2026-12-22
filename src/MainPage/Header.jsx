import { HeaderAvatar } from './Components/Avatar';
import Sidebar from './SideBar/SideBar';
import NotificationPanel from '../NotificationPanel/Notification';
import { useEffect, useState, useCallback } from 'react';
import Zoom from 'react-medium-image-zoom';
import 'react-medium-image-zoom/dist/styles.css';
import { NavLink } from 'react-router-dom';

// Modern, ultra-light initials helper
const getInitials = (name) =>
  name
    ?.trim()
    .split(' ')
    .map(n => n[0] || '')
    .join('')
    .toUpperCase();

// --- Mobile-Optimized Shimmer Components ---
const ShimmerText = () => (
  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse"></div>
);

const ShimmerAvatar = () => (
  <div className="h-9 w-9 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse"></div>
);

const CACHE_TTL_MS = 5 * 60 * 1000;

const usePersistentFetch = (url, storageKey) => {
  const tsKey = `${storageKey}_ts`;

  const [state, setState] = useState(() => {
    try {
      const cached = localStorage.getItem(storageKey);
      if (cached) {
        return { data: JSON.parse(cached), loading: false, error: null };
      }
    } catch (e) {
      console.warn('Error reading from localStorage', e);
    }
    return { data: null, loading: true, error: null };
  });

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    try {
      const ts = Number(localStorage.getItem(tsKey) || 0);
      const cached = localStorage.getItem(storageKey);
      if (cached && ts > 0 && Date.now() - ts < CACHE_TTL_MS) {
        return () => controller.abort();
      }
    } catch {
      // Proceed to fetch if localStorage is unavailable
    }

    const fetchData = async () => {
      try {
        const response = await fetch(url, {
          method: "GET",
          credentials: "include",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const result = await response.json();
        if (isMounted) {
          try {
            localStorage.setItem(storageKey, JSON.stringify(result));
            localStorage.setItem(tsKey, String(Date.now()));
          } catch {
            // Ignore storage quota or private mode errors
          }
          setState(prev => {
            const isDataDifferent = JSON.stringify(prev.data) !== JSON.stringify(result);
            if (isDataDifferent || prev.loading || prev.error) {
              return { data: result, loading: false, error: null };
            }
            return prev;
          });
        }
      } catch (err) {
        if (isMounted && err.name !== 'AbortError') {
          setState(prev => ({ ...prev, error: prev.data ? null : err, loading: false }));
        }
      }
    };
    fetchData();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [url, storageKey, tsKey]);

  return state;
};

function Header() {
  const { data: userData, loading: userLoading } = usePersistentFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/auth/getuser`,
    'header_auth_user'
  );

  const { data: showProfileData } = usePersistentFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/profile/getprofile`,
    'header_user_profile'
  );

  const { data: chapterNameData, loading: chapterLoading } = usePersistentFetch(
    `${import.meta.env.VITE_BACKEND_SERVER}/dashboard/getchapteroverview`,
    'header_chapter_overview'
  );

  const url = showProfileData?.profile_image_url || null;
  const currentChapterName = chapterNameData?.chapterName || "Chapter";

  return (
    <header
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.15rem)',
        paddingBottom: '0.15rem',
        minHeight: 'calc(50px + env(safe-area-inset-top, 0px))',
      }}
      className="
        relative z-[100]
        bg-white dark:bg-gray-900
        text-gray-900 dark:text-gray-100
        flex justify-between items-center 
        transition-all duration-300
        px-3 sm:px-4 border-b border-gray-200/80 dark:border-gray-800
        shadow-sm
      "
    >
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        <Sidebar />

        <div className="relative shrink-0">
           <img
             src="/assets/logo.webp"
             alt="logo"
             className="w-[32px] h-[32px] sm:w-[36px] sm:h-[36px] object-contain rounded-full"
             onError={(e) => {
               if (e.currentTarget.src.includes("/assets/logo.webp")) {
                 e.currentTarget.src = "/logo.webp";
               }
             }}
           />
        </div>

        <NavLink to={'/dashboard'} className="flex flex-col min-w-0">
          <h1 className="text-[12px] sm:text-[13px] font-black tracking-tight text-gray-900 dark:text-white leading-tight">
            SIB APP
          </h1>
          <span className="text-[8px] sm:text-[8.5px] font-black text-amber-500 uppercase tracking-[0.18em] leading-none mt-0.5">
            Official
          </span>
        </NavLink>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Chapter Name / Loading */}
        <div className="flex flex-col items-end text-right">
          <span className="text-[9px] sm:text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest leading-none mb-0.5">
            Chapter
          </span>
          {chapterLoading ? (
             <ShimmerText /> 
          ) : (
            <span className="text-[11px] sm:text-[12px] font-bold text-gray-800 dark:text-gray-200">
              {getInitials(currentChapterName)}
            </span>
          )}
        </div>

        {/* Notifications & Avatar */}
        <div className="flex items-center gap-1.5 sm:gap-2 pl-2 sm:pl-3 border-l border-gray-200/80 dark:border-gray-800">
          <NotificationPanel />

          <div className="flex-shrink-0 ml-1">
            {userLoading ? (
              <ShimmerAvatar />
            ) : userData ? (
              <HeaderAvatar
                src={url}
                initials={getInitials(userData.username)}
                Name={userData.username}
                status={userData.status === true ? "online" : "offline"}
                email={userData.email}
              />
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;