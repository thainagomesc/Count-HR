import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { useOutletContext } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { calculatePayroll } from '@/lib/mockPayroll';

const Payroll = () => {
  const { selectedMonth } = useOutletContext();
  const { payrollData, summary } = useMemo(() => calculatePayroll(selectedMonth), [selectedMonth]);

  const chartData = [
    { name: 'Salário Base', value: summary.totalBaseSalary },
    { name: 'Benefícios', value: summary.totalBenefits },
    { name: 'INSS', value: summary.totalInss },
    { name: 'FGTS', value: summary.totalFgts }
  ];

  return (
    <>
      <Helmet>
        <title>Folha de Pagamento - Count HR</title>
        <meta name="description" content="Gestão completa da folha de pagamento" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Folha de Pagamento</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Gestão completa de custos e encargos</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Bruto</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              R$ {summary.totalGross.toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Líquido</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              R$ {summary.totalNet.toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total INSS</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              R$ {summary.totalInss.toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
            <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total FGTS</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              R$ {summary.totalFgts.toLocaleString('pt-BR')}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Composição da Folha</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f1f3a',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`}
              />
              <Bar dataKey="value" fill="#06b6d4" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Detalhamento por Funcionário</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Nome</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Departamento</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Salário Base</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Benefícios</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">INSS</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">Total Líquido</th>
                </tr>
              </thead>
              <tbody>
                {payrollData.slice(0, 15).map((item) => (
                  <tr key={item.employeeId} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-[#1a2942]">
                    <td className="py-3 px-4 text-sm text-gray-900 dark:text-white font-medium">{item.employeeName}</td>
                    <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">{item.department}</td>
                    <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">R$ {item.baseSalary.toLocaleString('pt-BR')}</td>
                    <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">R$ {item.benefits.toLocaleString('pt-BR')}</td>
                    <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">R$ {item.inss.toLocaleString('pt-BR')}</td>
                    <td className="py-3 px-4 text-sm text-gray-900 dark:text-white font-medium">R$ {item.netTotal.toLocaleString('pt-BR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default Payroll;
