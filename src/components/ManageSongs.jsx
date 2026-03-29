import React, { useState } from 'react';
import { Plus, Trash2, PlayCircle, Loader2, Link } from 'lucide-react';
import { supabase } from '../supabaseClient';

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

    try {
      // 1. Upload Audio
      const audioExt = audioFile.name.split('.').pop();
      const audioFileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${audioExt}`;
      const { error: audioError, data: audioData } = await supabase.storage
        .from('media')
        .upload(audioFileName, audioFile);

      if (audioError) throw audioError;

      // Get Public URL for Audio
      const { data: { publicUrl: audioUrl } } = supabase.storage
        .from('media')
        .getPublicUrl(audioData.path);

      // 2. Upload Cover (if exists)
      let coverUrl = 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60';
      
      if (coverFile) {
        const coverExt = coverFile.name.split('.').pop();
        const coverFileName = `cover-${Date.now()}-${Math.random().toString(36).substring(7)}.${coverExt}`;
        const { error: coverError, data: coverData } = await supabase.storage
          .from('media')
          .upload(coverFileName, coverFile);
          
        if (coverError) throw coverError;
        
        const { data: { publicUrl: uploadedCoverUrl } } = supabase.storage
          .from('media')
          .getPublicUrl(coverData.path);
          
        coverUrl = uploadedCoverUrl;
      }

      // 3. Insert into Database
      const { error: dbError } = await supabase
        .from('songs')
        .insert([
          {
            title: newTitle,
            artist: newArtist || 'Unknown Artist',
            url: audioUrl,
            cover: coverUrl
          }
        ]);

      if (dbError) throw dbError;

      // Reset Form
      setNewTitle('');
      setNewArtist('');
      setAudioFile(null);
      setCoverFile(null);
      e.target.reset();
      
      // Notify Parent
      onSongAdded();

    } catch (error) {
      console.error('Error uploading song', error);
      alert('Tải lên thất bại: ' + (error.message || 'Lỗi không xác định'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (song) => {
    if (!window.confirm('Bạn có chắc muốn xóa bài này khỏi Hệ thống Đám mây?')) return;
    
    try {
      // Parse file paths from URLs to delete from storage
      // Only delete if it's from our supabase storage
      const extractPath = (url) => {
        if (!url) return null;
        // Supabase public URL format: https://[project].supabase.co/storage/v1/object/public/media/[path]
        const parts = url.split('/storage/v1/object/public/media/');
        if (parts.length > 1) {
          return parts[1];
        }
        return null;
      };

      const audioPath = extractPath(song.url);
      const coverPath = extractPath(song.cover);

      const pathsToDelete = [];
      if (audioPath) pathsToDelete.push(audioPath);
      if (coverPath) pathsToDelete.push(coverPath);

      if (pathsToDelete.length > 0) {
        await supabase.storage.from('media').remove(pathsToDelete);
      }

      // Delete from Database
      const { error } = await supabase
        .from('songs')
        .delete()
        .eq('id', song.id);

      if (error) throw error;
      
      onSongDeleted();

    } catch (error) {
      console.error('Error deleting song', error);
      alert('Không thể xóa bài hát: ' + (error.message || ''));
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
            {loading ? 'Đang Tải lên Đám mây...' : 'Thêm bài hát'}
          </button>
        </form>
      </div>

      <div className="songs-list">
        {songs && songs.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Thư viện trống. Hãy bắt đầu tải lên!</p>
        ) : (
          songs?.map(song => (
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
                onClick={() => handleDelete(song)}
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
