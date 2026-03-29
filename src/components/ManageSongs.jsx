import React, { useState } from 'react';
import { Plus, Trash2, PlayCircle } from 'lucide-react';

export default function ManageSongs({ songs, setSongs, onPlaySong }) {
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCover, setNewCover] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;

    const newSong = {
      id: Date.now().toString(),
      title: newTitle,
      artist: newArtist || 'Unknown Artist',
      url: newUrl,
      cover: newCover || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'
    };

    setSongs([...songs, newSong]);
    setNewTitle('');
    setNewArtist('');
    setNewUrl('');
    setNewCover('');
  };

  const handleDelete = (id) => {
    setSongs(songs.filter(s => s.id !== id));
  };

  return (
    <div className="manage-container">
      <h2 className="manage-header">Quản lý bài hát</h2>

      <div className="add-song-card glass">
        <form onSubmit={handleAdd}>
          <div className="input-group">
            <label className="input-label">Tên bài hát *</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Ví dụ: Nơi này có anh"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>
          
          <div className="input-group">
            <label className="input-label">Nghệ sĩ</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Ví dụ: Sơn Tùng M-TP"
              value={newArtist}
              onChange={(e) => setNewArtist(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label">URL Âm thanh (MP3, MP4) *</label>
            <input 
              type="url" 
              className="input-field" 
              placeholder="https://example.com/song.mp3"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">URL Ảnh bìa (tùy chọn)</label>
            <input 
              type="url" 
              className="input-field" 
              placeholder="https://example.com/cover.jpg"
              value={newCover}
              onChange={(e) => setNewCover(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary">
            <Plus size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} />
            Thêm bài hát
          </button>
        </form>
      </div>

      <div className="songs-list">
        {songs.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Danh sách trống</p>
        ) : (
          songs.map(song => (
            <div key={song.id} className="song-item glass">
              <img src={song.cover} alt={song.title} className="song-cover-small" />
              <div className="song-info-small">
                <div className="song-title-small">{song.title}</div>
                <div className="song-artist-small">{song.artist}</div>
              </div>
              <button 
                className="btn-icon play-btn" 
                onClick={() => onPlaySong(song)}
                title="Phát bài này"
              >
                <PlayCircle size={20} />
              </button>
              <button 
                className="btn-icon danger" 
                onClick={() => handleDelete(song.id)}
                title="Xóa bài này"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
