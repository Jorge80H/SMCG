import ContentCard from './ContentCard';

export default function ContentList({ contents, onUpdate, onDelete }) {
  if (!contents || contents.length === 0) {
    return (
      <div className="card text-center py-12">
        <div className="text-6xl mb-4">📭</div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          No hay contenido para esta fecha
        </h3>
        <p className="text-gray-600 text-sm">
          Usa el botón "Generar Contenido" para crear contenido automáticamente
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Contenido del día ({contents.length})
      </h2>
      {contents.map((content) => (
        <ContentCard
          key={content.id}
          content={content}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
