import { useState } from 'react';
import Header from '../components/dashboard/Header';
import LogoUpload from '../components/settings/LogoUpload';

export default function Settings() {
  const [saving, setSaving] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Configuración
        </h1>

        <div className="space-y-6">
          {/* Logo Upload */}
          <LogoUpload />

          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Voz Institucional
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Esta funcionalidad estará disponible próximamente para configurar
              el tono y estilo de tu marca.
            </p>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Integraciones
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Próximamente podrás conectar Google Drive y otras
              integraciones.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
