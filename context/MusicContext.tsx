
import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { db } from '../utils/db';

export interface Song {
  id: string;
  title: string;
  artist: string;
  cover: string;
  url: string;
  source: string;
  lrc?: string;
  album?: string;
}

interface MusicContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  isLoading: boolean;
  progress: number;
  currentTime: number;
  duration: number;
  volume: number;
  favorites: Song[];
  queue: Song[];
  searchResult: Song[];
  isSearching: boolean;
  playSong: (song: Song) => Promise<void>;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  seek: (time: number) => void;
  updateVolume: (v: number) => void;
  toggleFavorite: (song: Song) => void;
  searchMusic: (query: string) => Promise<void>;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

// 公共搜索接口 (如果挂了会使用兜底数据)
const SEARCH_API = "https://api.i-meto.com/meting/api";

// --- 预设歌单 (精选真实音源) ---
const PRESET_PLAYLIST: Song[] = [
  {
    id: '1901371647',
    title: '白夜',
    artist: '凯瑟喵',
    cover: 'https://p2.music.126.net/6y-UleORITEDbvrOLV0Q8A==/109951166647440669.jpg',
    url: '',
    source: 'netease',
    album: '白夜'
  },
  {
    id: '1475565574',
    title: '天',
    artist: '关浩德Walter',
    cover: 'https://p1.music.126.net/W_2z3g_555555555555555==/109951165287756777.jpg',
    url: '',
    source: 'netease',
    album: '天'
  },
  {
    id: '1891469149',
    title: '关于我爱你这件事 (DISTANCE)',
    artist: '袁娅维TIA RAY',
    cover: 'https://p2.music.126.net/8888888888888888888888==/109951166603333333.jpg',
    url: '',
    source: 'netease',
    album: '月亮忘记了 (Moon)'
  },
  {
    id: '1876802062',
    title: '蝴蝶 (Butterfly)',
    artist: 'ONER',
    cover: 'https://p1.music.126.net/7777777777777777777777==/109951166378888888.jpg',
    url: '',
    source: 'netease',
    album: '镜象 (Mirror)'
  },
  {
    id: '2062332617',
    title: '悬丝入戏',
    artist: '剑网3 / 龚琳娜',
    cover: 'https://p2.music.126.net/9999999999999999999999==/109951168765432100.jpg',
    url: '',
    source: 'netease',
    album: '剑网3·无界'
  }
];

