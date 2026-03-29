import React, { useState } from 'react';
import { Plus, Trash2, PlayCircle, Loader2, Link } from 'lucide-react';

export default function ManageSongs({ songs, onSongAdded, onSongDeleted, onPlaySong }) {
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !audioFile) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('title', newTitle);
    formData.append('artist', newArtist);
    formData.append('audio', audioFile);
    if (coverFile) {
      formData.append('cover', coverFile);
    }

    try {
      const response = await fetch('/api/songs', {
        method: 'POST',
        body: formData
      });
      if (response.ok) {
        setNewTitle('');
        setNewArtist('');
        setAudioFile(null);
        setCoverFile(null);
        e.target.reset();
        onSongAdded();
      }
    } catch (error) {
      console.error('Error uploading song', error);
      alert('Tải lên thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa bài này?')) return;
    try {
      const response = await fetch(`/api/songs/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        onSongDeleted();
      }
    } catch (error) {
      console.error('Error deleting song', error);
    }
  };

  const handleCopyUrl = (id) => {
    const fullUrl = window.location.origin + '/song/' + id;
    navigator.clipboard.writeText(fullUrl).then(() => {
      alert('Đã chép liên kết bài hát!');
    }).catch(err => {
      console.error('Không thể chép URL: ', err);
    });
  };

  return (
    <div className="manage-container">
      <h2 className="manage-header">Thư viện nhạc của bạn</h2>

      <div className="add-song-card">
        <form onSubmit={handleAdd}>
          <div className="input-group">
            <label className="input-label">Tên bài hát *</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="Nhập tên bài hát"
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
              placeholder="Nhập tên nghệ sĩ"
              value={newArtist}
              onChange={(e) => setNewArtist(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label">File Âm thanh (MP3, WAV) *</label>
            <input 
              type="file" 
              accept="audio/*"
              className="input-field" 
              onChange={(e) => setAudioFile(e.target.files[0])}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">File Ảnh bìa (tùy chọn)</label>
            <input 
              type="file" 
              accept="image/*"
              className="input-field" 
              onChange={(e) => setCoverFile(e.target.files[0])}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (
              <Loader2 size={20} className="animate-spin-slow" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} />
            ) : (
              <Plus size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} />
            )}
            {loading ? 'Đang tải lên...' : 'Thêm bài hát'}
          </button>
        </form>
      </div>

      <div className="songs-list">
        {songs.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Thư viện trống. Hãy thêm nhạc vào nhé!</p>
        ) : (
          songs.map(song => (
            <div key={song.id} className="song-item">
              <img src={song.cover} alt={song.title} className="song-cover-small" />
              <div className="song-info-small">
                <div className="song-title-small">{song.title}</div>
                <div className="song-artist-small">{song.artist}</div>
              </div>
              <button 
                className="btn-icon" 
                onClick={() => handleCopyUrl(song.id)}
                title="Chép liên kết web của bài hát"
              >
                <Link size={18} />
              </button>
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
