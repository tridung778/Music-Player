import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Play, Pause, Disc3, SkipBack, SkipForward, Shuffle, Repeat, ChevronLeft } from 'lucide-react';

export default function MusicPlayer({ songs, onNavigateManage }) {
  const { id } = useParams();
  const currentSong = songs.find(s => s.id === id);

  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (audioRef.current && currentSong) {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.warn('Autoplay blocked by browser. User interaction needed.', err);
        setIsPlaying(false);
      });
    }
  }, [currentSong]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  if (!currentSong) {
    return (
      <div className="empty-state">
        <Disc3 size={64} opacity={0.3} />
        <h2>Chưa tải dữ liệu bài hát</h2>
        <button className="btn-primary" onClick={onNavigateManage} style={{ width: 'auto', padding: '10px 24px', marginTop: '20px' }}>
          Đến Thư viện
        </button>
      </div>
    );
  }

  const coverSrc = currentSong.cover || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60';

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      
      {/* YouTube Cinematic Ambient Lighting Effect */}
      <div 
        style={{
          position: 'absolute',
          top: '-10%', left: '-10%', right: '-10%', bottom: '-10%',
          backgroundImage: `url(${coverSrc})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(90px) saturate(1.5)',
          opacity: 0.6,
          zIndex: 0,
          pointerEvents: 'none'
        }}
      />

      <div className="player-container" style={{ position: 'relative', zIndex: 10 }}>
        <button className="back-btn" onClick={onNavigateManage}>
          <ChevronLeft size={20} /> Thư viện
        </button>

        {/* Cover art container without spinning animation */}
        <div className="record-album">
          <img 
            src={coverSrc} 
            alt="Cover" 
            className="cover-art" 
          />
        </div>

        <div className="player-info">
          <h1 className="player-title">{currentSong.title}</h1>
          <p className="player-artist">{currentSong.artist}</p>
        </div>

        <div className="controls" style={{ gap: '20px', width: '100%', maxWidth: '300px', justifyContent: 'space-between' }}>
          <button className="btn-icon" style={{ background: 'transparent' }}>
            <Shuffle size={24} color="var(--text-secondary)" />
          </button>
          
          <button className="btn-icon" style={{ background: 'transparent' }}>
            <SkipBack size={28} fill="var(--text-primary)" />
          </button>
          
          <button className="btn-play-large" onClick={togglePlay}>
            {isPlaying ? <Pause size={36} fill="white" /> : <Play size={36} fill="white" className="ml-2" />}
          </button>

          <button className="btn-icon" style={{ background: 'transparent' }}>
            <SkipForward size={28} fill="var(--text-primary)" />
          </button>
          
          <button className="btn-icon" style={{ background: 'transparent' }}>
            <Repeat size={24} color="var(--text-secondary)" />
          </button>
        </div>

        {/* Hidden Audio Element */}
        <audio 
          ref={audioRef} 
          src={currentSong.url} 
          onEnded={() => setIsPlaying(false)}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
        />
      </div>
    </div>
  );
}
