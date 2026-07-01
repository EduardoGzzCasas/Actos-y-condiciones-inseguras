
import { SafetyReport } from '../types';

export const exportToExcel = (reports: SafetyReport[]) => {
  // Creating a CSV content which is easily opened by Excel
  const headers = ['ID', 'Fecha', 'Area', 'Tipo', 'Gravedad', 'Estado', 'Descripcion', 'Analisis IA', 'Media_Count'];
  const rows = reports.map(r => [
    r.id,
    new Date(r.date).toLocaleString(),
    r.area,
    r.type,
    r.severity,
    r.status,
    `"${r.description.replace(/"/g, '""')}"`,
    `"${(r.aiAnalysis || '').replace(/"/g, '""')}"`,
    r.media.length
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Reporte_Seguridad_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


