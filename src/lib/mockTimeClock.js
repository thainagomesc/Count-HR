const toMinutes = (hours) => {
  const [h, m] = hours.split(':').map(Number);
  return h * 60 + (m || 0);
};

const makeMark = (employeeId, employeeName, department, date, start, end, breakMin, extraMin = 0, bankMin = 0, notes = '') => {
  const workedMin = toMinutes(end) - toMinutes(start) - breakMin;
  return {
    employeeId,
    employeeName,
    department,
    date,
    in: start,
    out: end,
    breakMin,
    workedMin,
    extraMin,
    bankMin,
    notes
  };
};

export const timeClockByMonth = {
  '2025-02': [
    makeMark('EMP001', 'Marina Souza', 'Tecnologia', '2025-02-03', '08:55', '18:07', 60, 42, 30),
    makeMark('EMP001', 'Marina Souza', 'Tecnologia', '2025-02-04', '08:52', '18:05', 60, 25, 10),
    makeMark('EMP002', 'Thiago Ramos', 'Financeiro', '2025-02-03', '09:05', '18:01', 60, 0, -15, 'Chegou atrasado'),
    makeMark('EMP002', 'Thiago Ramos', 'Financeiro', '2025-02-04', '09:00', '18:20', 60, 20, 5),
    makeMark('EMP003', 'Ana Beatriz', 'Operações', '2025-02-03', '07:58', '17:02', 60, 0, -20, 'Saída antecipada'),
    makeMark('EMP004', 'Rodrigo Faria', 'Vendas', '2025-02-03', '08:45', '18:30', 60, 50, 40),
    makeMark('EMP005', 'Larissa Cunha', 'RH', '2025-02-03', '09:10', '18:05', 60, 0, -30, 'Ausência parcial'),
    makeMark('EMP006', 'Carlos Lima', 'Tecnologia', '2025-02-03', '08:48', '19:05', 60, 70, 55)
  ],
  '2025-01': [
    makeMark('EMP001', 'Marina Souza', 'Tecnologia', '2025-01-18', '08:57', '18:08', 60, 35, 20),
    makeMark('EMP003', 'Ana Beatriz', 'Operações', '2025-01-18', '08:05', '17:15', 60, 12, 5),
    makeMark('EMP004', 'Rodrigo Faria', 'Vendas', '2025-01-18', '08:40', '18:50', 60, 65, 55),
    makeMark('EMP007', 'Camila Rocha', 'Marketing', '2025-01-18', '09:10', '18:10', 60, 0, -25, 'Saída antecipada')
  ]
};

export const getAvailableMonths = () =>
  Object.keys(timeClockByMonth).sort((a, b) => (a > b ? -1 : 1));

export const getTimeClockRows = (month) => {
  const rows = timeClockByMonth[month] || [];
  return rows.map((row, index) => ({
    id: `${row.employeeId}-${row.date}-${index}`,
    ...row
  }));
};

export const hoursBankByDept = (month) => {
  const rows = timeClockByMonth[month] || [];
  const aggregated = rows.reduce((acc, row) => {
    acc[row.department] = (acc[row.department] || 0) + row.bankMin;
    return acc;
  }, {});

  return Object.entries(aggregated).map(([department, bankMin]) => ({
    department,
    bankMin
  }));
};

export const recalcEmployeeMonth = (employeeId, month) => {
  const rows = (timeClockByMonth[month] || []).filter((row) => row.employeeId === employeeId);
  const totals = rows.reduce(
    (acc, row) => {
      acc.workedMin += row.workedMin;
      acc.extraMin += row.extraMin;
      acc.bankMin += row.bankMin;
      return acc;
    },
    { workedMin: 0, extraMin: 0, bankMin: 0 }
  );

  const adjustment = Math.round(totals.bankMin * 0.05);
  return {
    employeeId,
    month,
    workedMin: totals.workedMin,
    extraMin: totals.extraMin,
    bankMin: totals.bankMin + adjustment,
    recalculatedAt: new Date().toISOString()
  };
};
