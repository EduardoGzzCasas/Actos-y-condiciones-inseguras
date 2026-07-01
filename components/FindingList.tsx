
import React, { useState, useMemo } from 'react';
import { SafetyReport, Severity } from '../types';
import { SEVERITY_COLORS } from '../constants';
import { exportToExcel } from '../utils/exportUtils';

interface FindingListProps {
  reports: SafetyReport[];
  onDelete: (id: string) => void;
  onUpdateStatus?: (id: string, status: 'Abierto' | 'En Proceso' | 'Cerrado') => void;
}

const FindingList: React.FC<FindingListProps> = ({ reports, onDelete, onUpdateStatus }) => {
  const [selectedReport, setSelectedReport] = useState<SafetyReport | null>(null);
  const [filterArea, setFilterArea] = useState<string>('Todas');

  const availableAreas = useMemo(() => {
    const areasSet = new Set<string>();
    reports.forEach(r => {
      if (r.area) areasSet.add(r.area);
    });
    return ['Todas', ...Array.from(areasSet).sort()];
  }, [reports]);

  const currentFilterArea = availableAreas.includes(filterArea) ? filterArea : 'Todas';

  const filteredReports = useMemo(() => {
    if (currentFilterArea === 'Todas') return reports;
    return reports.filter(r => r.area === currentFilterArea);
  }, [reports, currentFilterArea]);

  const handleExportExcel = () => {
    exportToExcel(filteredReports);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
        <div>
          <p className="text-slate-500 font-medium">{filteredReports.length} hallazgos mostrados</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {availableAreas.map(area => (
              <button
                key={area}
                onClick={() => setFilterArea(area)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  currentFilterArea === area ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                }`}
              >
                {area}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm text-sm font-semibold"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReports.map((report) => (
          <div key={report.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow group">
            <div className="relative h-48 bg-slate-100">
              {report.media.length > 0 ? (
                report.media[0].type === 'image' ? (
                  <img src={report.media[0].url} className="w-full h-full object-cover" alt="Hallazgo" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white">
                    <svg className="w-12 h-12 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">Sin multimedia</div>
              )}
              <div className="absolute top-3 left-3 flex flex-col gap-2">
                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider shadow-sm border ${
                  report.status === 'Cerrado' 
                    ? 'bg-green-100 text-green-800 border-green-200' 
                    : report.status === 'En Proceso'
                      ? 'bg-blue-100 text-blue-800 border-blue-200'
                      : 'bg-amber-100 text-amber-800 border-amber-200'
                }`}>
                  {report.status}
                </span>
              </div>
              <div className="absolute top-3 right-3 flex flex-col gap-2">
                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider shadow-sm border ${SEVERITY_COLORS[report.severity]}`}>
                  {report.severity}
                </span>
              </div>
              {report.media.length > 1 && (
                <div className="absolute bottom-3 right-3 bg-black/50 text-white px-2 py-1 rounded text-[10px] backdrop-blur-sm">
                  +{report.media.length - 1} mas
                </div>
              )}
            </div>
            
            <div className="p-5">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-slate-800 line-clamp-1">{report.description}</h3>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  {report.area}
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  {new Date(report.date).toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedReport(report)}
                  className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors text-center"
                >
                  Ver Detalles
                </button>
                {report.status !== 'Cerrado' && (
                  <button
                    onClick={() => onUpdateStatus?.(report.id, 'Cerrado')}
                    className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center"
                    title="Completar Tarea"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                  </button>
                )}
                <button
                  onClick={() => onDelete(report.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center"
                  title="Eliminar"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Detalle */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Detalles del Hallazgo</h2>
                <p className="text-sm text-slate-500">ID: {selectedReport.id}</p>
              </div>
              <button onClick={() => setSelectedReport(null)} className="p-2 hover:bg-slate-100 rounded-full">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${SEVERITY_COLORS[selectedReport.severity]}`}>{selectedReport.severity}</span>
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase">{selectedReport.type}</span>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 leading-tight">{selectedReport.description}</h3>
                  <div className="flex items-center gap-6 py-2 border-y border-slate-50">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Area</p>
                      <p className="text-sm font-semibold text-slate-700">{selectedReport.area}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Fecha</p>
                      <p className="text-sm font-semibold text-slate-700">{new Date(selectedReport.date).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Estado</p>
                      <p className="text-sm font-semibold text-blue-600">{selectedReport.status}</p>
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                    <div className="flex items-center gap-2 mb-3 text-blue-800">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM13.243 15.657a1 1 0 101.414-1.414l-.707-.707a1 1 0 10-1.414 1.414l.707.707zM16 10a6 6 0 11-12 0 6 6 0 0112 0z" /></svg>
                      <span className="font-bold text-sm">Analisis de IA SafetyGuard</span>
                    </div>
                    <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {selectedReport.aiAnalysis || "Analisis no disponible"}
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-bold text-slate-800">Evidencia Multimedia</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedReport.media.map(item => (
                      <div key={item.id} className="rounded-lg overflow-hidden border border-slate-200 aspect-video bg-slate-50">
                        {item.type === 'image' ? (
                          <img src={item.url} className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform" alt="Evidencia" onClick={() => window.open(item.url)} />
                        ) : (
                          <video src={item.url} controls className="w-full h-full object-cover" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-between items-center flex-wrap gap-4">
              <div className="flex gap-2">
                {selectedReport.status !== 'Cerrado' && (
                  <button 
                    onClick={() => {
                      onUpdateStatus?.(selectedReport.id, 'Cerrado');
                      setSelectedReport(prev => prev ? { ...prev, status: 'Cerrado' } : null);
                    }}
                    className="px-4 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1.5 text-sm"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                    Completar Tarea
                  </button>
                )}
                <button
                  onClick={() => {
                    onDelete(selectedReport.id);
                    setSelectedReport(null);
                  }}
                  className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-lg transition-colors text-sm"
                >
                  Eliminar Registro
                </button>
              </div>
              <button 
                onClick={() => setSelectedReport(null)}
                className="px-6 py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-colors"
              >
                Cerrar Detalles
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FindingList;
