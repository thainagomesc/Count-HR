import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { useOutletContext } from 'react-router-dom';
import { Users, TrendingDown, DollarSign, Wallet, RefreshCw } from 'lucide-react';
import StatCard from '@/components/StatCard';
import KpiModal from '@/components/KpiModal';
import PayrollCostTrendChart from '@/components/charts/PayrollCostTrendChart';
import RoleDistributionChart from '@/components/charts/RoleDistributionChart';
import { getMonthlyKPIs, getPayrollTrend, getDepartmentDistribution } from '@/lib/mockData';
import { mockEmployees } from '@/lib/mockEmployees';

const Dashboard = () => {
  const { selectedMonth } = useOutletContext();
  const [modalData, setModalData] = useState({ isOpen: false, title: '', data: [] });

  const kpis = useMemo(() => getMonthlyKPIs(selectedMonth), [selectedMonth]);
  const trendData = useMemo(() => getPayrollTrend(), []);
  const departmentData = useMemo(() => getDepartmentDistribution(), []);

  const openModal = (title, data) => {
    setModalData({ isOpen: true, title, data });
  };

  return (
    <>
      <Helmet>
        <title>Count HR</title>
        <meta name="description" content="Dashboard executivo de RH com KPIs e análises de desempenho" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard Executivo</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Visão geral do desempenho de pessoas</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <StatCard
            title="Colaboradores"
            value={kpis.headcount}
            icon={Users}
            trend={2.3}
            onClick={() => openModal('Colaboradores Ativos', mockEmployees.slice(0, 10).map(e => ({
              nome: e.name,
              cargo: e.role,
              departamento: e.department,
              status: e.status
            })))}
          />
          <StatCard
            title="Absenteísmo"
            value={`${kpis.absenteeism}%`}
            icon={TrendingDown}
            trend={-0.5}
            onClick={() => openModal('Taxa de Absenteísmo', [
              { período: 'Última semana', taxa: '2.8%' },
              { período: 'Último mês', taxa: '3.2%' },
              { período: 'Último trimestre', taxa: '3.5%' }
            ])}
          />
          <StatCard
            title="Ticket Médio"
            value={`R$ ${kpis.avgTicket.toLocaleString('pt-BR')}`}
            icon={DollarSign}
            trend={1.2}
            onClick={() => openModal('Ticket Médio por Departamento', departmentData.map(d => ({
              departamento: d.name,
              colaboradores: d.value,
              ticketMédio: `R$ ${(4850 + Math.random() * 2000).toFixed(0)}`
            })))}
          />
          <StatCard
            title="Custo Total"
            value={`R$ ${(kpis.totalPayroll / 1000).toLocaleString('pt-BR')}`}
            icon={Wallet}
            trend={3.1}
            onClick={() => openModal('Detalhamento de Custos', [
              { categoria: 'Salários Base', valor: 'R$ 850.000' },
              { categoria: 'Benefícios', valor: 'R$ 180.000' },
              { categoria: 'Encargos', valor: 'R$ 167.950' }
            ])}
          />
          <StatCard
            title="Turnover"
            value={`${kpis.turnover}%`}
            icon={RefreshCw}
            trend={-0.3}
            onClick={() => openModal('Análise de Turnover', [
              { tipo: 'Voluntário', quantidade: 3, percentual: '60%' },
              { tipo: 'Involuntário', quantidade: 2, percentual: '40%' }
            ])}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PayrollCostTrendChart data={trendData} />
          <RoleDistributionChart data={departmentData} />
        </div>
      </div>

      <KpiModal
        isOpen={modalData.isOpen}
        onClose={() => setModalData({ isOpen: false, title: '', data: [] })}
        title={modalData.title}
        data={modalData.data}
      />
    </>
  );
};

export default Dashboard;