import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Bell, AlertTriangle, Users, ShieldCheck, X } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { PAGES, DEFAULT_ROLE_SETS } from '@/lib/permissions';

const Settings = () => {
  const { isDark, toggleTheme } = useTheme();
  const { toast } = useToast();
  const { users, createUser, updateUserPermissions } = useAuth();

  const [absenteeismThreshold, setAbsenteeismThreshold] = useState(5);
  const [turnoverThreshold, setTurnoverThreshold] = useState(3);

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'viewer',
    permissions: DEFAULT_ROLE_SETS.viewer
  });

  const [permissionModal, setPermissionModal] = useState({
    open: false,
    email: '',
    name: '',
    permissions: []
  });

  const pageList = useMemo(() => Object.values(PAGES), []);

  const handleThemeSave = () => {
    toast({
      title: 'Configurações salvas',
      description: 'Suas preferências foram atualizadas com sucesso!'
    });
  };

  const handleCreateUser = (event) => {
    event.preventDefault();
    try {
      createUser(newUser);
      toast({
        title: 'Usuário criado',
        description: `${newUser.name} agora tem acesso ao Count HR.`
      });
      setNewUser({
        name: '',
        email: '',
        password: '',
        role: 'viewer',
        permissions: DEFAULT_ROLE_SETS.viewer
      });
    } catch (error) {
      toast({
        title: 'Erro ao criar usuário',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const togglePermissionForNewUser = (pageKey) => {
    setNewUser((prev) => {
      const exists = prev.permissions.includes(pageKey);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((key) => key !== pageKey)
          : [...prev.permissions, pageKey]
      };
    });
  };

  const handleRoleChange = (role) => {
    setNewUser((prev) => ({
      ...prev,
      role,
      permissions: DEFAULT_ROLE_SETS[role] || []
    }));
  };

  const openPermissionModal = (user) => {
    setPermissionModal({
      open: true,
      email: user.email,
      name: user.name,
      permissions: user.permissions
    });
  };

  const toggleModalPermission = (pageKey) => {
    setPermissionModal((prev) => {
      const exists = prev.permissions.includes(pageKey);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((key) => key !== pageKey)
          : [...prev.permissions, pageKey]
      };
    });
  };

  const savePermissionModal = () => {
    updateUserPermissions(permissionModal.email, permissionModal.permissions);
    toast({
      title: 'Permissões atualizadas',
      description: `Os acessos de ${permissionModal.name} foram atualizados.`
    });
    setPermissionModal({ open: false, email: '', name: '', permissions: [] });
  };

  return (
    <>
      <Helmet>
        <title>Configurações - Count HR</title>
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Configurações</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Personalize sua experiência no Count HR
          </p>
        </div>

        <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-lg bg-cyan-500/10">
              <Bell className="w-6 h-6 text-cyan-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Aparência</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Personalize o tema da interface</p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1a2942] rounded-lg">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Tema Escuro</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Ative o modo escuro para reduzir o cansaço visual
              </p>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative w-14 h-7 rounded-full transition-colors ${
                isDark ? 'bg-cyan-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                  isDark ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <Button onClick={handleThemeSave} className="mt-4 w-full bg-cyan-500 hover:bg-cyan-600">
            Salvar Aparência
          </Button>
        </div>

        <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-lg bg-cyan-500/10">
              <AlertTriangle className="w-6 h-6 text-cyan-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Alertas automatizados</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Configure limites para notificações</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                Limite de Absenteísmo (%)
              </label>
              <input
                type="number"
                value={absenteeismThreshold}
                onChange={(event) => setAbsenteeismThreshold(Number(event.target.value))}
                className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-[#1a2942] border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-gray-900 dark:text-white"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Você será notificado quando o absenteísmo ultrapassar este valor.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                Limite de Turnover (%)
              </label>
              <input
                type="number"
                value={turnoverThreshold}
                onChange={(event) => setTurnoverThreshold(Number(event.target.value))}
                className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-[#1a2942] border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-gray-900 dark:text-white"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Você será notificado quando o turnover ultrapassar este valor.
              </p>
            </div>
          </div>
        </div>

        <section
          id="usuarios"
          className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 space-y-6"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-purple-500/10">
              <Users className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Usuários & Acessos</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Controle quem pode acessar cada módulo do Count HR
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateUser} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label-base">Nome completo</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(event) => setNewUser((prev) => ({ ...prev, name: event.target.value }))}
                  className="input-base"
                  placeholder="Ex: Ana Carvalho"
                  required
                />
              </div>
              <div>
                <label className="label-base">E-mail corporativo</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(event) => setNewUser((prev) => ({ ...prev, email: event.target.value }))}
                  className="input-base"
                  placeholder="nome@empresa.com"
                  required
                />
              </div>
              <div>
                <label className="label-base">Senha temporária</label>
                <input
                  type="text"
                  value={newUser.password}
                  onChange={(event) => setNewUser((prev) => ({ ...prev, password: event.target.value }))}
                  className="input-base"
                  placeholder="Defina uma senha inicial"
                  required
                />
              </div>
              <div>
                <label className="label-base">Função / Role</label>
                <select
                  value={newUser.role}
                  onChange={(event) => handleRoleChange(event.target.value)}
                  className="select-base"
                >
                  <option value="admin">Administrador</option>
                  <option value="hr">RH</option>
                  <option value="manager">Gestor</option>
                  <option value="viewer">Visualizador</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-500" />
                Permissões por página
              </p>
              <div className="flex flex-wrap gap-2">
                {pageList.map((page) => {
                  const active = newUser.permissions.includes(page.key);
                  return (
                    <button
                      type="button"
                      key={page.key}
                      onClick={() => togglePermissionForNewUser(page.key)}
                      className={`px-3 py-1.5 rounded-xl border text-sm transition ${
                        active
                          ? 'bg-purple-500/90 border-purple-400 text-white'
                          : 'bg-white/5 border-white/20 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      {page.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button type="submit" className="w-full bg-purple-500 hover:bg-purple-600">
              Criar usuário
            </Button>
          </form>

          <div className="space-y-4 mt-8">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-500" />
              Usuários cadastrados
            </h4>
            <div className="space-y-3">
              {users.map((registeredUser) => (
                <div
                  key={registeredUser.email}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl"
                >
                  <div>
                    <p className="text-gray-900 dark:text-white font-semibold">{registeredUser.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{registeredUser.email}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {registeredUser.permissions.map((perm) => (
                        <span
                          key={perm}
                          className="text-xs px-2 py-1 rounded-full bg-purple-500/10 text-purple-500 border border-purple-500/20"
                        >
                          {PAGES[perm]?.label || perm}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-500 text-xs font-semibold">
                      {registeredUser.role.toUpperCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => openPermissionModal(registeredUser)}
                      className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1a2942] transition"
                    >
                      Permissões
                    </button>
                  </div>
                </div>
              ))}
              {!users.length && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Nenhum usuário cadastrado até o momento.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>

      {permissionModal.open && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4">
          <div className="bg-white/95 dark:bg-[#0f1f3a]/95 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl shadow-purple-500/30 w-full max-w-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Permissões de {permissionModal.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{permissionModal.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setPermissionModal({ open: false, email: '', name: '', permissions: [] })}
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-[#1a2942] flex items-center justify-center text-gray-600 dark:text-gray-300"
                aria-label="Fechar modal de permissões"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {pageList.map((page) => {
                const active = permissionModal.permissions.includes(page.key);
                return (
                  <button
                    type="button"
                    key={page.key}
                    onClick={() => toggleModalPermission(page.key)}
                    className={`px-3 py-1.5 rounded-xl border text-sm transition ${
                      active
                        ? 'bg-purple-500/90 border-purple-400 text-white'
                        : 'bg-white/5 border-white/20 text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    {page.label}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setPermissionModal({ open: false, email: '', name: '', permissions: [] })}
                className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={savePermissionModal}
                className="px-5 py-2 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-semibold"
              >
                Salvar alterações
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Settings;
