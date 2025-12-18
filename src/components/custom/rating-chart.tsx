'use client';

import { RatingDistribution } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';

interface RatingChartProps {
  distribution: RatingDistribution;
}

export function RatingChart({ distribution }: RatingChartProps) {
  const data = [
    { stars: '5★', count: distribution[5], percentage: 0 },
    { stars: '4★', count: distribution[4], percentage: 0 },
    { stars: '3★', count: distribution[3], percentage: 0 },
    { stars: '2★', count: distribution[2], percentage: 0 },
    { stars: '1★', count: distribution[1], percentage: 0 },
  ];

  const total = Object.values(distribution).reduce((sum, val) => sum + val, 0);
  data.forEach(item => {
    item.percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;
  });

  return (
    <div className="bg-[#1A1A1A] rounded-xl p-6 border border-[#2A2A2A]">
      <h3 className="text-white font-semibold text-lg mb-6">Distribuição de Avaliações</h3>
      
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-4">
            <span className="text-white text-sm font-medium w-8">{item.stars}</span>
            <div className="flex-1 h-8 bg-[#0D0D0D] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FFA500] to-[#FF8C00] transition-all duration-500 flex items-center justify-end pr-3"
                style={{ width: `${item.percentage}%` }}
              >
                {item.percentage > 10 && (
                  <span className="text-black text-xs font-bold">{item.percentage}%</span>
                )}
              </div>
            </div>
            <span className="text-gray-400 text-sm w-12 text-right">{item.count}</span>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-6 border-t border-[#2A2A2A] grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="text-3xl font-bold text-[#FFA500]">
            {(Object.entries(distribution).reduce((sum, [star, count]) => sum + parseInt(star) * count, 0) / total).toFixed(1)}
          </div>
          <div className="text-gray-400 text-sm mt-1">Média de Avaliações</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-white">{total}</div>
          <div className="text-gray-400 text-sm mt-1">Total de Avaliações</div>
        </div>
      </div>
    </div>
  );
}
