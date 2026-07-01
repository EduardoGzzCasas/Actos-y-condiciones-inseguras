
import { Area, FindingType, Severity } from './types';

export const AREAS = [
  'Planta de Produccion',
  'Almacen y Logistica',
  'Mantenimiento y Talleres',
  'Oficinas y Administracion',
  'Patio de Maniobras',
  'Area de Embarques / Recibo',
  'Laboratorio y Calidad',
  'Comedor y Areas Comunes',
  'Estacionamiento y Accesos',
  'Seguridad y Vigilancia',
  'Servicios Medicos / Enfermeria',
  'Sistemas / TI',
  'Taller de Soldadura',
  'Zona de Carga y Descarga',
  'Residuos y Medio Ambiente'
];
export const FINDING_TYPES = Object.values(FindingType);
export const SEVERITIES = Object.values(Severity);

export const SEVERITY_COLORS = {
  [Severity.BAJA]: 'bg-green-100 text-green-800 border-green-200',
  [Severity.MEDIA]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [Severity.ALTA]: 'bg-orange-100 text-orange-800 border-orange-200'
};

export const AREA_COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899'  // pink
];
