export const getMonthlyKPIs = (month) => {
  const baseData = {
    headcount: 247,
    absenteeism: 3.2,
    avgTicket: 4850,
    totalPayroll: 1197950,
    turnover: 2.1
  };

  const variation = Math.sin(month) * 0.1;
  
  return {
    headcount: Math.round(baseData.headcount * (1 + variation)),
    absenteeism: Number((baseData.absenteeism * (1 + variation * 0.5)).toFixed(1)),
    avgTicket: Math.round(baseData.avgTicket * (1 + variation)),
    totalPayroll: Math.round(baseData.totalPayroll * (1 + variation)),
    turnover: Number((baseData.turnover * (1 + variation * 0.3)).toFixed(1))
  };
};

export const getPayrollTrend = () => {
  const months = ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return months.map((month, idx) => ({
    month,
    value: 1150000 + (idx * 25000) + (Math.random() * 50000)
  }));
};

export const getDepartmentDistribution = () => {
  return [
    { name: 'Tecnologia', value: 68, color: '#47909D' },
    { name: 'Vendas', value: 52, color: '#035262' },
    { name: 'Marketing', value: 34, color: '#046A7E' },
    { name: 'Operações', value: 45, color: '#05819A' },
    { name: 'Financeiro', value: 28, color: '#0599B6' },
    { name: 'RH', value: 20, color: '#06B0D2' }
  ];
};