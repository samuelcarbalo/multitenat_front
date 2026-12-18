import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { openSupportConversation } from '../../lib/chatApi';

/** Abre el hilo de soporte y entra al chat que ya existe. */
const SupportEntry: React.FC = () => {
  const navigate = useNavigate();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void openSupportConversation()
      .then((conversation) => {
        navigate(`/messages/${conversation.id}`, { replace: true });
      })
      .catch(() => {
        started.current = false;
        setError('No se pudo abrir el chat de soporte.');
      });
  }, [navigate]);

  return (
    <div className="page-container flex min-h-[50vh] flex-col items-center justify-center text-center">
      {error ? (
        <>
          <p className="font-semibold text-gray-900 dark:text-white">{error}</p>
          <button
            type="button"
            className="btn-primary mt-4 px-4 py-2 text-sm"
            onClick={() => {
              setError(null);
              started.current = false;
              void openSupportConversation()
                .then((conversation) => navigate(`/messages/${conversation.id}`, { replace: true }))
                .catch(() => setError('No se pudo abrir el chat de soporte.'));
            }}
          >
            Reintentar
          </button>
        </>
      ) : (
        <>
          <Clock className="mb-3 h-8 w-8 animate-pulse text-violet-600" aria-hidden />
          <p className="font-semibold text-gray-900 dark:text-white">Abriendo soporte…</p>
        </>
      )}
    </div>
  );
};

export default SupportEntry;
