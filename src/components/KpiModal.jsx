import React from 'react';
import { X } from 'lucide-react';

const KpiModal = ({ isOpen, onClose, title, data }) => {
  if (!isOpen) {
    return null;
  }

  const headingId = 'kpi-modal-title';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60" />
      <div
        className="relative w-full max-w-4xl max-h-[80vh] overflow-y-auto bg-white dark:bg-[#0f1f3a] rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={headingId} className="text-2xl font-bold text-gray-900 dark:text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-2 rounded-lg bg-gray-100 dark:bg-[#1a2942] hover:bg-gray-200 dark:hover:bg-[#1f3454] text-gray-700 dark:text-gray-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6">
          {data && data.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    {Object.keys(data[0]).map((key) => (
                      <th
                        key={key}
                        className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-300"
                      >
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, idx) => (
                    <tr
                      key={`${row?.id || idx}`}
                      className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-[#1a2942]"
                    >
                      {Object.values(row).map((value, index) => (
                        <td key={index} className="py-3 px-4 text-gray-600 dark:text-gray-300">
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-12">Nenhum dado disponível</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default KpiModal;
