import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import './App.css';

import MusicPlayer from './components/MusicPlayer';
import ManageSongs from './components/ManageSongs';

function App() {
  const navigate = useNavigate();

  const [songs, setSongs] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);

  const fetchSongs = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/songs');
      const data = await res.json();
      setSongs(data);
    } catch (e) {
      console.error('Lỗi khi lấy danh sách nhạc:', e);
    }
  };

  useEffect(() => {
    fetchSongs();
  }, []);

  const handlePlaySong = (song) => {
    setCurrentSong(song);
    navigate('/');
  };

  return (
    <div className="app-container" style={{ height: '100vh', padding: 0 }}>
      {/* Dynamic background effect for Apple Music look applied generically */}
      <div className="blobs-container">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>
      
      <div className="content-area" style={{ height: '100vh', zIndex: 10, position: 'relative' }}>
        <Routes>
          <Route path="/" element={<MusicPlayer currentSong={currentSong} onNavigateManage={() => navigate('/manage')} />} />
          <Route path="/manage" element={
            <ManageSongs 
              songs={songs} 
              onSongAdded={fetchSongs}
              onSongDeleted={fetchSongs}
              onPlaySong={handlePlaySong} 
            />
          } />
        </Routes>
      </div>
    </div>
  );
}

export default App;
