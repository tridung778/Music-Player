import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Disc3 } from 'lucide-react';

export default function MusicPlayer({ currentSong }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // When a new song comes in, autoplay it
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
        <h2>Chưa có bài hát nào</h2>
        <p>Vui lòng chuyển sang trang "Quản lý" để chọn một bài hát.</p>
      </div>
    );
  }

  return (
    <div className="player-container">
      <div className={`record-album ${isPlaying ? 'animate-spin-slow' : ''}`}>
        <img 
          src={currentSong.cover || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'} 
          alt="Cover" 
          className="cover-art" 
        />
        <div className="record-center">
          <div className="record-hole"></div>
        </div>
      </div>

      <div className="player-info">
        <h1 className="player-title">{currentSong.title}</h1>
        <p className="player-artist">{currentSong.artist}</p>
      </div>

      <div className="controls">
        <button className="btn-play-large" onClick={togglePlay}>
          {isPlaying ? <Pause size={36} fill="white" /> : <Play size={36} fill="white" className="ml-2" />}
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
  );
}
