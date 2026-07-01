
import { SafetyReport } from '../types';

const STORAGE_KEY = 'safety_reports_v1';

export const saveReport = (report: SafetyReport) => {
  const reports = getReports();
  reports.unshift(report);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
};

export const getReports = (): SafetyReport[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const deleteReport = (id: string) => {
  const reports = getReports();
  const filtered = reports.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

export const updateReportStatus = (id: string, status: 'Abierto' | 'En Proceso' | 'Cerrado') => {
  const reports = getReports();
  const index = reports.findIndex(r => r.id === id);
  if (index !== -1) {
    reports[index].status = status;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  }
};
