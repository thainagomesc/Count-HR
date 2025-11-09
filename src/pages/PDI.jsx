'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useToast } from '@/components/ui/use-toast';
import { mockEmployees } from '@/lib/mockEmployees';
import { addPDISession, listPDISessionsByEmployee, loadPDI } from '@/lib/mockPDI';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

const initialFormState = (employeeId = '') => ({
  employeeId,
  dateISO: '',
  goals: '',
  progress: '',
  rating: '',
  promoReady: false,
  notes: ''
});

const formatDateTime = (iso) => {
  if (!iso) return '-';
  const date = new Date(iso);
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(date);
};

const sanitizeText = (value = '') =>
  value.replace(/\s+/g, ' ').replace(/"/g, '""').trim();

const exportToCsv = (sessions, employeeName) => {
  if (!sessions.length || typeof window === 'undefined') return;
  const header = [
    'Data',
    'Objetivos',
    'Progresso (%)',
    'Nota',
    'Promoção/Ajuste',
    'Observações'
  ];

  const rows = sessions.map((session) => [
    formatDateTime(session.dateISO),
    sanitizeText(session.goals),
    session.progress,
    session.rating,
    session.promoReady ? 'Sim' : 'Não',
    sanitizeText(session.notes || '')
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(';'))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `pdi-${employeeName || 'colaborador'}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const PDI = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState(initialFormState());
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [sessions, setSessions] = useState([]);
  const [isClient, setIsClient] = useState(false);
  const [errors, setErrors] = useState({});

  const employeesList = useMemo(
    () =>
      [...mockEmployees].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    []
  );

  useEffect(() => {
    loadPDI();
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!employeesList.length) return;
    if (selectedEmployeeId) return;
    const firstEmployeeId = String(employeesList[0].id);
    setSelectedEmployeeId(firstEmployeeId);
    setFormData(initialFormState(firstEmployeeId));
  }, [employeesList, selectedEmployeeId]);

  useEffect(() => {
    if (!selectedEmployeeId) {
      setSessions([]);
      return;
    }
    const data = listPDISessionsByEmployee(selectedEmployeeId).sort(
      (a, b) => new Date(b.dateISO) - new Date(a.dateISO)
    );
    setSessions(data);
  }, [selectedEmployeeId, isClient]);

  const currentEmployee = employeesList.find(
    (emp) => String(emp.id) === String(selectedEmployeeId)
  );

  const chartData = useMemo(() => {
    return [...sessions]
      .sort((a, b) => new Date(a.dateISO) - new Date(b.dateISO))
      .map((session, index) => ({
        label: `Sessão ${index + 1}`,
        progresso: session.progress,
        nota: session.rating
      }));
  }, [sessions]);

  const handleEmployeeChange = (value) => {
    setSelectedEmployeeId(value);
    setFormData((prev) => ({ ...prev, employeeId: value }));
    setErrors({});
  };

  const handleFieldChange = (field) => (event) => {
    const value = field === 'promoReady' ? event.target.checked : event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.employeeId) newErrors.employeeId = 'Selecione um colaborador.';
    if (!formData.dateISO) newErrors.dateISO = 'Informe data e hora.';
    if (!formData.goals.trim()) newErrors.goals = 'Descreva os objetivos.';
    if (formData.progress === '' || Number(formData.progress) < 0 || Number(formData.progress) > 100) {
      newErrors.progress = 'Informe o progresso entre 0 e 100.';
    }
    if (formData.rating === '' || Number(formData.rating) < 0 || Number(formData.rating) > 10) {
      newErrors.rating = 'Informe a nota entre 0 e 10.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Revise os campos destacados antes de salvar a sessão.',
        duration: 4000
      });
      return;
    }

    const employee = employeesList.find(
      (emp) => String(emp.id) === String(formData.employeeId)
    );
    const session = {
      id: Date.now().toString(),
      employeeId: formData.employeeId,
      employeeName: employee?.name || '',
      dateISO: formData.dateISO,
      goals: formData.goals.trim(),
      progress: Number(formData.progress),
      rating: Number(formData.rating),
      promoReady: Boolean(formData.promoReady),
      notes: formData.notes.trim()
    };

    addPDISession(session);
    setSessions(listPDISessionsByEmployee(formData.employeeId).sort(
      (a, b) => new Date(b.dateISO) - new Date(a.dateISO)
    ));
    setFormData((prev) => initialFormState(prev.employeeId));
    setErrors({});

    toast({
      title: '1:1 registrada',
      description: `Sessão adicionada para ${employee?.name || 'colaborador'}.`,
      duration: 4000
    });
  };

  return (
    <>
      <Helmet>
        <title>PDI (1:1) - Count HR</title>
        <meta
          name="description"
          content="Gestão de sessões 1:1, metas e evolução dos colaboradores."
        />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">PDI (1:1)</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Agende, registre e acompanhe o progresso das conversas individuais com sua equipe.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 space-y-6"
        >
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Agendar 1:1</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Defina a próxima sessão e registre os principais combinados.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-base">
                Colaborador <span className="text-purple-500">*</span>
              </label>
              <select
                value={selectedEmployeeId}
                onChange={(event) => handleEmployeeChange(event.target.value)}
                className="select-base"
              >
                {employeesList.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}
                  </option>
                ))}
              </select>
              {errors.employeeId && (
                <p className="text-xs text-red-500 mt-1">{errors.employeeId}</p>
              )}
            </div>

            <div>
              <label className="label-base">
                Data e hora <span className="text-purple-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={formData.dateISO}
                onChange={handleFieldChange('dateISO')}
                className="input-base"
              />
              {errors.dateISO && <p className="text-xs text-red-500 mt-1">{errors.dateISO}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="label-base">
                Objetivos e metas <span className="text-purple-500">*</span>
              </label>
              <textarea
                value={formData.goals}
                onChange={handleFieldChange('goals')}
                rows={3}
                className="textarea-base"
                placeholder="Detalhe os temas, metas e entregáveis combinados."
              />
              {errors.goals && <p className="text-xs text-red-500 mt-1">{errors.goals}</p>}
            </div>

            <div>
              <label className="label-base">
                Progresso (%) <span className="text-purple-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.progress}
                onChange={handleFieldChange('progress')}
                className="input-base"
                placeholder="0 a 100"
              />
              {errors.progress && <p className="text-xs text-red-500 mt-1">{errors.progress}</p>}
            </div>

            <div>
              <label className="label-base">
                Nota de desempenho (0–10) <span className="text-purple-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.5"
                value={formData.rating}
                onChange={handleFieldChange('rating')}
                className="input-base"
                placeholder="0 a 10"
              />
              {errors.rating && <p className="text-xs text-red-500 mt-1">{errors.rating}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-[#1a2942] border border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Apto a promoção/aumento?
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Indique se o colaborador está preparado para próximos passos.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={formData.promoReady}
                onClick={() =>
                  setFormData((prev) => ({ ...prev, promoReady: !prev.promoReady }))
                }
                className={`relative w-14 h-7 rounded-full transition-colors ${
                  formData.promoReady ? 'bg-emerald-500' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                    formData.promoReady ? 'translate-x-7' : ''
                  }`}
                />
                <span className="sr-only">Alternar aptidão</span>
              </button>
            </div>

            <div>
              <label className="label-base">
                Observações gerais
              </label>
              <textarea
                value={formData.notes}
                onChange={handleFieldChange('notes')}
                rows={3}
                className="textarea-base"
                placeholder="Registre decisões, riscos ou encaminhamentos."
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-end">
            <button
              type="submit"
              aria-label="Salvar sessão de 1:1"
              className="px-6 py-3 rounded-lg bg-purple-500 hover:bg-purple-600 text-white font-semibold transition"
            >
              Salvar 1:1
            </button>
          </div>
        </form>

        <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 space-y-6">
          <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Histórico de 1:1 do colaborador
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Consulte todas as sessões registradas e exporte para compartilhar com a liderança.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <select
                value={selectedEmployeeId}
                onChange={(event) => handleEmployeeChange(event.target.value)}
                className="select-base flex-1"
                aria-label="Selecionar colaborador do histórico"
              >
                {employeesList.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => exportToCsv(sessions, currentEmployee?.name)}
                disabled={!sessions.length}
                aria-label="Exportar histórico de 1:1 em CSV"
                className="px-5 py-3 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-[#1a2942] transition"
              >
                Exportar CSV
              </button>
            </div>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-200 dark:border-gray-800">
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Data</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Metas</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Progresso</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Nota</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Promoção</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Observações</th>
                </tr>
              </thead>
              <tbody>
                {sessions.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-6 text-center text-gray-500 dark:text-gray-400"
                    >
                      Nenhuma sessão registrada para este colaborador.
                    </td>
                  </tr>
                )}
                {sessions.map((session) => (
                  <tr
                    key={session.id}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/70 dark:hover:bg-[#1a2942]"
                  >
                    <td className="py-3 px-4 text-gray-900 dark:text-white">
                      {formatDateTime(session.dateISO)}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                      {session.goals.length > 80
                        ? `${session.goals.slice(0, 80)}...`
                        : session.goals}
                    </td>
                    <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">
                      {session.progress}%
                    </td>
                    <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">
                      {session.rating}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          session.promoReady
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                        }`}
                      >
                        {session.promoReady ? 'Pronto' : 'Em evolução'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                      {session.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Evolução de Metas
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Visualize o progresso das últimas sessões de {currentEmployee?.name || 'colaborador'}.
              </p>
            </div>
          </div>

          <div className="h-72">
            {chartData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.2} />
                  <XAxis dataKey="label" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #1e293b',
                      borderRadius: '0.75rem',
                      color: '#f8fafc'
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="progresso"
                    stroke="#22d3ee"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    name="Progresso (%)"
                  />
                  <Line
                    type="monotone"
                    dataKey="nota"
                    stroke="#a855f7"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    name="Nota"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400 text-sm">
                Cadastre pelo menos uma sessão para visualizar a evolução.
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
};

export default PDI;


