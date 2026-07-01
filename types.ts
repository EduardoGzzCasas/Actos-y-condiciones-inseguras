
export type Area = string;

export enum FindingType {
  ACTO_INSEGURO = 'Acto Inseguro',
  CONDICION_INSEGURA = 'Condicion Insegura'
}

export enum Severity {
  BAJA = 'Baja',
  MEDIA = 'Media',
  ALTA = 'Alta'
}

export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  base64?: string;
}

export interface SafetyReport {
  id: string;
  date: string;
  area: Area;
  type: FindingType;
  severity: Severity;
  description: string;
  media: MediaItem[];
  status: 'Abierto' | 'En Proceso' | 'Cerrado';
  aiAnalysis?: string;
  correctiveAction?: string;
}

export interface DashboardStats {
  byArea: { name: string; value: number }[];
  byType: { name: string; value: number }[];
  bySeverity: { name: string; value: number }[];
  timeline: { date: string; count: number }[];
}
