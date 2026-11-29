
import { useEffect, useState } from 'react';
import {
  Table2,
  TrendingUp,
  Users,
  BarChart3,
  RefreshCw,
} from 'lucide-react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

import api from '../services/api';

function Dashboard() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const response = await api.get('mi-net-growth/');

      setRecords(response.data);
      setError('');
    } catch (err) {
      console.error('Dashboard API Error:', err);
      setError('Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Calculate summary values
  const totalRecords = records.length;

  const totalSales = records.reduce(
    (total, record) => total + Number(record.SALES || 0),
    0
  );

  const totalChurn = records.reduce(
    (total, record) => total + Number(record.ACTUAL_CHURN || 0),
    0
  );

  const totalAchievement = records.reduce(
    (total, record) => total + Number(record.NG_ACH || 0),
    0
  );

  // Format currency values
  const formatNumber = (value) =>
    new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 2,
    }).format(value);

  // Prepare sales data grouped by region
  const regionMap = {};

  records.forEach((record) => {
    const region = record.REGION || 'Unknown';

    if (!regionMap[region]) {
      regionMap[region] = {
        region,
        sales: 0,
        achievement: 0,
        target: 0,
      };
    }

    regionMap[region].sales += Number(record.SALES || 0);
    regionMap[region].achievement += Number(record.NG_ACH || 0);
    regionMap[region].target += Number(record.NG_TARGET || 0);
  });

  const chartData = Object.values(regionMap);

  const cards = [
    {
      title: 'Total Records',
      value: totalRecords,
      description: 'Database records',
      icon: Table2,
      color: 'text-blue-600',
    },
    {
      title: 'Total Sales',
      value: formatNumber(totalSales),
      description: 'Total sales value',
      icon: TrendingUp,
      color: 'text-green-600',
    },
    {
      title: 'Actual Churn',
      value: formatNumber(totalChurn),
      description: 'Total churn',
      icon: Users,
      color: 'text-orange-600',
    },
    {
      title: 'NG Achievement',
      value: formatNumber(totalAchievement),
      description: 'Total achievement value',
      icon: TrendingUp,
      color: 'text-purple-600',
    },
  ];

  return (
    <div className="p-6 md:p-8">

      {/* Dashboard Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold text-slate-800">
            Dashboard Overview
          </h3>

          <p className="mt-1 text-slate-500">
            Monitor your sales and net growth performance.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-100"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="rounded-lg bg-white p-6 text-slate-500">
          Loading dashboard data...
        </p>
      ) : error ? (
        <div className="rounded-lg bg-red-50 p-4 text-red-600">
          {error}
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                      {card.title}
                    </p>

                    <Icon size={23} className={card.color} />
                  </div>

                  <h3 className="mt-4 break-words text-2xl font-bold text-slate-800">
                    {card.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-400">
                    {card.description}
                  </p>
                </div>
              );
            })}

          </div>

          {/* Charts */}
          <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-2">

            {/* Sales by Region */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center gap-2">
                <BarChart3 className="text-blue-600" size={21} />

                <h3 className="font-bold text-slate-800">
                  Sales by Region
                </h3>
              </div>

              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="region" />
                    <YAxis />

                    <Tooltip
                      formatter={(value) => formatNumber(value)}
                    />

                    <Bar
                      dataKey="sales"
                      name="Sales"
                      fill="#2563eb"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-20 text-center text-slate-400">
                  No data available.
                </p>
              )}
            </div>

            {/* Achievement vs Target */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center gap-2">
                <TrendingUp className="text-purple-600" size={21} />

                <h3 className="font-bold text-slate-800">
                  NG Achievement vs Target
                </h3>
              </div>

              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="region" />
                    <YAxis />

                    <Tooltip
                      formatter={(value) => formatNumber(value)}
                    />

                    <Legend />

                    <Bar
                      dataKey="achievement"
                      name="Achievement"
                      fill="#8b5cf6"
                      radius={[5, 5, 0, 0]}
                    />

                    <Bar
                      dataKey="target"
                      name="Target"
                      fill="#f59e0b"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-20 text-center text-slate-400">
                  No data available.
                </p>
              )}
            </div>

          </div>

          {/* Recent Records */}
          <div className="mt-7 overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">

            <h3 className="mb-5 font-bold text-slate-800">
              Recent MI Net Growth Records
            </h3>

            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Sales</th>
                  <th className="px-4 py-3">NG Achievement</th>
                  <th className="px-4 py-3">Month</th>
                </tr>
              </thead>

              <tbody>
                {records.slice(0, 5).map((record) => (
                  <tr key={record.ID} className="border-t">
                    <td className="px-4 py-3">{record.ID}</td>
                    <td className="px-4 py-3">{record.REGION}</td>
                    <td className="px-4 py-3">{record.PRODUCT}</td>
                    <td className="px-4 py-3">
                      {formatNumber(Number(record.SALES || 0))}
                    </td>
                    <td className="px-4 py-3">{record.NG_ACH}</td>
                    <td className="px-4 py-3">{record.MONTH || '-'}</td>
                  </tr>
                ))}

                {records.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-4 py-6 text-center text-slate-400"
                    >
                      No records available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
