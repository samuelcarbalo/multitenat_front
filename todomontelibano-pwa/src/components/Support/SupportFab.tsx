import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LifeBuoy } from 'lucide-react';

/** Acceso discreto. No se muestra dentro del chat para no tapar el mensaje. */
const SupportFab: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  if (pathname.startsWith('/messages') || pathname.startsWith('/soporte')) return null;

  return (
    <button
      type="button"
      onClick={() => navigate('/soporte')}
      className="print:hidden fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-violet-600 px-3.5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/30 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
      aria-label="Soporte / Ayuda"
    >
      <LifeBuoy className="h-5 w-5" aria-hidden />
      <span className="hidden sm:inline">Soporte</span>
    </button>
  );
};

export default SupportFab;
