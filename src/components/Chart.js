// src/components/Chart.js

import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { useEffect, useState } from 'react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function Chart({ data }) {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    if (data) {
      const labels = data.prices.map(price => new Date(price[0]).toLocaleDateString());
      const prices = data.prices.map(price => price[1]);

      setChartData({
        labels,
        datasets: [
          {
            label: 'Price in USD',
            data: prices,
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.12)',
            fill: true,
            tension: 0.35,
            pointRadius: 0,
            borderWidth: 2,
          }
        ]
      });
    }
  }, [data]);

  return (
    <div style={{ height: '100%', width: '100%' }}>
      {chartData?.labels && (
        <Line
          data={chartData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            interaction: { intersect: false, mode: 'index' },
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (context) => `$${Number(context.parsed.y).toLocaleString(undefined, { maximumFractionDigits: 6 })}`,
                },
              },
            },
            scales: {
              x: { grid: { display: false }, ticks: { color: '#64748b', maxTicksLimit: 6 } },
              y: { position: 'right', grid: { color: '#e2e8f0' }, ticks: { color: '#64748b' } },
            },
          }}
        />
      )}
    </div>
  );
}