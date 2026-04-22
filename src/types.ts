export interface TeacherData {
  nombre: string;
  dni: string;
  area: string;
  grado: string;
  horas: string;
  monitor: string;
  fecha: string;
}

export interface Evidence {
  conducta: string;
  interpretacion: string;
  desempenoRelacionado: number; // 1 to 7
  sustentoLegal: string;
}

export interface PerformanceRubric {
  id: number;
  nombre: string;
  nivel: 1 | 2 | 3 | 4;
  sustentoTecnico: string;
}

export interface MonitoringSummary {
  fortalezas: string[];
  debilidades: string[];
  propuestasMejora: string[];
  compromisos: string[];
}

export interface DialogueMatrix {
  logros: string;
  necesidades: string;
  compromisos: string;
  preguntasReflexivas: string[];
}

export interface AnalysisResult {
  teacherData: TeacherData;
  evidencias: Evidence[];
  rubricas: PerformanceRubric[];
  resumen: MonitoringSummary;
  dialogo: DialogueMatrix;
}
