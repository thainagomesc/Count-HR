import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, trend, onClick }) => {
  const isPositive = trend >= 0;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white dark:bg-[#0f1f3a] rounded-xl p-6 card-shadow cursor-pointer border border-gray-200 dark:border-gray-800"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 rounded-lg bg-cyan-500/10">
          <Icon className="w-6 h-6 text-cyan-500" />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      <h3 className="text-sm text-gray-600 dark:text-gray-400 mb-2">{title}</h3>
      <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
    </motion.div>
  );
};

export default StatCard;