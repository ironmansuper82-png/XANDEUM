import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon, Globe } from 'lucide-react';
import { formatBytes, truncateAddress } from '../hooks/usePodsData';

const COLORS = ['#000000', '#FF6B6B', '#4ECDC4', '#FFD93D', '#1A535C', '#F7FFF7'];

const CustomTooltip = ({ active, payload, label, type }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="bg-white border-2 border-black shadow-neo-sm p-3 text-sm">
      {type === 'bar' && (
        <>
          <p className="font-mono font-bold text-xs text-gray-600 mb-1 uppercase">{label}</p>
          <p className="font-black text-black">{formatBytes(payload[0]?.value)}</p>
        </>
      )}
      {type === 'pie' && (
        <>
          <p className="font-black text-black uppercase">{payload[0]?.payload?.fullVersion || payload[0]?.name}</p>
          <p className="text-gray-600 font-bold text-xs">
            {payload[0]?.value} nodes ({((payload[0]?.value / payload[0]?.payload?.total) * 100).toFixed(1)}%)
          </p>
        </>
      )}
    </div>
  );
};

const ChartCard = ({ title, subtitle, icon: Icon, children, color = 'cyan' }) => {
  const colorStyles = {
    cyan: { bg: 'bg-neo-main' },
    purple: { bg: 'bg-neo-accent' },
    green: { bg: 'bg-neo-green' },
  };

  const style = colorStyles[color] || colorStyles.cyan;

  return (
    <div className={`bg-white border-3 border-black shadow-neo rounded-lg overflow-hidden`}>
      <div className="p-4 border-b-3 border-black bg-gray-50">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-md flex items-center justify-center border-2 border-black shadow-neo-sm ${style.bg}`}>
            <Icon className={`w-5 h-5 text-black`} />
          </div>
          <div>
            <h3 className="font-outfit font-black text-lg text-black uppercase tracking-tight">{title}</h3>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">{subtitle}</p>
          </div>
        </div>
      </div>
      <div className="p-4">
        {children}
      </div>
    </div>
  );
};

const StorageChart = ({ data }) => {
  const chartData = [...(data?.pods || [])]
    .sort((a, b) => b.storage_used - a.storage_used)
    .slice(0, 10)
    .map(pod => ({
      name: truncateAddress(pod.pubkey, 4, 3),
      storage: pod.storage_used,
    }));

  if (chartData.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500 font-bold text-sm uppercase">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" opacity={0.1} vertical={false} />
        <XAxis
          dataKey="name"
          stroke="var(--chart-axis)"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'var(--chart-text)', fontWeight: 'bold' }}
          angle={-45}
          textAnchor="end"
          height={50}
          tickLine={false}
          axisLine={{ strokeWidth: 2 }}
        />
        <YAxis
          stroke="var(--chart-axis)"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'var(--chart-text)', fontWeight: 'bold' }}
          tickFormatter={(value) => formatBytes(value)}
          tickLine={false}
          axisLine={{ strokeWidth: 2 }}
        />
        <Tooltip content={<CustomTooltip type="bar" />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
        <Bar
          dataKey="storage"
          fill="#4ECDC4"
          radius={[0, 0, 0, 0]}
          maxBarSize={40}
          stroke="var(--chart-axis)"
          strokeWidth={2}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

const VersionChart = ({ data }) => {
  const versionDist = data?.version_distribution || {};
  const total = Object.values(versionDist).reduce((a, b) => a + b, 0);

  const chartData = Object.entries(versionDist)
    .map(([version, count]) => ({
      name: version.length > 20 ? version.substring(0, 20) + '...' : version,
      fullVersion: version,
      value: count,
      total
    }))
    .sort((a, b) => b.value - a.value);

  if (chartData.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500 font-bold text-sm uppercase">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={0}
          dataKey="value"
          stroke="var(--chart-axis)"
          strokeWidth={2}
        >
          {chartData.map((entry, index) => (
            <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip type="pie" />} />
        <Legend
          verticalAlign="bottom"
          height={36}
          formatter={(value) => <span className="text-xs font-bold uppercase ml-1" style={{ color: 'var(--chart-text)' }}>{value}</span>}
          iconType="square"
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

const LocationChart = ({ data }) => {
  const pods = data?.pods || [];

  const countryCounts = {};
  pods.forEach(pod => {
    const country = pod.country || 'Unknown';
    countryCounts[country] = (countryCounts[country] || 0) + 1;
  });

  const chartData = Object.entries(countryCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  if (pods.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500 font-bold text-sm uppercase">No data available</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" opacity={0.1} vertical={false} />
        <XAxis
          dataKey="name"
          stroke="var(--chart-axis)"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'var(--chart-text)', fontWeight: 'bold' }}
          angle={-45}
          textAnchor="end"
          height={50}
          tickLine={false}
          axisLine={{ strokeWidth: 2 }}
        />
        <YAxis
          stroke="var(--chart-axis)"
          tick={{ fontSize: 10, fontFamily: 'JetBrains Mono', fill: 'var(--chart-text)', fontWeight: 'bold' }}
          tickLine={false}
          axisLine={{ strokeWidth: 2 }}
        />
        <Tooltip content={<CustomTooltip type="bar" />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
        <Bar dataKey="count" fill="#FFD93D" radius={[0, 0, 0, 0]} maxBarSize={40} stroke="var(--chart-axis)" strokeWidth={2} />
      </BarChart>
    </ResponsiveContainer>
  );
};

const Charts = ({ data, loading }) => {
  return (
    <section id="analytics" className="py-16 px-4 sm:px-6 lg:px-8 bg-neo-bg">
      <div className="max-w-[1600px] mx-auto">
        {/* Section Header */}
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-neo-green border-3 border-black shadow-neo-sm">
            <BarChart3 className="w-6 h-6 text-black" />
          </div>
          <div>
            <h2 className="font-outfit font-black text-3xl text-black uppercase">Network Analytics</h2>
            <p className="text-sm font-bold text-gray-600">PERFORMANCE AND DISTRIBUTION INSIGHTS</p>
          </div>
        </motion.div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            <ChartCard title="Storage Usage" subtitle="Top 10 nodes by storage" icon={BarChart3} color="cyan">
              {loading && !data ? <div className="h-64 bg-gray-200 rounded animate-pulse" /> : <StorageChart data={data} />}
            </ChartCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <ChartCard title="Version Distribution" subtitle="Software versions" icon={PieChartIcon} color="purple">
              {loading && !data ? <div className="h-64 bg-gray-200 rounded animate-pulse" /> : <VersionChart data={data} />}
            </ChartCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <ChartCard title="Location Distribution" subtitle="Nodes by country" icon={Globe} color="green">
              {loading && !data ? <div className="h-64 bg-gray-200 rounded animate-pulse" /> : <LocationChart data={data} />}
            </ChartCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Charts;