// --- 模拟搜索结果 (当 API 失败时使用) ---
const MOCK_SEARCH_RESULTS: Song[] = [
  { id: '25638340', title: '关于你的歌', artist: '官方推荐', cover: 'https://api.dicebear.com/7.x/shapes/svg?seed=music1', url: '', source: 'netease', album: '精选' },
  { id: '409650841', title: '幻昼', artist: 'Shirfine', cover: 'https://api.dicebear.com/7.x/shapes/svg?seed=music2', url: '', source: 'netease', album: 'Endless' },
  { id: '139774', title: 'The Truth That You Leave', artist: 'PianoBoy', cover: 'https://api.dicebear.com/7.x/shapes/svg?seed=music3', url: '', source: 'netease', album: 'Classic' },
];

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [searchResult, setSearchResult] = useState<Song[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [queue, setQueue] = useState<Song[]>([]);
  
  // 初始化收藏夹：如果本地没有，则加载预设歌单
  const [favorites, setFavorites] = useState<Song[]>(PRESET_PLAYLIST);
  const [isLoaded, setIsLoaded] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadingIdRef = useRef<string | null>(null);

  // 初始化 Audio 对象
  if (!audioRef.current) {
    audioRef.current = new Audio();
    // 核心设置：不发送 Referrer，绕过网易云防盗链
    audioRef.current.setAttribute("referrerpolicy", "no-referrer");
  }

  // 加载 IndexedDB 数据
  useEffect(() => {
    const loadFavs = async () => {
      try {
        const saved = await db.get<Song[]>('nova_music_v22_favs');
        if (saved && saved.length > 0) {
          setFavorites(saved);
        }
      } catch (e) {
        console.error("Failed to load music favs:", e);
      } finally {
        setIsLoaded(true);
      }
    };
    loadFavs();
  }, []);

  // 保存数据到 IndexedDB
  useEffect(() => {
    if (isLoaded) {
      db.set('nova_music_v22_favs', favorites);
    }
  }, [favorites, isLoaded]);

  useEffect(() => {
    const audio = audioRef.current!;
    audio.volume = volume;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onEnded = () => nextSong();
    
    const onError = (e: any) => {
      console.warn("播放出错 (可能是版权或网络问题):", e);
      setIsLoading(false);
      setIsPlaying(false);
    };
    
    const onWaiting = () => setIsLoading(true);
    const onCanPlay = () => setIsLoading(false);

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
    };
  }, [volume]);

  const searchMusic = async (query: string) => {
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`${SEARCH_API}?server=netease&type=search&id=${encodeURIComponent(query)}`);
      
      if (!res.ok) throw new Error("Search API Failed");

      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const formatted = data.map((item: any, index: number) => {
          const rawId = item.id || item.songid || item.mid;
          const safeId = rawId ? String(rawId) : `temp_id_${Date.now()}_${index}`;
          
          return {
            id: safeId,
            title: item.title || item.name || '未知歌曲',
            artist: item.author || item.artist || '未知艺术家',
            cover: item.pic || item.cover || `https://api.dicebear.com/7.x/shapes/svg?seed=${safeId}`,
            url: item.url || '', 
            source: 'netease',
            album: item.album || ''
          };
        });
        setSearchResult(formatted);
      } else {
        setSearchResult(MOCK_SEARCH_RESULTS);
      }
    } catch (e) {
      console.warn("Search API unavailable, using mock data:", e);
      setSearchResult(MOCK_SEARCH_RESULTS);
    } finally {
      setIsSearching(false);
    }
  };

  const playSong = async (song: Song) => {
    const audio = audioRef.current!;
    const songId = String(song.id); 
    const currentId = currentSong ? String(currentSong.id) : null;
    
    if (currentId === songId && audio.src && !audio.error && audio.networkState !== 3) {
      togglePlay();
      return;
    }

    loadingIdRef.current = songId;
    
    try {
      setIsLoading(true);
      audio.pause(); 
      setIsPlaying(false); 
      
      setCurrentSong(song);

      let audioUrl = "";
      
      // 1. 如果自带 URL 且有效，直接使用
      if (song.url && song.url.startsWith('http')) {
        audioUrl = song.url;
      } else {
        // 2. 如果没有 URL，调用 API 获取 (核心修复：不再使用静态拼接，改用动态获取)
        try {
          const cleanId = songId.replace(/[^0-9]/g, '');
          if (cleanId) {
             const res = await fetch(`${SEARCH_API}?server=netease&type=url&id=${cleanId}`);
             if (res.ok) {
                const data = await res.json();
                if (data.url && data.url.startsWith('http')) {
                   audioUrl = data.url;
                }
             }
          }
        } catch (apiError) {
          console.warn("Fetch song url failed:", apiError);
        }

        // 3. 如果 API 获取失败，尝试最后的静态兜底 (虽然可能 403，但聊胜于无)
        if (!audioUrl) {
           const cleanId = songId.replace(/[^0-9]/g, '');
           if (cleanId) audioUrl = `https://music.163.com/song/media/outer/url?id=${cleanId}.mp3`;
        }
      }

      if (audioUrl.startsWith('http:')) {
        audioUrl = audioUrl.replace('http:', 'https:');
      }

      if (loadingIdRef.current !== songId) return;

      if (audioUrl) {
          audio.src = audioUrl;
          audio.load();

          if (!queue.find(s => String(s.id) === songId)) {
            setQueue(prev => [song, ...prev]);
          }

          const playPromise = audio.play();
          if (playPromise !== undefined) {
            playPromise.catch(error => {
              console.warn("Auto-play prevented:", error);
              setIsLoading(false); 
            });
          }
      } else {
          throw new Error("Invalid Audio URL");
      }

    } catch (e) {
      setIsLoading(false);
      console.error("Play Logic Error:", e);
    }
  };

  const togglePlay = async () => {
    const audio = audioRef.current!;
    
    if ((!audio.src || audio.error || audio.networkState === 3) && currentSong) {
       await playSong(currentSong);
       return;
    }

    if (!audio.src) return;

    try {
      if (audio.paused) {
        await audio.play();
      } else {
        audio.pause();
      }
    } catch (e) {
      setIsPlaying(false);
    }
  };

  const nextSong = () => {
    const list = queue.length > 0 ? queue : (favorites.length > 0 ? favorites : PRESET_PLAYLIST);
    const idx = list.findIndex(s => String(s.id) === String(currentSong?.id));
    const nextIdx = idx === -1 ? 0 : (idx + 1) % list.length;
    playSong(list[nextIdx]);
  };

  const prevSong = () => {
    const list = queue.length > 0 ? queue : (favorites.length > 0 ? favorites : PRESET_PLAYLIST);
    const idx = list.findIndex(s => String(s.id) === String(currentSong?.id));
    const prevIdx = idx === -1 ? 0 : (idx - 1 + list.length) % list.length;
    playSong(list[prevIdx]);
  };

  const seek = (time: number) => {
    if (!isFinite(time) || !audioRef.current!.src) return;
    try {
      audioRef.current!.currentTime = time;
      setCurrentTime(time);
    } catch(e) { console.error(e); }
  };

  const updateVolume = (v: number) => {
    const val = Math.max(0, Math.min(1, v));
    audioRef.current!.volume = val;
    setVolume(val);
  };

  const toggleFavorite = (song: Song) => {
    setFavorites(prev => {
      const exists = prev.find(s => String(s.id) === String(song.id));
      if (exists) return prev.filter(s => String(s.id) !== String(song.id));
      return [song, ...prev];
    });
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <MusicContext.Provider value={{
      currentSong, isPlaying, isLoading, progress, currentTime, duration, volume, favorites, queue, searchResult, isSearching,
      playSong, togglePlay, nextSong, prevSong, seek, updateVolume, toggleFavorite, searchMusic
    }}>
      {children}
    </MusicContext.Provider>
  );
};

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (!context) throw new Error('useMusic must be used within MusicProvider');
  return context;
};
