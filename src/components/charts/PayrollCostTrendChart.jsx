import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const axisTickStyle = {
  fill: 'var(--legend)',
  fontSize: 12,
};

const axisLineStyle = {
  stroke: 'rgba(15,23,42,0.15)',
};

const PayrollCostTrendChart = ({ data }) => {
  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-800/60 dark:bg-slate-900">
      <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">
        Evolução do Custo da Folha
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid stroke="rgba(148,163,184,0.25)" strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tick={axisTickStyle}
            axisLine={axisLineStyle}
            tickLine={axisLineStyle}
          />
          <YAxis
            tick={axisTickStyle}
            axisLine={axisLineStyle}
            tickLine={axisLineStyle}
            tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              backgroundColor: 'rgba(15,23,42,0.9)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'var(--fg)',
            }}
            formatter={(value) => `R$ ${value.toLocaleString('pt-BR')}`}
            labelStyle={{ color: 'var(--muted)' }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--chart-blue-b)"
            strokeWidth={3}
            dot={{
              r: 5,
              stroke: 'var(--chart-blue-b)',
              strokeWidth: 2,
              fill: '#ffffff',
            }}
            activeDot={{
              r: 7,
              stroke: '#ffffff',
              strokeWidth: 2,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PayrollCostTrendChart;
