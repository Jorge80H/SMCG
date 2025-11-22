import { useState } from 'react';
import { contentAPI } from '../../services/api';

export default function ContentCard({ content, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content.content);
  const [loading, setLoading] = useState(false);

  const platformIcons = {
    blog: '📝',
    twitter: '🐦',
    instagram: '📸',
    facebook: '👥',
    linkedin: '💼',
    youtube_short: '🎬',
    tiktok: '🎵',
  };

  const platformColors = {
    blog: 'bg-gray-100 text-gray-800',
    twitter: 'bg-blue-100 text-blue-800',
    instagram: 'bg-pink-100 text-pink-800',
    facebook: 'bg-blue-100 text-blue-900',
    linkedin: 'bg-blue-100 text-blue-700',
    youtube_short: 'bg-red-100 text-red-800',
    tiktok: 'bg-purple-100 text-purple-800',
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await contentAPI.update(content.id, { content: editedContent });
      onUpdate(content.id, { content: editedContent });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating content:', error);
      alert('Error al actualizar el contenido');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('¿Estás seguro de eliminar este contenido?')) return;

    setLoading(true);
    try {
      await contentAPI.delete(content.id);
      onDelete(content.id);
    } catch (error) {
      console.error('Error deleting content:', error);
      alert('Error al eliminar el contenido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">
            {platformIcons[content.type] || '📄'}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              platformColors[content.type] || 'bg-gray-100 text-gray-800'
            }`}
          >
            {content.platform}
          </span>
        </div>
        <span
          className={`px-2 py-1 rounded text-xs font-medium ${
            content.status === 'generated'
              ? 'bg-green-100 text-green-800'
              : content.status === 'pending'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {content.status}
        </span>
      </div>

      {content.title && (
        <h3 className="font-semibold text-gray-900 mb-2">{content.title}</h3>
      )}

      {/* Display generated image if available */}
      {content.image_url && !isEditing && (
        <div className="mb-3">
          <img
            src={content.image_url}
            alt="Generated content"
            className="w-full h-48 object-cover rounded-lg border border-gray-200"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      )}

      {isEditing ? (
        <textarea
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
          className="input-field w-full min-h-[100px] mb-3"
          rows={5}
        />
      ) : (
        <p className="text-gray-700 text-sm mb-3 whitespace-pre-wrap line-clamp-4">
          {content.content}
        </p>
      )}

      {content.hashtags && content.hashtags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {content.hashtags.map((tag, idx) => (
            <span
              key={idx}
              className="text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100">
        {isEditing ? (
          <>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditedContent(content.content);
              }}
              className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="btn-primary text-sm"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="text-sm text-primary-600 hover:text-primary-700 px-3 py-1"
            >
              Editar
            </button>
            <button
              onClick={handleDelete}
              className="text-sm text-red-600 hover:text-red-700 px-3 py-1"
              disabled={loading}
            >
              Eliminar
            </button>
          </>
        )}
      </div>
    </div>
  );
}
