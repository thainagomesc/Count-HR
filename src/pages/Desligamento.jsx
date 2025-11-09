'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useToast } from '@/components/ui/use-toast';
import { mockEmployees } from '@/lib/mockEmployees';
import { listPDISessionsByEmployee } from '@/lib/mockPDI';
import {
  addOffboarding,
  listOffboarding,
  listReasonsDistribution,
  loadOffboarding
} from '@/lib/mockOffboarding';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

const typeOptions = [
  { value: 'involuntario', label: 'Involuntário' },
  { value: 'voluntario', label: 'Voluntário' }
];

const reasonOptions = [
  'Baixa produtividade',
  'Redução/quadro',
  'Conduta',
  'Fim de contrato',
  'Melhor proposta',
  'Pessoal/Relocação',
  'Saúde',
  'Outro'
];

const noticeKinds = [
  { value: 'trabalhado', label: 'Trabalhado' },
  { value: 'indenizado', label: 'Indenizado' }
];

const colors = ['#0ea5e9', '#a855f7', '#22c55e', '#f97316', '#e11d48', '#14b8a6', '#facc15', '#64748b'];

const initialFormState = (employeeId = '') => ({
  employeeId,
  type: '',
  reason: '',
  otherReason: '',
  noticeDate: '',
  lastDay: '',
  noticeKind: '',
  ecacProtocol: '',
  attachmentName: '',
  notes: ''
});

const formatDate = (iso) => {
  if (!iso) return '-';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' }).format(new Date(iso));
};

const sanitize = (value = '') => value.replace(/\s+/g, ' ').replace(/"/g, '""').trim();

const exportOffboardingCsv = (records) => {
  if (!records.length || typeof window === 'undefined') return;
  const header = [
    'Colaborador',
    'Tipo',
    'Motivo',
    'Data aviso',
    'Último dia',
    'Aviso prévio',
    'Protocolo e-CAC',
    'Anexo',
    'Observações',
    'Criado em'
  ];

  const rows = records.map((record) => [
    record.employeeName,
    record.type === 'voluntario' ? 'Voluntário' : 'Involuntário',
    record.reason === 'Outro' && record.otherReason ? record.otherReason : record.reason,
    formatDate(record.noticeDateISO),
    formatDate(record.lastDayISO),
    record.noticeKind === 'indenizado' ? 'Indenizado' : 'Trabalhado',
    record.ecacProtocol || '—',
    record.attachmentName || '—',
    sanitize(record.notes || ''),
    formatDate(record.createdAtISO)
  ]);

  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(';'))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'desligamentos-count-hr.csv';
  link.click();
  URL.revokeObjectURL(url);
};

