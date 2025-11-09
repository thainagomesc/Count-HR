import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useToast } from '@/components/ui/use-toast';
import HoursBankChart from '@/components/charts/HoursBankChart';
import {
  getAvailableMonths,
  getTimeClockRows,
  hoursBankByDept,
  recalcEmployeeMonth
} from '@/lib/mockTimeClock';

const minutesToLabel = (minutes, { showSign = false } = {}) => {
  const hours = (Math.abs(minutes) / 60).toFixed(2).replace('.', ',');
  if (showSign) {
    const sign = minutes > 0 ? '+' : minutes < 0 ? '-' : '';
    return `${sign}${hours} h`;
  }
  return `${hours} h`;
};

const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

const formatMonthLabel = (month) => {
  if (!month) return '';
  const [year, monthIndex] = month.split('-');
  const date = new Date(Number(year), Number(monthIndex) - 1, 1);
  return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
};

const TimeClock = () => {
  const months = getAvailableMonths();
  const defaultMonth = months[0] ?? '';
  const { toast } = useToast();
  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [restModal, setRestModal] = useState({ open: false, employee: null, date: '', hours: '' });

  const rows = useMemo(() => getTimeClockRows(selectedMonth), [selectedMonth]);

  const departments = useMemo(() => {
    const set = new Set(rows.map((row) => row.department));
    return Array.from(set);
  }, [rows]);

  const employees = useMemo(() => {
    const set = new Set(rows.map((row) => `${row.employeeId}::${row.employeeName}`));
    return Array.from(set).map((entry) => {
      const [employeeId, employeeName] = entry.split('::');
      return { employeeId, employeeName };
    });
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const departmentMatch = departmentFilter ? row.department === departmentFilter : true;
      const employeeMatch = employeeFilter ? row.employeeId === employeeFilter : true;
      return departmentMatch && employeeMatch;
    });
  }, [rows, departmentFilter, employeeFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedMonth, departmentFilter, employeeFilter]);

  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / perPage));
  const paginatedRows = filteredRows.slice((currentPage - 1) * perPage, currentPage * perPage);

  const totals = useMemo(() => {
    return filteredRows.reduce(
      (acc, row) => {
        acc.workedMin += row.workedMin;
        acc.extraMin += row.extraMin;
        acc.bankMin += row.bankMin;
        const hasAbsenceNote = (row.notes || '').toLowerCase().includes('aus');
        if (hasAbsenceNote || row.workedMin <= 0) {
          acc.absences += 1;
        }
        return acc;
      },
      { workedMin: 0, extraMin: 0, bankMin: 0, absences: 0 }
    );
  }, [filteredRows]);

  const chartData = useMemo(
    () => hoursBankByDept(selectedMonth).map((item) => ({ department: item.department, bankMin: item.bankMin })),
    [selectedMonth]
  );

  const handleExportCsv = () => {
    if (!filteredRows.length) {
      toast({
        title: 'Sem marcações',
        description: 'Não há registros para exportar no período selecionado.'
      });
      return;
    }

    const header = [
      'Colaborador',
      'Departamento',
      'Data',
      'Entrada',
      'Saída',
      'Intervalo (min)',
      'Horas trabalhadas',
      'Horas extras',
      'Banco de horas',
      'Observações'
    ];

    const rowsCsv = filteredRows.map((row) => [
      row.employeeName,
      row.department,
      formatDate(row.date),
      row.in,
      row.out,
      row.breakMin,
      minutesToLabel(row.workedMin),
      minutesToLabel(row.extraMin, { showSign: true }),
      minutesToLabel(row.bankMin, { showSign: true }),
      row.notes || ''
    ]);

    const csv = [header, ...rowsCsv]
      .map((line) => line.map((cell) => `"${cell}"`).join(';'))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ponto-eletronico-${selectedMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSendToPayroll = () => {
    const payload = {
      month: selectedMonth,
      totals,
      rows: filteredRows
    };
    console.log('Enviar para Folha', payload);
    toast({
      title: 'Envio programado',
      description: 'Os dados do período foram encaminhados para a Folha (simulação).'
    });
  };

  const handleScheduleRest = (row) => {
    setRestModal({ open: true, employee: row, date: '', hours: '' });
  };

  const closeRestModal = () => {
    setRestModal({ open: false, employee: null, date: '', hours: '' });
  };

  const confirmRestModal = () => {
    if (!restModal.date || !restModal.hours) {
      toast({
        title: 'Dados incompletos',
        description: 'Informe a data e as horas para agendar o descanso.'
      });
      return;
    }
    console.log('Agendar descanso', {
      employeeId: restModal.employee?.employeeId,
      date: restModal.date,
      hours: restModal.hours
    });
    toast({
      title: 'Descanso agendado',
      description: 'O colaborador será notificado do descanso programado.'
    });
    closeRestModal();
  };

  const handleRecalc = (employeeId) => {
    const result = recalcEmployeeMonth(employeeId, selectedMonth);
    console.log('Recalcular colaborador', result);
    toast({
      title: 'Saldo recalculado',
      description: 'Banco de horas atualizado para o colaborador.'
    });
  };

  const handleUseForOffboarding = (row) => {
    console.log('onUseForOffboarding', {
      employeeId: row.employeeId,
      extraMin: row.extraMin,
      bankMin: row.bankMin
    });
  };

  const summaryCards = [
    { title: 'Horas trabalhadas', value: minutesToLabel(totals.workedMin) },
    { title: 'Horas extras pagáveis', value: minutesToLabel(totals.extraMin) },
    { title: 'Saldo do banco', value: minutesToLabel(totals.bankMin, { showSign: true }) },
    { title: 'Dias ausentes', value: totals.absences.toString() }
  ];

  return (
    <>
      <Helmet>
        <title>Ponto Eletrônico - Count HR</title>
        <meta
          name="description"
          content="Gestão completa das marcações de ponto eletrônico e bancos de horas."
        />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Ponto Eletrônico</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Visualize marcações, acompanhe o banco de horas e prepare o envio para a folha.
          </p>
        </div>

        <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label-base">Período (mês/ano)</label>
              <select
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                className="select-base"
              >
                {months.map((month) => (
                  <option key={month} value={month}>
                    {formatMonthLabel(month)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-base">Departamento</label>
              <select
                value={departmentFilter}
                onChange={(event) => setDepartmentFilter(event.target.value)}
                className="select-base"
              >
                <option value="">Todos</option>
                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-base">Colaborador</label>
              <select
                value={employeeFilter}
                onChange={(event) => setEmployeeFilter(event.target.value)}
                className="select-base"
              >
                <option value="">Todos</option>
                {employees.map((employee) => (
                  <option key={employee.employeeId} value={employee.employeeId}>
                    {employee.employeeName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-end">
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-5 py-3 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#1a2942] transition"
            >
              Exportar CSV
            </button>
            <button
              type="button"
              onClick={handleSendToPayroll}
              className="px-6 py-3 rounded-lg bg-purple-500 hover:bg-purple-600 text-white font-semibold transition"
            >
              Enviar para Folha
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {summaryCards.map((card) => (
            <div
              key={card.title}
              className="bg-white/90 dark:bg-[#0f1f3a]/90 rounded-xl border border-gray-200 dark:border-gray-800 p-4 card-shadow"
            >
              <p className="text-sm text-gray-500 dark:text-gray-400">{card.title}</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-2">
                {card.value}
              </p>
            </div>
          ))}
        </div>

        <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Banco de horas por departamento
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Distribuição do saldo atual de banco de horas.
              </p>
            </div>
          </div>
          <HoursBankChart data={chartData} />
        </section>

        <section className="bg-white/90 dark:bg-[#0f1f3a]/90 backdrop-blur-sm rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Marcações do período
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Registros filtrados para {formatMonthLabel(selectedMonth)}.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400">
                  <th className="py-3 px-4">Colaborador</th>
                  <th className="py-3 px-4">Departamento</th>
                  <th className="py-3 px-4">Data</th>
                  <th className="py-3 px-4">Entrada</th>
                  <th className="py-3 px-4">Saída</th>
                  <th className="py-3 px-4">Intervalo</th>
                  <th className="py-3 px-4">Horas trabalhadas</th>
                  <th className="py-3 px-4">Horas extras</th>
                  <th className="py-3 px-4">Banco</th>
                  <th className="py-3 px-4">Observações</th>
                  <th className="py-3 px-4">Ações</th>
                </tr>
              </thead>
              <tbody>
                {!paginatedRows.length && (
                  <tr>
                    <td colSpan={11} className="py-6 text-center text-gray-500 dark:text-gray-400">
                      Nenhuma marcação encontrada para os filtros selecionados.
                    </td>
                  </tr>
                )}
                {paginatedRows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50/70 dark:hover:bg-[#1a2942]"
                  >
                    <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">
                      {row.employeeName}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{row.department}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{formatDate(row.date)}</td>
                    <td className="py-3 px-4 text-gray-900 dark:text-white">{row.in}</td>
                    <td className="py-3 px-4 text-gray-900 dark:text-white">{row.out}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{row.breakMin} min</td>
                    <td className="py-3 px-4 text-gray-900 dark:text-white">{minutesToLabel(row.workedMin)}</td>
                    <td className="py-3 px-4 text-emerald-600 dark:text-emerald-300">
                      {minutesToLabel(row.extraMin, { showSign: true })}
                    </td>
                    <td className="py-3 px-4 text-blue-600 dark:text-blue-300">
                      {minutesToLabel(row.bankMin, { showSign: true })}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">
                      {row.notes || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => handleScheduleRest(row)}
                          className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#1a2942] transition"
                          aria-label={`Agendar descanso para ${row.employeeName}`}
                        >
                          Agendar Descanso
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRecalc(row.employeeId)}
                          className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#1a2942] transition"
                          aria-label={`Recalcular saldo de ${row.employeeName}`}
                        >
                          Recalcular
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUseForOffboarding(row)}
                          className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-[#1a2942] text-gray-800 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-[#243b63] transition"
                          aria-label={`Usar dados no desligamento para ${row.employeeName}`}
                        >
                          Usar no Desligamento
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Exibindo {paginatedRows.length ? (currentPage - 1) * perPage + 1 : 0}-
              {(currentPage - 1) * perPage + paginatedRows.length} de {filteredRows.length} marcações
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50"
              >
                Próxima
              </button>
            </div>
          </div>
        </section>
      </div>

      {restModal.open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white dark:bg-[#0f1f3a] border border-gray-200 dark:border-gray-800 rounded-xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Agendar descanso - {restModal.employee?.employeeName}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="label-base">Data</label>
                <input
                  type="date"
                  value={restModal.date}
                  onChange={(event) => setRestModal((prev) => ({ ...prev, date: event.target.value }))}
                  className="input-base"
                />
              </div>
              <div>
                <label className="label-base">Horas liberadas</label>
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  value={restModal.hours}
                  onChange={(event) => setRestModal((prev) => ({ ...prev, hours: event.target.value }))}
                  className="input-base"
                  placeholder="Ex: 4"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeRestModal}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmRestModal}
                className="px-4 py-2 rounded-lg bg-purple-500 hover:bg-purple-600 text-white font-semibold"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TimeClock;
