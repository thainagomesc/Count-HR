import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const ProtectedRoute = ({ required = [], children }) => {
  const { isAuthenticated, permissions, isDemoMode } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (isDemoMode) {
    return children;
  }

  const allowed = required.length === 0 || required.every((key) => permissions.includes(key));

  if (!allowed) {
    return (
      <div className="p-6">
        <div className="bg-white/80 dark:bg-[#0f1f3a]/80 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 text-center shadow-lg">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">Acesso negado</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Você não possui permissões para visualizar esta área. Solicite acesso ao administrador.
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-semibold transition"
          >
            Voltar ao Dashboard
          </button>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
