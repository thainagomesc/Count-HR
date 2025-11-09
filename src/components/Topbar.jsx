import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Moon, Sun, User, LogOut, Settings2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';

const months = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro'
];

const Topbar = ({ selectedMonth, setSelectedMonth }) => {
  const { isDark, toggleTheme } = useTheme();
  const { isAuthenticated, user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user?.name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const handleProfile = () => {
    toast({
      title: 'Perfil em breve',
      description: 'Estamos preparando uma área dedicada ao seu perfil.'
    });
    setMenuOpen(false);
  };

  const handleManageUsers = () => {
    setMenuOpen(false);
    navigate('/settings#usuarios');
  };

  return (
    <header className="h-16 bg-white/80 dark:bg-[#0f1f3a]/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6 sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <select
          value={selectedMonth}
          onChange={(event) => setSelectedMonth(Number(event.target.value))}
          className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-[#1a2942] border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          {months.map((month, idx) => (
            <option key={idx} value={idx}>
              {month} 2025
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-3 relative" ref={menuRef}>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-[#1a2942] flex items-center justify-center hover:bg-gray-200 dark:hover:bg-[#1f3454] transition-colors"
          aria-label="Alterar tema"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-yellow-400" />
          ) : (
            <Moon className="w-5 h-5 text-gray-700" />
          )}
        </motion.button>

        {!isAuthenticated ? (
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-semibold transition"
          >
            Entrar
          </button>
        ) : (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-cyan-400 text-white font-semibold flex items-center justify-center shadow-lg shadow-purple-500/30 hover:opacity-90 transition"
              aria-label="Abrir menu do usuário"
            >
              {initials || <User className="w-5 h-5" />}
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-3 w-64 bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-xl border border-white/20 dark:border-gray-800 rounded-2xl shadow-xl shadow-purple-500/20 p-4 space-y-3">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Conectado como</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleProfile}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/70 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200 transition"
                  >
                    <User className="w-4 h-4" />
                    Meu perfil
                  </button>
                  <button
                    type="button"
                    onClick={handleManageUsers}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/70 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200 transition"
                  >
                    <Settings2 className="w-4 h-4" />
                    Gerenciar usuários
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-red-500/10 text-red-500 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    Sair
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Topbar;
