
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import FindingForm from './components/FindingForm';
import FindingList from './components/FindingList';
import { SafetyReport } from './types';
import { getReports, saveReport, deleteReport, updateReportStatus } from './services/storageService';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [reports, setReports] = useState<SafetyReport[]>([]);

  useEffect(() => {
    setReports(getReports());
  }, []);

  const handleAddReport = (report: SafetyReport) => {
    saveReport(report);
    setReports(getReports());
    setActiveTab('list');
  };

  const handleDeleteReport = (id: string) => {
    if (window.confirm('¿Estas seguro de eliminar este registro?')) {
      deleteReport(id);
      setReports(getReports());
    }
  };

  const handleUpdateStatus = (id: string, status: 'Abierto' | 'En Proceso' | 'Cerrado') => {
    updateReportStatus(id, status);
    setReports(getReports());
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <Dashboard reports={reports} />}
      {activeTab === 'new' && <FindingForm onSave={handleAddReport} />}
      {activeTab === 'list' && (
        <FindingList 
          reports={reports} 
          onDelete={handleDeleteReport} 
          onUpdateStatus={handleUpdateStatus} 
        />
      )}
    </Layout>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
