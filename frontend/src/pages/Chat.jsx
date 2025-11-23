import { useState } from 'react';
import Header from '../components/dashboard/Header';
import ChatInterface from '../components/chat/ChatInterface';
import ConversationHistory from '../components/chat/ConversationHistory';

export default function Chat() {
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [showHistory, setShowHistory] = useState(true);

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    // You could load the conversation here if needed
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Asistente de Contenido
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Genera contenido personalizado con inteligencia artificial
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" style={{ height: 'calc(100vh - 250px)' }}>
          {/* Conversation History Sidebar */}
          {showHistory && (
            <div className="lg:col-span-3">
              <ConversationHistory
                onSelectConversation={handleSelectConversation}
              />
            </div>
          )}

          {/* Chat Interface */}
          <div className={showHistory ? 'lg:col-span-9' : 'lg:col-span-12'}>
            <div className="h-full">
              <ChatInterface
                conversationId={selectedConversation?.id}
                onContentGenerated={(content) => {
                  console.log('Content generated:', content);
                  // You could navigate to dashboard or show a success message
                }}
              />
            </div>
          </div>
        </div>

        {/* Toggle History Button (Mobile) */}
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="lg:hidden fixed bottom-4 right-4 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </main>
    </div>
  );
}
