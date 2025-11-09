import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const RoleDistributionChart = ({ data }) => {
  return (
    <div className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow border border-gray-200 dark:border-gray-800">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
        Distribuição por Departamento
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#FFFFFF',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RoleDistributionChart;
