import React, { useState, useRef, useEffect } from 'react';
import { Image, Film, BarChart2, Smile, MapPin, X } from 'lucide-react';

function Composer({ user, onPost }) {
  const [content, setContent] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [locationName, setLocationName] = useState(null);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const emojiPickerRef = useRef(null);

  const emojis = ['😀', '😂', '😍', '😎', '😭', '😡', '👍', '🙏', '🔥', '❤️', '✨', '🎉', '💯', '🙌', '🤔', '👀', '🥺', '🥰'];

  useEffect(() => {
    function handleClickOutside(event) {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [content]);

  const handleSubmit = () => {
    if (content.trim() || selectedImage || selectedVideo) {
      onPost(content.trim(), selectedImage, selectedVideo, locationName);
      setContent('');
      setSelectedImage(null);
      setSelectedVideo(null);
      setLocationName(null);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedVideo(null); // Mutually exclusive
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('video/')) {
      if (file.size > 10 * 1024 * 1024) {
        showToast('Video must be less than 10MB');
        return;
      }
      setSelectedImage(null); // Mutually exclusive
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedVideo(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLocationClick = () => {
    if (locationName) {
      setLocationName(null);
      return;
    }

    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser');
      return;
    }

    setIsFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const { latitude, longitude } = position.coords;
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
        const data = await response.json();
        const city = data.address.city || data.address.town || data.address.village || data.address.state || 'Unknown Location';
        setLocationName(city);
      } catch (error) {
        console.error('Error fetching location:', error);
        showToast('Failed to get location name');
      } finally {
        setIsFetchingLocation(false);
      }
    }, () => {
      setIsFetchingLocation(false);
      showToast('Unable to retrieve your location');
    });
  };

  const handleEmojiClick = (emoji) => {
    setContent(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 3000);
  };

  return (
    <div className="composer">
      <div className="composer-inner">
        <div className="composer-avatar">
          <img src={user.avatar} alt={user.name} />
        </div>
        <div className="composer-content">
          <textarea
            ref={textareaRef}
            className="composer-input"
            placeholder="Start a thread..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          {selectedImage && (
            <div style={{ position: 'relative', marginTop: 12, marginBottom: 12, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <img src={selectedImage} alt="Selected" style={{ width: '100%', maxHeight: 300, objectFit: 'cover' }} />
              <button
                onClick={() => setSelectedImage(null)}
                style={{ position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', borderRadius: '50%', padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {selectedVideo && (
            <div style={{ position: 'relative', marginTop: 12, marginBottom: 12, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <video src={selectedVideo} controls style={{ width: '100%', maxHeight: 300, objectFit: 'cover', display: 'block' }} />
              <button
                onClick={() => setSelectedVideo(null)}
                style={{ position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', borderRadius: '50%', padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {locationName && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--accent)', fontSize: 13, marginTop: 8, marginBottom: 12 }}>
              <MapPin size={14} />
              <span>{locationName}</span>
              <button onClick={() => setLocationName(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', marginLeft: 4 }}>
                <X size={14} />
              </button>
            </div>
          )}
          <div className="composer-footer">
            <div className="composer-actions">
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              <input
                type="file"
                accept="video/*"
                ref={videoInputRef}
                onChange={handleVideoChange}
                style={{ display: 'none' }}
              />
              <button
                className="composer-action-btn"
                aria-label="Add image"
                onClick={() => fileInputRef.current?.click()}
              >
                <Image />
              </button>
              <button
                className="composer-action-btn"
                aria-label="Add video"
                onClick={() => videoInputRef.current?.click()}
              >
                <Film />
              </button>
              <button className="composer-action-btn" aria-label="Add poll" onClick={() => showToast('Polls coming soon')}>
                <BarChart2 />
              </button>
              <div style={{ position: 'relative' }} ref={emojiPickerRef}>
                <button
                  className="composer-action-btn"
                  aria-label="Add emoji"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                >
                  <Smile />
                </button>
                {showEmojiPicker && (
                  <div style={{
                    position: 'absolute', top: '100%', left: 0, marginTop: 8, background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)', borderRadius: 12, padding: 12, display: 'grid',
                    gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, zIndex: 20, boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}>
                    {emojis.map(emoji => (
                      <button key={emoji} onClick={() => handleEmojiClick(emoji)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                className="composer-action-btn"
                aria-label="Add location"
                onClick={handleLocationClick}
                disabled={isFetchingLocation}
                style={{ opacity: isFetchingLocation ? 0.5 : 1 }}
              >
                <MapPin />
              </button>
            </div>
            <button
              className="composer-submit"
              onClick={handleSubmit}
              disabled={(!content.trim() && !selectedImage && !selectedVideo) || isFetchingLocation}
            >
              Post
            </button>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'var(--text-primary)',
          color: 'var(--bg-primary)',
          padding: '12px 24px',
          borderRadius: '24px',
          zIndex: 1000,
          fontWeight: 500,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default Composer;
