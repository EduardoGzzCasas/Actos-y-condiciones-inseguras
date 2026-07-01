
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { SafetyReport, Area } from '../types';
import { AREA_COLORS, AREAS } from '../constants';

interface DashboardProps {
  reports: SafetyReport[];
}

const removeAccents = (str: string) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const Dashboard: React.FC<DashboardProps> = ({ reports }) => {
  const stats = useMemo(() => {
    const areaMap = reports.reduce((acc, curr) => {
      if (curr.area) {
        acc[curr.area] = (acc[curr.area] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    // Dynamic areas representation: only show areas with reports, or placeholder if none
    const activeAreas = Object.keys(areaMap);
    const byArea = activeAreas.length > 0
      ? activeAreas.map(area => ({
          name: area,
          value: areaMap[area]
        })).sort((a, b) => b.value - a.value)
      : AREAS.slice(0, 6).map(area => ({
          name: area,
          value: 0
        }));

    const typeMap = reports.reduce((acc, curr) => {
      acc[curr.type] = (acc[curr.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byType = Object.entries(typeMap).map(([name, value]) => ({ name, value }));

    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    const timeline = last7Days.map(date => ({
      date: removeAccents(new Date(date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })),
      count: reports.filter(r => r.date.startsWith(date)).length
    }));

    const total = reports.length;
    const open = reports.filter(r => r.status === 'Abierto').length;
    const inProgress = reports.filter(r => r.status === 'En Proceso').length;
    const closed = reports.filter(r => r.status === 'Cerrado').length;
    const progress = total > 0 ? Math.round((closed / total) * 100) : 0;

    return { byArea, byType, timeline, summary: { total, open, inProgress, closed, progress } };
  }, [reports]);

  return (
    <div className="space-y-8 pb-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-slate-400">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Reportes</p>
          <p className="text-4xl font-bold text-slate-900 mt-2">{stats.summary.total}</p>
          <p className="text-slate-400 text-xs mt-2">Registrados en sistema</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-amber-500">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Abiertos</p>
          <p className="text-4xl font-bold text-amber-600 mt-2">{stats.summary.open}</p>
          <p className="text-slate-400 text-xs mt-2">En Proceso: {stats.summary.inProgress}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-green-500">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Cerrados</p>
          <p className="text-4xl font-bold text-green-600 mt-2">{stats.summary.closed}</p>
          <p className="text-slate-400 text-xs mt-2">Solucionados y completados</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-emerald-500">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">% de Avance</p>
          <p className="text-4xl font-bold text-emerald-600 mt-2">{stats.summary.progress}%</p>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
            <div 
              className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${stats.summary.progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-6 text-slate-800">Distribucion por Area</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byArea}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {stats.byArea.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={AREA_COLORS[index % AREA_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-6 text-slate-800">Tipos de Hallazgo</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.byType}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#3b82f6" />
                  <Cell fill="#f59e0b" />
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-2">
          <h3 className="text-lg font-bold mb-6 text-slate-800">Tendencia (Ultimos 7 dias)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.timeline}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} dot={{ r: 6, fill: '#3b82f6' }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
