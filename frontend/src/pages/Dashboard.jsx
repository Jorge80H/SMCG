import { useState, useEffect } from 'react';
import Header from '../components/dashboard/Header';
import ContentCalendar from '../components/dashboard/ContentCalendar';
import ContentList from '../components/dashboard/ContentList';
import { useContentStore, useAuthStore } from '../store/useStore';
import { contentAPI } from '../services/api';

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [generating, setGenerating] = useState(false);
  const { contents, setContents, updateContent, deleteContent, setLoading } =
    useContentStore();
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    loadContentForDate(selectedDate);
  }, [selectedDate]);

  const loadContentForDate = async (date) => {
    setLoading(true);
    try {
      const dateStr = date.toISOString().split('T')[0];
      const response = await contentAPI.getByDate(dateStr);
      setContents(response.data);
    } catch (error) {
      console.error('Error loading content:', error);
      setContents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  const handleGenerateContent = async () => {
    setGenerating(true);
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const response = await contentAPI.generate({
        date: dateStr,
      });

      alert(
        'Generación de contenido iniciada. El contenido estará listo en unos minutos.'
      );

      // Reload content after a delay
      setTimeout(() => {
        loadContentForDate(selectedDate);
      }, 5000);
    } catch (error) {
      console.error('Error generating content:', error);
      alert('Error al generar contenido. Por favor intenta de nuevo.');
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateContent = (id, updates) => {
    updateContent(id, updates);
  };

  const handleDeleteContent = (id) => {
    deleteContent(id);
  };

  const filteredContents = contents.filter((content) => {
    const contentDate = new Date(content.date);
    return (
      contentDate.getDate() === selectedDate.getDate() &&
      contentDate.getMonth() === selectedDate.getMonth() &&
      contentDate.getFullYear() === selectedDate.getFullYear()
    );
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">
              Gestiona tu contenido para redes sociales
            </p>
          </div>
          <button
            onClick={handleGenerateContent}
            disabled={generating}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generating ? 'Generando...' : '✨ Generar Contenido'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <ContentCalendar onDateSelect={handleDateSelect} />

            <div className="card mt-6">
              <h3 className="font-semibold text-gray-900 mb-3">
                Fecha seleccionada
              </h3>
              <p className="text-gray-600 text-sm">
                {selectedDate.toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <ContentList
              contents={filteredContents}
              onUpdate={handleUpdateContent}
              onDelete={handleDeleteContent}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
