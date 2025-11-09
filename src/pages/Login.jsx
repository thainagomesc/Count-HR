import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import Logo from '@/components/Logo';

const Login = () => {
  const { login, isDemoMode } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(form);
      toast({
        title: 'Bem-vindo de volta',
        description: 'Autenticação realizada com sucesso.'
      });
      navigate(from, { replace: true });
    } catch (error) {
      if (!isDemoMode) {
        toast({
          title: 'Erro ao entrar',
          description: error.message || 'Verifique suas credenciais e tente novamente.',
          variant: 'destructive'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    toast({
      title: 'Recuperação em breve',
      description: 'Funcionalidade em desenvolvimento. Contate o administrador.'
    });
  };

  return (
    <>
      <Helmet>
        <title>Entrar - Count HR</title>
      </Helmet>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f1f3a] via-[#101a32] to-[#0a1224] px-4">
        <div className="w-full max-w-lg bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl shadow-2xl shadow-purple-500/20 p-8">
          <Logo
            alignment="center"
            className="mb-6"
            titleClassName="text-3xl font-bold text-white"
            taglineClassName="text-sm text-white/70 mt-1"
          />
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white">Acessar painel</h1>
            <p className="text-white/60 mt-2">Utilize suas credenciais corporativas para continuar</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-white mb-2">E-mail corporativo</label>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                className="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
                placeholder="nome@empresa.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">Senha</label>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                className="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
                placeholder="••••••••"
                required
              />
              {isDemoMode && (
                <p className="text-xs text-white/60 mt-1">
                  Modo demonstração ativo — qualquer combinação será aceita.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-500 to-cyan-400 text-white font-semibold shadow-lg shadow-purple-500/30 hover:opacity-95 transition disabled:opacity-60"
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm text-white/70">
            <span>Precisa de ajuda?</span>
            <button type="button" onClick={handleForgotPassword} className="underline">
              Esqueci a senha
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
