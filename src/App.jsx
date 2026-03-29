import React, { useState, useEffect } from 'react';
import { Music, ListMusic } from 'lucide-react';
import './App.css';

import MusicPlayer from './components/MusicPlayer';
import ManageSongs from './components/ManageSongs';

const DEFAULT_SONGS = [
  {
    id: '1',
    title: 'Đi Về Nơi Có Gió',
    artist: 'Trần Đăng Quang (Cover)',
    url: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/WFMU/Broke_For_Free/Directionless_EP/Broke_For_Free_-_01_-_Night_Owl.mp3',
    cover: 'https://images.unsplash.com/photo-1493225457124-a1a2a5eaebfc?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'
  }
];

function App() {
  const [currentPage, setCurrentPage] = useState('manager'); // 'player' | 'manager'
  
  const [songs, setSongs] = useState(() => {
    const saved = localStorage.getItem('musicPlayerSongs');
    if (saved) return JSON.parse(saved);
    return DEFAULT_SONGS;
  });

  const [currentSong, setCurrentSong] = useState(null);

  useEffect(() => {
    localStorage.setItem('musicPlayerSongs', JSON.stringify(songs));
  }, [songs]);

  const handlePlaySong = (song) => {
    setCurrentSong(song);
    setCurrentPage('player');
  };

  return (
    <div className="app-container">
      <div className="content-area">
        {currentPage === 'player' ? (
          <MusicPlayer currentSong={currentSong} />
        ) : (
          <ManageSongs 
            songs={songs} 
            setSongs={setSongs} 
            onPlaySong={handlePlaySong} 
          />
        )}
      </div>

      <div className="nav-bar">
        <button 
          className={`nav-btn ${currentPage === 'player' ? 'active' : ''}`}
          onClick={() => setCurrentPage('player')}
        >
          <Music size={24} />
          <span>Đang phát</span>
        </button>
        <button 
          className={`nav-btn ${currentPage === 'manager' ? 'active' : ''}`}
          onClick={() => setCurrentPage('manager')}
        >
          <ListMusic size={24} />
          <span>Quản lý</span>
        </button>
      </div>
    </div>
  );
}

export default App;
