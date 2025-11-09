import React, { useEffect, useMemo, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  DollarSign,
  FileText,
  Settings,
  UserPlus,
  Target,
  UserMinus,
  Clock,
  ChevronRight,
  Lock
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import Logo from '@/components/Logo';

const SIDEBAR_KEY = 'countHr_sidebarCollapsed';

const menuItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', permission: 'dashboard' },
  { path: '/employees', icon: Users, label: 'Funcionários', permission: 'employees' },
  { path: '/cadastrar-funcionario', icon: UserPlus, label: 'Cadastrar Funcionário', permission: 'hire' },
  { path: '/pdi', icon: Target, label: 'PDI (1:1)', permission: 'pdi' },
  { path: '/time-clock', icon: Clock, label: 'Ponto Eletrônico', permission: 'timekeeping' },
  { path: '/desligamento', icon: UserMinus, label: 'Desligamento', permission: 'offboarding' },
  { path: '/payroll', icon: DollarSign, label: 'Folha de Pagamento', permission: 'payroll' },
  { path: '/reports', icon: FileText, label: 'Relatórios', permission: 'reports' },
  { path: '/settings', icon: Settings, label: 'Configurações', permission: 'settings' }
];

const Sidebar = () => {
  const { permissions } = useAuth();
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(SIDEBAR_KEY) === 'true';
  });
  const [isPinned, setIsPinned] = useState(() => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem(SIDEBAR_KEY) !== 'true';
  });
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, collapsed ? 'true' : 'false');
  }, [collapsed]);

  useEffect(() => {
    setIsPinned(!collapsed);
  }, [collapsed]);

  const allowedItems = useMemo(
    () => menuItems.filter((item) => permissions.includes(item.permission)),
    [permissions]
  );

  const isCollapsed = collapsed && !isHovered;
  const widthClass = isCollapsed ? 'w-20' : 'w-64';
  const buttonLabel = isPinned ? 'Recolher menu' : 'Expandir menu';

  return (
    <aside
      className={`bg-white dark:bg-[#0f1f3a] border-r border-gray-200 dark:border-gray-800 flex flex-col z-10 transition-all duration-300 ${widthClass}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="overflow-hidden transition-all duration-300">
          <Logo
            showTagline={!isCollapsed}
            className={`${isCollapsed ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0'} transition-all duration-300`}
          />
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="w-8 h-8 rounded-full bg-gray-100 dark:bg-[#1a2942] flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#1f3454] transition"
          aria-label={buttonLabel}
          aria-pressed={isPinned}
        >
          {isPinned ? <Lock className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {allowedItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            aria-label={isCollapsed ? item.label : undefined}
            className={({ isActive }) => {
              const spacingClasses = isCollapsed ? 'justify-center px-0 py-3' : 'gap-3 px-4 py-3';
              const stateClasses = isActive
                ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a2942]';
              return `group flex items-center ${spacingClasses} rounded-lg transition-all ${stateClasses}`;
            }}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && (
              <span className="font-medium whitespace-nowrap transition-all duration-200">
                {item.label}
              </span>
            )}
          </NavLink>
        ))}
        {!allowedItems.length && (
          <div className="text-xs text-gray-500 dark:text-gray-400 px-2 py-3 rounded-lg bg-gray-50 dark:bg-[#1a2942]">
            Sem permissões para exibir navegação.
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
          v1.0.0 | 2025
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
