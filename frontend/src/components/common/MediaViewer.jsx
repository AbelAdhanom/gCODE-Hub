import { useState } from 'react';
import { Play, Image as ImageIcon, Video as VideoIcon } from 'lucide-react';

export function getEmbedVideo(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();

  // YouTube
  const ytMatch = trimmed.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return { type: 'youtube', embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=0&rel=0` };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/(?:vimeo\.com\/)(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return { type: 'vimeo', embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }

  // Direct HTML5 video file or blob/data URL
  return { type: 'html5', url: trimmed };
}

export default function MediaViewer({
  imageUrl,
  videoUrl,
  title = 'Service Media',
  defaultView = 'auto', // 'auto' | 'video' | 'image'
  aspectRatio = '16 / 9',
  borderRadius = '12px',
  showToggle = true,
  style = {},
  className = '',
}) {
  const hasImage = Boolean(imageUrl && imageUrl.trim());
  const hasVideo = Boolean(videoUrl && videoUrl.trim());
  const embed = hasVideo ? getEmbedVideo(videoUrl) : null;

  // Active view state: if both exist, defaults to video (or image if defaultView === 'image')
  const [activeTab, setActiveTab] = useState(() => {
    if (defaultView === 'image' && hasImage) return 'image';
    if (hasVideo) return 'video';
    return hasImage ? 'image' : 'video';
  });

  if (!hasImage && !hasVideo) {
    return null;
  }

  const showSwitcher = showToggle && hasImage && hasVideo;
  const currentView = hasImage && hasVideo ? activeTab : hasVideo ? 'video' : 'image';

  return (
    <div
      className={`media-viewer-container ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        borderRadius,
        overflow: 'hidden',
        background: '#090d16',
        boxShadow: '0 8px 24px rgba(3, 3, 89, 0.12)',
        border: '1px solid #e2e8f0',
        marginBottom: '20px',
        ...style,
      }}
    >
      {/* Switcher Pills if both Media exist */}
      {showSwitcher && (
        <div
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 10,
            display: 'flex',
            gap: 6,
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(8px)',
            padding: '4px',
            borderRadius: '100px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setActiveTab('video');
            }}
            style={{
              padding: '5px 12px',
              borderRadius: '100px',
              border: 'none',
              background: currentView === 'video' ? 'linear-gradient(135deg, #ff8a00 0%, #ea580c 100%)' : 'transparent',
              color: '#ffffff',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              transition: 'all 0.2s ease',
            }}
          >
            <VideoIcon size={12} />
            <span>Video</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setActiveTab('image');
            }}
            style={{
              padding: '5px 12px',
              borderRadius: '100px',
              border: 'none',
              background: currentView === 'image' ? '#3b82f6' : 'transparent',
              color: '#ffffff',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              transition: 'all 0.2s ease',
            }}
          >
            <ImageIcon size={12} />
            <span>Photo</span>
          </button>
        </div>
      )}

      {/* Main Display Box */}
      <div
        style={{
          width: '100%',
          aspectRatio,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#090d16',
        }}
      >
        {currentView === 'video' && embed ? (
          embed.type === 'youtube' || embed.type === 'vimeo' ? (
            <iframe
              src={embed.embedUrl}
              title={title}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                display: 'block',
              }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              src={embed.url}
              controls
              playsInline
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                display: 'block',
                background: '#000000',
              }}
            />
          )
        ) : (
          <img
            src={imageUrl}
            alt={title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
      </div>
    </div>
  );
}
