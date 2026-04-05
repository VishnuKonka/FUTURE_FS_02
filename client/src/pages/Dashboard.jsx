import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { useStats } from '../hooks/useLeads';
import { SkeletonCard } from '../components/Skeletons';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/helpers';

const COLORS = ['#4f65f6', '#f59e0b', '#a855f7', '#10b981', '#ef4444'];

const stagger = {
  container: { animate: { transition: { staggerChildren: 0.07 } } },
  item: {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }
  }
};

function StatCard({ label, value, icon, color, loading }) {
  if (loading) return <SkeletonCard />;
  return (
    <motion.div variants={stagger.item} className="card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{value ?? 0}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const { stats, loading } = useStats();

  const statCards = [
    { label: 'Total Leads',  value: stats?.stats?.total,     color: 'bg-brand-100 dark:bg-brand-900/30 text-brand-600',  icon: <UserIcon /> },
    { label: 'New Leads',    value: stats?.stats?.new,        color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600',     icon: <SparkIcon /> },
    { label: 'Contacted',    value: stats?.stats?.contacted,  color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600',  icon: <PhoneIcon /> },
    { label: 'Converted',    value: stats?.stats?.converted,  color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600', icon: <CheckIcon /> },
  ];

  const barData = stats?.byStatus?.map(s => ({ name: s._id, count: s.count })) || [];
  const pieData = stats?.bySource?.map(s => ({ name: s._id, value: s.count })) || [];

  return (
    <motion.div variants={stagger.container} initial="initial" animate="animate" className="space-y-6">
      <motion.div variants={stagger.item}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Your leads at a glance</p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => (
          <StatCard key={card.label} {...card} loading={loading} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <motion.div variants={stagger.item} className="card p-6 lg:col-span-3">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Leads by Status</h2>
          {loading ? <div className="skeleton h-52" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={32}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--tooltip-bg, #fff)', border: 'none', borderRadius: 12, fontSize: 13, boxShadow: '0 4px 20px rgb(0,0,0,0.1)' }}
                  cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {barData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div variants={stagger.item} className="card p-6 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Leads by Source</h2>
          {loading ? <div className="skeleton h-52" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40} paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#fff', border: 'none', borderRadius: 12, fontSize: 13 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>

      {/* Recent leads */}
      <motion.div variants={stagger.item} className="card">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Recent Leads</h2>
          <Link to="/leads" className="text-xs text-brand-600 dark:text-brand-400 font-medium hover:underline">View all →</Link>
        </div>
        <div className="divide-y divide-slate-50 dark:divide-slate-800">
          {loading
            ? [1,2,3].map(i => <div key={i} className="px-6 py-4"><div className="skeleton h-4 w-1/2" /></div>)
            : stats?.recent?.map(lead => (
              <Link key={lead._id} to={`/leads/${lead._id}`}
                className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center text-brand-700 dark:text-brand-300 text-sm font-bold uppercase flex-shrink-0">
                  {lead.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{lead.name}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{lead.email}</p>
                </div>
                <StatusBadge status={lead.status} />
                <span className="text-xs text-slate-400 dark:text-slate-500 hidden sm:block">{formatDate(lead.createdAt)}</span>
              </Link>
            ))
          }
        </div>
      </motion.div>
    </motion.div>
  );
}

function UserIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function SparkIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>; }
function PhoneIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.58 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.54a16 16 0 0 0 6.56 6.56l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>; }
function CheckIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>; }