const Desligamento = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState(initialFormState());
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [offboardingList, setOffboardingList] = useState([]);
  const [reasonChartData, setReasonChartData] = useState([]);
  const [pdiHistory, setPdiHistory] = useState([]);
  const [errors, setErrors] = useState({});
  const [isClient, setIsClient] = useState(false);

  const employees = useMemo(
    () =>
      [...mockEmployees].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    []
  );

  useEffect(() => {
    loadOffboarding();
    setIsClient(true);
  }, []);

  useEffect(() => {
    setOffboardingList(listOffboarding());
    setReasonChartData(listReasonsDistribution());
  }, [isClient]);

  useEffect(() => {
    if (!employees.length) return;
    if (selectedEmployeeId) return;
    const firstId = String(employees[0].id);
    setSelectedEmployeeId(firstId);
    setFormData(initialFormState(firstId));
  }, [employees, selectedEmployeeId]);

  useEffect(() => {
    if (!selectedEmployeeId) {
      setPdiHistory([]);
      return;
    }
    const history = listPDISessionsByEmployee(selectedEmployeeId).sort(
      (a, b) => new Date(b.dateISO) - new Date(a.dateISO)
    );
    setPdiHistory(history);
  }, [selectedEmployeeId]);

  const currentEmployee = employees.find(
    (employee) => String(employee.id) === String(selectedEmployeeId)
  );

  const handleEmployeeChange = (value) => {
    setSelectedEmployeeId(value);
    setFormData((prev) => ({ ...prev, employeeId: value }));
    setErrors({});
  };

  const handleFieldChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setFormData((prev) => ({ ...prev, attachmentName: file ? file.name : '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.employeeId) newErrors.employeeId = 'Selecione um colaborador.';
    if (!formData.type) newErrors.type = 'Informe o tipo de desligamento.';
    if (!formData.reason) newErrors.reason = 'Informe o motivo.';
    if (formData.reason === 'Outro' && !formData.otherReason.trim()) {
      newErrors.otherReason = 'Descreva o motivo.';
    }
    if (!formData.noticeDate) newErrors.noticeDate = 'Informe a data do aviso.';
    if (!formData.lastDay) newErrors.lastDay = 'Informe o último dia.';
    if (!formData.noticeKind) newErrors.noticeKind = 'Informe o tipo de aviso prévio.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Revise as informações destacadas antes de salvar.',
        duration: 4000
      });
      return;
    }

    const employee = currentEmployee;
    const record = {
      id: Date.now().toString(),
      employeeId: formData.employeeId,
      employeeName: employee?.name || '',
      type: formData.type,
      reason: formData.reason,
      otherReason: formData.reason === 'Outro' ? formData.otherReason.trim() : undefined,
      noticeDateISO: formData.noticeDate,
      lastDayISO: formData.lastDay,
      noticeKind: formData.noticeKind,
      ecacProtocol: formData.ecacProtocol.trim() || undefined,
      attachmentName: formData.attachmentName || undefined,
      notes: formData.notes.trim() || undefined,
      createdAtISO: new Date().toISOString()
    };

    addOffboarding(record);
    setOffboardingList(listOffboarding());
    setReasonChartData(listReasonsDistribution());
    setFormData((prev) => initialFormState(prev.employeeId));
    toast({
      title: 'Desligamento registrado',
      description: `${employee?.name || 'Colaborador'} teve o processo salvo com sucesso.`,
      duration: 4000
    });
  };

  const documentSummary = () => {
    const employee = currentEmployee;
    const typeLabel =
      typeOptions.find((type) => type.value === formData.type)?.label || '—';
    const reasonLabel =
      formData.reason === 'Outro' ? formData.otherReason || 'Outro' : formData.reason;

    return {
      employeeName: employee?.name || 'Colaborador',
      department: employee?.department || '—',
      role: employee?.role || '—',
      typeLabel,
      reasonLabel
    };
  };

  const openPrintableDocument = (kind) => {
    if (typeof window === 'undefined') return;
    if (!formData.employeeId || !formData.noticeDate || !formData.lastDay) {
      toast({
        title: 'Informações insuficientes',
        description: 'Selecione o colaborador e preencha as datas para gerar o documento.',
        duration: 4000
      });
      return;
    }

    const { employeeName, role, department, typeLabel, reasonLabel } = documentSummary();
    const docTitle = kind === 'notice' ? 'Aviso Prévio' : 'Carta de Desligamento';
    const html = `
      <html lang="pt-BR">
        <head>
          <meta charset="UTF-8" />
          <title>${docTitle} - ${employeeName}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #0f172a; line-height: 1.6; }
            h1 { color: #0ea5e9; }
            .meta { margin-bottom: 16px; }
            .meta span { display: block; }
            .actions { margin-top: 24px; }
            button { padding: 12px 20px; background: #0ea5e9; border: none; color: #fff; border-radius: 6px; cursor: pointer; }
          </style>
        </head>
        <body>
          <h1>${docTitle}</h1>
          <div class="meta">
            <span><strong>Colaborador:</strong> ${employeeName}</span>
            <span><strong>Cargo:</strong> ${role}</span>
            <span><strong>Departamento:</strong> ${department}</span>
            <span><strong>Tipo:</strong> ${typeLabel}</span>
            <span><strong>Motivo:</strong> ${reasonLabel}</span>
            <span><strong>Data do aviso:</strong> ${formatDate(formData.noticeDate)}</span>
            <span><strong>Último dia:</strong> ${formatDate(formData.lastDay)}</span>
          </div>
          <p>Este documento confirma o ${docTitle.toLowerCase()} referente ao colaborador citado, conforme registros do sistema Count HR.</p>
          ${
            formData.notes
              ? `<p><strong>Observações:</strong> ${sanitize(formData.notes)}</p>`
              : ''
          }
          <div class="actions">
            <button onclick="window.print()">Imprimir / Salvar em PDF</button>
          </div>
        </body>
      </html>
    `;

    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write(html);
      newWindow.document.close();
      newWindow.focus();
    }
  };

  return (
    <>
      <Helmet>
        <title>Desligamento - Count HR</title>
        <meta
          name="description"
          content="Registro completo de desligamentos, documentos e análise de motivos."
        />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Desligamento</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Organize registros, gere documentos e acompanhe indicadores de saída.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 space-y-6"
        >
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Registrar Desligamento
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Centralize o processo e mantenha o compliance trabalhista.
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
                {employees.map((employee) => (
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
                Tipo <span className="text-purple-500">*</span>
              </label>
              <select
                value={formData.type}
                onChange={handleFieldChange('type')}
                className="select-base"
              >
                <option value="">Selecione</option>
                {typeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.type && <p className="text-xs text-red-500 mt-1">{errors.type}</p>}
            </div>

            <div>
              <label className="label-base">
                Motivo <span className="text-purple-500">*</span>
              </label>
              <select
                value={formData.reason}
                onChange={handleFieldChange('reason')}
                className="select-base"
              >
                <option value="">Selecione</option>
                {reasonOptions.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
              {errors.reason && <p className="text-xs text-red-500 mt-1">{errors.reason}</p>}
            </div>

            {formData.reason === 'Outro' && (
              <div>
                <label className="label-base">
                  Detalhe o motivo
                </label>
                <input
                  type="text"
                  value={formData.otherReason}
                  onChange={handleFieldChange('otherReason')}
                  className="input-base"
                  placeholder="Ex: oportunidade internacional"
                />
                {errors.otherReason && (
                  <p className="text-xs text-red-500 mt-1">{errors.otherReason}</p>
                )}
              </div>
            )}

            <div>
              <label className="label-base">
                Data do aviso <span className="text-purple-500">*</span>
              </label>
              <input
                type="date"
                value={formData.noticeDate}
                onChange={handleFieldChange('noticeDate')}
                className="input-base"
              />
              {errors.noticeDate && (
                <p className="text-xs text-red-500 mt-1">{errors.noticeDate}</p>
              )}
            </div>

            <div>
              <label className="label-base">
                Último dia <span className="text-purple-500">*</span>
              </label>
              <input
                type="date"
                value={formData.lastDay}
                onChange={handleFieldChange('lastDay')}
                className="input-base"
              />
              {errors.lastDay && (
                <p className="text-xs text-red-500 mt-1">{errors.lastDay}</p>
              )}
            </div>

            <div>
              <label className="label-base">
                Aviso prévio <span className="text-purple-500">*</span>
              </label>
              <select
                value={formData.noticeKind}
                onChange={handleFieldChange('noticeKind')}
                className="select-base"
              >
                <option value="">Selecione</option>
                {noticeKinds.map((kind) => (
                  <option key={kind.value} value={kind.value}>
                    {kind.label}
                  </option>
                ))}
              </select>
              {errors.noticeKind && (
                <p className="text-xs text-red-500 mt-1">{errors.noticeKind}</p>
              )}
            </div>

            <div>
              <label className="label-base">
                Protocolo e-CAC
              </label>
              <input
                type="text"
                value={formData.ecacProtocol}
                onChange={handleFieldChange('ecacProtocol')}
                className="input-base"
                placeholder="0000-0000-0000"
              />
            </div>

            <div>
              <label className="label-base">
                Upload de documentos
              </label>
              <input
                type="file"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 dark:text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-600 hover:file:bg-purple-100"
              />
              {formData.attachmentName && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {formData.attachmentName}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="label-base">
              Observações
            </label>
            <textarea
              value={formData.notes}
              onChange={handleFieldChange('notes')}
              rows={3}
              className="textarea-base"
              placeholder="Detalhe acordos, responsabilidades pendentes ou riscos."
            />
          </div>

          <div className="flex flex-wrap gap-3 justify-end">
            <button
              type="button"
              onClick={() => openPrintableDocument('notice')}
              className="px-5 py-3 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#1a2942] transition"
              aria-label="Gerar aviso prévio"
            >
              Gerar Aviso Prévio
            </button>
            <button
              type="button"
              onClick={() => openPrintableDocument('letter')}
              className="px-5 py-3 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#1a2942] transition"
              aria-label="Gerar carta de desligamento"
            >
              Gerar Carta de Desligamento
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-purple-500 hover:bg-purple-600 text-white font-semibold transition"
              aria-label="Salvar registro de desligamento"
            >
              Salvar registro
            </button>
          </div>
        </form>

        <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Motivos de Desligamento
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Acompanhe a distribuição para priorizar planos de ação.
              </p>
            </div>
            <button
              type="button"
              onClick={() => exportOffboardingCsv(offboardingList)}
              disabled={!offboardingList.length}
              className="px-5 py-3 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-[#1a2942] transition"
              aria-label="Exportar CSV de desligamentos"
            >
              Exportar CSV
            </button>
          </header>

          <div className="h-72">
            {reasonChartData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reasonChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={4}
                  >
                    {reasonChartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={colors[index % colors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #1e293b',
                      borderRadius: '0.75rem',
                      color: '#f8fafc'
                    }}
                    formatter={(value) => [`${value} registro(s)`, 'Quantidade']}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400 text-sm">
                Registre desligamentos para visualizar o gráfico.
              </div>
            )}
          </div>
        </section>

        <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Histórico do Colaborador
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Sessões 1:1 registradas para {currentEmployee?.name || 'este colaborador'}.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-200 dark:border-gray-800">
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Data</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Progresso</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Nota</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Promoção</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Observações</th>
                </tr>
              </thead>
              <tbody>
                {pdiHistory.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-gray-500 dark:text-gray-400"
                    >
                      Nenhuma sessão PDI encontrada.
                    </td>
                  </tr>
                )}
                {pdiHistory.map((session) => (
                  <tr
                    key={session.id}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/70 dark:hover:bg-[#1a2942]"
                  >
                    <td className="py-3 px-4 text-gray-900 dark:text-white">
                      {new Intl.DateTimeFormat('pt-BR', {
                        dateStyle: 'short',
                        timeStyle: 'short'
                      }).format(new Date(session.dateISO))}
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

        <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Registros recentes
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Visualize todos os desligamentos lançados no sistema.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-200 dark:border-gray-800">
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Colaborador</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Tipo</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Motivo</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Aviso</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Último dia</th>
                  <th className="py-3 px-4 text-gray-600 dark:text-gray-400">Observações</th>
                </tr>
              </thead>
              <tbody>
                {offboardingList.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-6 text-center text-gray-500 dark:text-gray-400"
                    >
                      Nenhum desligamento cadastrado.
                    </td>
                  </tr>
                )}
                {offboardingList.map((record) => (
                  <tr
                    key={record.id}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/70 dark:hover:bg-[#1a2942]"
                  >
                    <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">
                      {record.employeeName}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                      {record.type === 'voluntario' ? 'Voluntário' : 'Involuntário'}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                      {record.reason === 'Outro' && record.otherReason
                        ? record.otherReason
                        : record.reason}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                      {record.noticeKind === 'indenizado' ? 'Indenizado' : 'Trabalhado'}
                    </td>
                    <td className="py-3 px-4 text-gray-900 dark:text-white">
                      {formatDate(record.lastDayISO)}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                      {record.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
};

export default Desligamento;

