
import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { Track, AppNotification } from '../types';
import { ALL_TRACKS as STATIC_TRACKS } from '../constants';
import { firebaseApi, objectToArray, base64ToBlob } from '../services/firebaseService';

interface AudioContextType {
  currentTrack: Track | null;
  isPlaying: boolean;
  playTrack: (track: Track, playlist?: Track[]) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrev: () => void;
  audioRef: React.RefObject<HTMLAudioElement>;
  duration: number;
  currentTime: number;
  seek: (time: number) => void;
  queue: Track[];
  likeTrack: (trackTitle: string) => void;
  isLiked: (trackTitle: string) => boolean;
  
  isBigPlayerOpen: boolean;
  openBigPlayer: () => void;
  minimizeBigPlayer: () => void;
  closePlayer: () => void;
  
  shuffle: boolean;
  toggleShuffle: () => void;
  repeatMode: 'off' | 'all' | 'one';
  toggleRepeat: () => void;

  allTracks: Track[];
  addUploadedTrack: (track: Track) => Promise<void>;
  deleteTrack: (track: Track, deleterEmail?: string) => Promise<void>;
  recentTracks: Track[];
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider = ({ children }: React.PropsWithChildren) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [audioSrc, setAudioSrc] = useState<string>(""); // Actual source passed to <audio>
  const [isPlaying, setIsPlaying] = useState(false);
  const [queue, setQueue] = useState<Track[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const [userLikes, setUserLikes] = useState<Record<string, boolean>>({});
  const [allTracks, setAllTracks] = useState<Track[]>(STATIC_TRACKS);
  const [recentTracks, setRecentTracks] = useState<Track[]>([]);

  const [isBigPlayerOpen, setIsBigPlayerOpen] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off');

  const audioRef = useRef<HTMLAudioElement>(null);
  const pollingRef = useRef<any>(null);

  // Initialize data from Firebase
  useEffect(() => {
    const init = async () => {
        const savedLikes = localStorage.getItem('userLikes');
        if (savedLikes) setUserLikes(JSON.parse(savedLikes));

        const savedHistory = JSON.parse(localStorage.getItem('myify_history') || '[]');
        setRecentTracks(savedHistory);

        await fetchTracks();
    };
    init();

    pollingRef.current = setInterval(() => {
        fetchTracks();
    }, 5000);

    return () => {
        if(pollingRef.current) clearInterval(pollingRef.current);
        // Cleanup blob URL on unmount
        if (audioSrc && audioSrc.startsWith('blob:')) {
            URL.revokeObjectURL(audioSrc);
        }
    }
  }, []);

  // --- CRITICAL FIX: Handle Audio Source Changes ---
  // This useEffect triggers WHENEVER audioSrc changes. 
  // It ensures the DOM has updated with the new src before we try to play.
  useEffect(() => {
    if (audioRef.current && audioSrc) {
        // Force the audio element to reload the new source
        audioRef.current.load();
        
        // If the intended state is 'playing', start playback
        if (isPlaying) {
            const playPromise = audioRef.current.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.error("Playback interrupted or failed:", error);
                    // Do not reset isPlaying here to avoid UI flickering, user can click play again
                });
            }
        }
    }
  }, [audioSrc]); // Dependency on audioSrc is key

  const fetchTracks = async () => {
      const data = await firebaseApi.get('/tracks');
      const dbTracks = objectToArray<Track>(data);
      
      const combined = [...dbTracks, ...STATIC_TRACKS];
      // Filter unique by title to prevent duplicates (uploaded takes precedence if first)
      const unique = combined.filter((v,i,a)=>a.findIndex(v2=>(v2.title===v.title))===i);
      
      setAllTracks(unique);
  };

  const addToHistory = (track: Track) => {
    setRecentTracks(prev => {
      const filtered = prev.filter(t => t.title !== track.title);
      const newHistory = [track, ...filtered].slice(0, 20); 
      localStorage.setItem('myify_history', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  // Internal helper to set source safely
  const setTrackSource = (track: Track) => {
      // 1. Cleanup previous blob if exists to avoid memory leaks
      if (audioSrc && audioSrc.startsWith('blob:')) {
          URL.revokeObjectURL(audioSrc);
      }

      // 2. Check if it's a Base64 upload (Data URI)
      if (track.src.startsWith('data:audio')) {
          const blobUrl = base64ToBlob(track.src);
          if (blobUrl) {
              setAudioSrc(blobUrl);
          } else {
              // CRITICAL: If conversion fails, DO NOT use the raw string. 
              // Using raw base64 string > 1MB in src attribute freezes the browser (Black Screen).
              console.error("Failed to create audio blob. File might be corrupted.");
              setAudioSrc(""); 
              setIsPlaying(false);
          }
      } else {
          // Normal file path (assets/songs/...)
          setAudioSrc(track.src);
      }
  };

  const playTrack = (track: Track, playlist?: Track[]) => {
    setCurrentTrack(track);
    setTrackSource(track); // This updates state -> triggers useEffect above
    addToHistory(track);

    if (playlist) {
      setQueue(playlist);
    } else if (queue.length === 0) {
      setQueue(allTracks);
    }
    
    setIsPlaying(true); // Set intent to play
    setIsBigPlayerOpen(true);
  };

  const togglePlayPause = () => {
    if (!currentTrack) return;
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      audioRef.current?.play().catch(e => console.error(e));
      setIsPlaying(true);
    }
  };

  const playNext = () => {
    if (!currentTrack || queue.length === 0) return;
    
    let nextIndex;
    if (shuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else {
      const currentIndex = queue.findIndex(t => t.title === currentTrack.title);
      nextIndex = (currentIndex + 1) % queue.length;
    }
    
    const nextTrack = queue[nextIndex];
    setCurrentTrack(nextTrack);
    setTrackSource(nextTrack);
    addToHistory(nextTrack);
    setIsPlaying(true); // useEffect will handle the play() call
  };

  const playPrev = () => {
    if (!currentTrack || queue.length === 0) return;
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    const currentIndex = queue.findIndex(t => t.title === currentTrack.title);
    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    const prevTrack = queue[prevIndex];
    
    setCurrentTrack(prevTrack);
    setTrackSource(prevTrack);
    addToHistory(prevTrack);
    setIsPlaying(true); // useEffect will handle the play() call
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const onTimeUpdate = () => {
    if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
  };

  const onLoadedMetadata = () => {
    if (audioRef.current) setDuration(audioRef.current.duration);
  };

  const onEnded = () => {
    if (repeatMode === 'one') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else if (repeatMode === 'all') {
      playNext();
    } else {
        playNext();
    }
  };

  const likeTrack = (trackTitle: string) => {
    setUserLikes(prev => {
      const newState = { ...prev, [trackTitle]: !prev[trackTitle] };
      localStorage.setItem('userLikes', JSON.stringify(newState));
      return newState;
    });
  };

  const isLiked = (trackTitle: string) => !!userLikes[trackTitle];
  
  const addUploadedTrack = async (track: Track) => {
    await firebaseApi.post('/tracks', track);
    await fetchTracks();
    
    // Notifications Logic
    const sanitizeEmail = (email: string) => email.replace(/\./g, ',');
    if (track.uploaderEmail) {
        const key = sanitizeEmail(track.uploaderEmail);
        const uploaderData = await firebaseApi.get(`/users/${key}`);
        
        if (uploaderData && uploaderData.followers) {
             const notification: AppNotification = {
                id: Date.now().toString(),
                type: 'upload',
                uploaderName: uploaderData.username,
                songName: track.title,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                trackId: track.id || '',
                read: false
            };
            
            for (const followerEmail of uploaderData.followers) {
                const fKey = sanitizeEmail(followerEmail);
                const fData = await firebaseApi.get(`/users/${fKey}`);
                if (fData) {
                    const currentNotifs = fData.notifications || [];
                    await firebaseApi.patch(`/users/${fKey}`, { notifications: [notification, ...currentNotifs] });
                }
            }
        }
    }
  };

  const deleteTrack = async (track: Track, deleterEmail?: string) => {
    // 1. If it has a firebaseKey, delete directly (Fast & Accurate)
    if (track.firebaseKey) {
        await firebaseApi.delete(`/tracks/${track.firebaseKey}`);
        await fetchTracks(); // Update UI
        if (currentTrack?.title === track.title) closePlayer();
        return;
    }

    // 2. Fallback: Search in DB if firebaseKey is missing
    const dbTracks: any = await firebaseApi.get('/tracks');
    if (dbTracks) {
        const key = Object.keys(dbTracks).find(k => {
             const t = dbTracks[k];
             // Match by ID if available
             if (track.id && t.id === track.id) return true;
             // Match by exact title and uploader
             return t.title === track.title && t.uploaderEmail === track.uploaderEmail;
        });
        
        if (key) {
            await firebaseApi.delete(`/tracks/${key}`);
            await fetchTracks(); 
        } else {
             // If we can't find it in DB, it might be a static track or already deleted
             if (track.uploaderEmail) {
                 // It was an uploaded track but not found, just refresh UI
                 await fetchTracks();
             } else {
                 alert("Cannot delete built-in system tracks.");
             }
        }
    }
    
    if (currentTrack?.title === track.title) {
       closePlayer();
    }
  };

  const openBigPlayer = () => setIsBigPlayerOpen(true);
  const minimizeBigPlayer = () => setIsBigPlayerOpen(false);
  
  const closePlayer = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    // Cleanup blob
    if (audioSrc.startsWith('blob:')) {
        URL.revokeObjectURL(audioSrc);
    }
    setIsPlaying(false);
    setIsBigPlayerOpen(false);
    setCurrentTrack(null); 
  };

  const toggleShuffle = () => setShuffle(!shuffle);
  
  const toggleRepeat = () => {
    if (repeatMode === 'off') setRepeatMode('all');
    else if (repeatMode === 'all') setRepeatMode('one');
    else setRepeatMode('off');
  };

  useEffect(() => {
    if ('mediaSession' in navigator && currentTrack) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        artwork: [{ src: currentTrack.cover, sizes: '512x512', type: 'image/jpeg' }]
      });
      navigator.mediaSession.setActionHandler('play', () => { audioRef.current?.play(); setIsPlaying(true); });
      navigator.mediaSession.setActionHandler('pause', () => { audioRef.current?.pause(); setIsPlaying(false); });
      navigator.mediaSession.setActionHandler('previoustrack', playPrev);
      navigator.mediaSession.setActionHandler('nexttrack', playNext);
    }
  }, [currentTrack]);

  return (
    <AudioContext.Provider value={{
      currentTrack, isPlaying, playTrack, togglePlayPause, playNext, playPrev,
      audioRef, duration, currentTime, seek, queue,
      likeTrack, isLiked,
      isBigPlayerOpen, openBigPlayer, minimizeBigPlayer, closePlayer,
      shuffle, toggleShuffle, repeatMode, toggleRepeat,
      allTracks, addUploadedTrack, deleteTrack, recentTracks
    }}>
      <audio
        ref={audioRef}
        src={audioSrc || undefined} 
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onEnded={onEnded}
        onError={(e) => {
            if (!audioSrc) return; // Ignore initial empty source load events
            console.warn("Audio failed to load or play:", audioSrc, e);
            if (audioSrc.startsWith('blob:')) {
                alert("Playback failed. The uploaded file format might not be supported by your browser.");
            }
        }}
      />
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within an AudioProvider');
  return context;
};
