import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import './App.css';

import MusicPlayer from './components/MusicPlayer';
import ManageSongs from './components/ManageSongs';

function App() {
  const navigate = useNavigate();

  const [songs, setSongs] = useState([]);

  const fetchSongs = async () => {
    try {
      const { data, error } = await supabase
        .from('songs')
        .select('*')
        .order('id', { ascending: false });
        
      if (error) throw error;
      setSongs(data || []);
    } catch (e) {
      console.error('Lỗi khi lấy danh sách nhạc từ Supabase:', e);
    }
  };

  useEffect(() => {
    fetchSongs();
  }, []);

  const handlePlaySong = (song) => {
    navigate('/song/' + song.id);
  };

  return (
    <div className="app-container" style={{ height: '100vh', padding: 0 }}>
      <div className="content-area" style={{ height: '100vh', zIndex: 10, position: 'relative' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/manage" replace />} />
          <Route path="/song/:id" element={
            <MusicPlayer 
              songs={songs} 
              onNavigateManage={() => navigate('/manage')} 
            />
          } />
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
