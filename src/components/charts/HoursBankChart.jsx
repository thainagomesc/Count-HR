import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

const formatHours = (minutes) => (minutes / 60).toFixed(1).replace('.', ',');

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="bg-[#0f172a] border border-[#1e293b] rounded-lg px-3 py-2 text-sm text-white shadow-lg">
      <p className="font-semibold">{label}</p>
      <p>Banco: {formatHours(payload[0].value)} h</p>
    </div>
  );
};

const HoursBankChart = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.2} />
        <XAxis dataKey="department" stroke="#94a3b8" />
        <YAxis
          stroke="#94a3b8"
          tickFormatter={(value) => `${value / 60}h`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="bankMin" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default HoursBankChart;
