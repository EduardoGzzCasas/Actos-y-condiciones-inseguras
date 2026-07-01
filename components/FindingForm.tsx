
import React, { useState, useRef } from 'react';
import { SafetyReport, Area, FindingType, Severity, MediaItem } from '../types';
import { AREAS, FINDING_TYPES, SEVERITIES } from '../constants';
import { analyzeSafetyFinding } from '../services/geminiService';

interface FindingFormProps {
  onSave: (report: SafetyReport) => void;
}

const FindingForm: React.FC<FindingFormProps> = ({ onSave }) => {
  const [loading, setLoading] = useState(false);
  const [customArea, setCustomArea] = useState('');
  const [selectedAreaOption, setSelectedAreaOption] = useState(AREAS[0]);
  const [formData, setFormData] = useState({
    area: AREAS[0],
    type: FindingType.CONDICION_INSEGURA,
    severity: Severity.MEDIA,
    description: '',
  });
  const [media, setMedia] = useState<MediaItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newMedia: MediaItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      const promise = new Promise<MediaItem>((resolve) => {
        reader.onload = (event) => {
          resolve({
            id: Math.random().toString(36).substr(2, 9),
            type: file.type.startsWith('video') ? 'video' : 'image',
            url: URL.createObjectURL(file),
            base64: event.target?.result as string
          });
        };
      });
      reader.readAsDataURL(file);
      newMedia.push(await promise);
    }
    setMedia([...media, ...newMedia]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const mainImage = media.find(m => m.type === 'image')?.base64;
      const aiResponse = await analyzeSafetyFinding(formData.description, mainImage);

      const report: SafetyReport = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        ...formData,
        media,
        status: 'Abierto',
        aiAnalysis: aiResponse
      };

      onSave(report);
    } catch (error) {
      console.error(error);
      alert('Error al guardar el hallazgo');
    } finally {
      setLoading(false);
    }
  };

  const removeMedia = (id: string) => {
    setMedia(media.filter(m => m.id !== id));
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Area</label>
            <div className="space-y-2">
              <select
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                value={selectedAreaOption}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedAreaOption(val);
                  if (val !== 'Otro') {
                    setFormData({ ...formData, area: val as Area });
                  } else {
                    setFormData({ ...formData, area: customArea as Area });
                  }
                }}
              >
                {AREAS.map(area => <option key={area} value={area}>{area}</option>)}
                <option value="Otro">✍️ Otro (Escribir area personalizada...)</option>
              </select>

              {selectedAreaOption === 'Otro' && (
                <div className="relative animate-fadeIn">
                  <input
                    type="text"
                    required
                    placeholder="Escribe el nombre del area (ej. Bodega B, Linea 3...)"
                    className="w-full px-4 py-2 border border-blue-400 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none pr-10"
                    value={customArea}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCustomArea(val);
                      setFormData({ ...formData, area: val as Area });
                    }}
                  />
                  <span className="absolute right-3 top-2.5 text-slate-400 text-xs font-semibold">Personalizada</span>
                </div>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Tipo de Hallazgo</label>
            <select
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as FindingType })}
            >
              {FINDING_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Gravedad</label>
          <div className="flex flex-wrap gap-3">
            {SEVERITIES.map(sev => (
              <button
                key={sev}
                type="button"
                onClick={() => setFormData({ ...formData, severity: sev })}
                className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                  formData.severity === sev 
                    ? 'bg-slate-900 text-white border-slate-900' 
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Descripcion del Hallazgo</label>
          <textarea
            required
            rows={4}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            placeholder="Describe que sucedio o que condicion se observo..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Multimedia (Fotos/Video)</label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 mb-4">
            {media.map((item) => (
              <div key={item.id} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                {item.type === 'image' ? (
                  <img src={item.url} className="w-full h-full object-cover" alt="Preview" />
                ) : (
                  <video src={item.url} className="w-full h-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => removeMedia(item.id)}
                  className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:border-blue-500 hover:text-blue-500 transition-all"
            >
              <svg className="w-8 h-8 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              <span className="text-xs font-medium">Agregar</span>
            </button>
          </div>
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            capture="environment"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
            loading ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-yellow-400 hover:bg-yellow-500 text-slate-900 shadow-lg shadow-yellow-100'
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Analizando Riesgos con IA...
            </>
          ) : (
            <>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
              Finalizar Registro
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default FindingForm;
