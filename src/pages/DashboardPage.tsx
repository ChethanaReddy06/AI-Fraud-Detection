import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { ShieldAlert, ShieldCheck, Activity, Clock } from 'lucide-react';
import HelplineBanner from '../components/HelplineBanner';
import { getStats } from '../lib/firebase';
import { ScamLog } from '../types';

const COLORS = ['#E53E3E', '#DD6B20', '#D69E2E', '#805AD5', '#4A5568'];

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const s = await getStats();
      setStats(s);
      setLoading(false);
    };
    load();
    const interval = setInterval(load, 15000); // Refresh every 15s
    return () => clearInterval(interval);
  }, []);

  const chartData = stats
    ? Object.entries(stats.fraudTypeBreakdown)
        .filter(([, v]) => (v as number) > 0)
        .map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Live Scam Dashboard</h1>
          <p className="text-gray-400 mt-1 flex items-center gap-2">
            <Activity size={14} className="text-green-400 animate-pulse" />
            Real-time fraud detection statistics
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full" />
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Analyzed', value: stats?.totalAnalyzed || 0, icon: ShieldCheck, color: 'text-blue-400', bg: 'bg-blue-900/30' },
                { label: 'High Risk Caught', value: stats?.highRiskCaught || 0, icon: ShieldAlert, color: 'text-red-400', bg: 'bg-red-900/30' },
                { label: 'UPI Frauds', value: stats?.fraudTypeBreakdown?.['UPI Fraud'] || 0, icon: Activity, color: 'text-orange-400', bg: 'bg-orange-900/30' },
                { label: 'Job Scams', value: stats?.fraudTypeBreakdown?.['Job Scam'] || 0, icon: Activity, color: 'text-purple-400', bg: 'bg-purple-900/30' },
              ].map(({ label, value, icon: Icon, color, bg }) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`${bg} rounded-2xl border border-gray-700 p-4`}
                >
                  <Icon className={color} size={24} />
                  <p className="text-2xl font-bold text-white mt-2">{value}</p>
                  <p className="text-xs text-gray-400 mt-1">{label}</p>
                </motion.div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Chart */}
              <div className="bg-gray-800 rounded-2xl border border-gray-700 p-5">
                <h2 className="font-bold text-white mb-4">Fraud Type Breakdown</h2>
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                        {chartData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#1a202c', border: '1px solid #2d3748', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
                    No data yet. Start analyzing messages!
                  </div>
                )}
              </div>

              {/* Recent logs */}
              <div className="bg-gray-800 rounded-2xl border border-gray-700 p-5">
                <h2 className="font-bold text-white mb-4">Recent Detections</h2>
                {stats?.recentLogs?.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentLogs.map((log: ScamLog, i: number) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-gray-900 rounded-xl">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          log.riskLevel === 'High Risk' ? 'bg-red-500' :
                          log.riskLevel === 'Suspicious' ? 'bg-yellow-500' : 'bg-green-500'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-300 truncate">{log.message}</p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {log.fraudType} • Score: {log.scamScore}
                          </p>
                        </div>
                        <Clock size={12} className="text-gray-600 flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
                    No detections yet
                  </div>
                )}
              </div>
            </div>

            {/* Impact banner */}
            <div className="mt-6 bg-gradient-to-r from-blue-900/50 to-purple-900/50 rounded-2xl border border-blue-700/50 p-5 text-center">
              <p className="text-2xl font-bold text-white">Protecting Rural India 🇮🇳</p>
              <p className="text-gray-400 text-sm mt-1">Every scan helps build a safer digital India. Report all frauds to <span className="text-red-400 font-bold">1930</span></p>
            </div>
          </>
        )}
      </div>
      <HelplineBanner />
    </div>
  );
};

export default DashboardPage;
