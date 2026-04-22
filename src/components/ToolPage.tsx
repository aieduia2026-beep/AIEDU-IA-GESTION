import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  FileText, 
  Mic, 
  Youtube, 
  Image as ImageIcon, 
  Trash2, 
  Loader2, 
  AlertCircle,
  Play,
  Square,
  ChevronRight,
  Download,
  Plus,
  Sparkles,
  MessageSquare,
  Scale
} from 'lucide-react';
import mammoth from 'mammoth';
import { cn } from '../lib/utils';
import { analyzePedagogicalData } from '../services/geminiService';
import { generateAnexo3, generateAnexo5, generateAnexo6 } from '../services/documentService';
import { AnalysisResult } from '../types';
import AudioVisualizer from './AudioVisualizer';

interface ToolPageProps {
  apiKey: string;
}

type InputMode = 'images' | 'pdf' | 'word' | 'audio' | 'youtube';

export default function ToolPage({ apiKey }: ToolPageProps) {
  // UI State
  const [activeTab, setActiveTab] = useState<InputMode>('images');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activeResultTab, setActiveResultTab] = useState('evidencias');
  const [error, setError] = useState<string | null>(null);

  // Input Data State
  const [images, setImages] = useState<string[]>([]);
  const [pdfText, setPdfText] = useState('');
  const [wordText, setWordText] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [audioTranscription, setAudioTranscription] = useState('');
  const [teacherVoice, setTeacherVoice] = useState('');
  const [additionalEvidence, setAdditionalEvidence] = useState('');

  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Handlers
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleWordUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    setWordText(result.value);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMediaStream(stream);
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e: BlobEvent) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        // In a real app, you'd send this to a transcription service.
        // Here we simulate transcription or send it as part of multimodal later
        setAudioTranscription("Grabación de audio realizada. Se procesará el contenido sonoro.");
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      setError("Error al acceder al micrófono.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaStream?.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      setMediaStream(null);
    }
  };

  const runAnalysis = async () => {
    if (!apiKey) {
      setError("Por favor, configura tu API Key en la sección de configuración.");
      return;
    }
    
    setIsAnalyzing(true);
    setError(null);
    try {
      const data = await analyzePedagogicalData(apiKey, {
        images,
        pdfText,
        wordText,
        youtubeSummary: youtubeUrl,
        audioTranscription,
        teacherVoice,
        additionalEvidence
      });
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Error al realizar el análisis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const updateRubricDirectly = (id: number, level: number) => {
    if (!result) return;
    const newRubricas = result.rubricas.map(r => 
      r.id === id ? { ...r, nivel: level as 1|2|3|4 } : r
    );
    setResult({ ...result, rubricas: newRubricas });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Input */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6">
            <h2 className="text-xl font-display font-bold text-slate-900 border-b border-slate-50 pb-4">
              Captura de Evidencias
            </h2>

            <div className="grid grid-cols-5 gap-3">
              {[
                { id: 'images', icon: ImageIcon, color: "text-blue-600", bg: "bg-blue-50" },
                { id: 'pdf', icon: FileText, color: "text-red-500", bg: "bg-red-50" },
                { id: 'word', icon: Upload, color: "text-blue-500", bg: "bg-blue-50" },
                { id: 'audio', icon: Mic, color: "text-orange-500", bg: "bg-orange-50" },
                { id: 'youtube', icon: Youtube, color: "text-rose-500", bg: "bg-rose-50" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as InputMode)}
                  className={cn(
                    "p-3 rounded-xl flex flex-col items-center gap-2 transition-all border shadow-sm group",
                    activeTab === tab.id 
                      ? "bg-white border-blue-600 ring-2 ring-blue-100" 
                      : "bg-white border-slate-200 hover:border-blue-300"
                  )}
                >
                  <div className={cn("p-2 rounded-lg transition-colors", tab.bg)}>
                    <tab.icon size={20} className={tab.color} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-tighter text-slate-500">{tab.id}</span>
                </button>
              ))}
            </div>

            <div className="min-h-[240px] bg-slate-50 rounded-2xl p-4 border-2 border-dashed border-slate-200">
              <AnimatePresence mode="wait">
                {activeTab === 'images' && (
                  <motion.div key="images" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                    <label className="block w-full cursor-pointer bg-white border border-slate-200 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors">
                      <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                      <div className="flex flex-col items-center gap-2">
                        <Plus className="text-blue-600" />
                        <span className="text-sm font-medium text-slate-600">Subir Imágenes de Cuadernos de Campo</span>
                      </div>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {images.map((img, i) => (
                        <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 group">
                          <img src={img} alt="Preview" className="w-full h-full object-cover" />
                          <button 
                            onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                            className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
                {activeTab === 'pdf' && (
                  <motion.div key="pdf" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contenido del PDF Técnico</label>
                       <textarea 
                         value={pdfText} 
                         onChange={(e) => setPdfText(e.target.value)}
                         placeholder="Pega aquí el texto del PDF para su análisis..."
                         className="w-full h-40 px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                       />
                    </div>
                    <p className="text-[10px] text-slate-400 italic">Próximamente: Integración directa con archivos PDF técnicos.</p>
                  </motion.div>
                )}
                {activeTab === 'word' && (
                  <motion.div key="word" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <label className="block w-full cursor-pointer bg-white border border-slate-200 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors">
                      <input type="file" accept=".docx" className="hidden" onChange={handleWordUpload} />
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="text-blue-600" />
                        <span className="text-sm font-medium text-slate-600">Importar Archivo Word</span>
                      </div>
                    </label>
                    {wordText && <p className="mt-4 text-xs text-slate-500 line-clamp-3 italic">Contenido cargado: {wordText.substring(0, 100)}...</p>}
                  </motion.div>
                )}
                {activeTab === 'audio' && (
                  <motion.div key="audio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <AudioVisualizer stream={mediaStream} isRecording={isRecording} />
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      className={cn(
                        "w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all",
                        isRecording ? "bg-red-500 text-white animate-pulse" : "bg-slate-900 text-white hover:bg-slate-800"
                      )}
                    >
                      {isRecording ? (
                        <><Square size={20} fill="currentColor" /> Detener Grabación</>
                      ) : (
                        <><Mic size={20} /> Iniciar Dictado en Vivo</>
                      )}
                    </button>
                  </motion.div>
                )}
                {activeTab === 'youtube' && (
                  <motion.div key="youtube" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">URL de YouTube</label>
                       <input 
                         type="text" 
                         value={youtubeUrl} 
                         onChange={(e) => setYoutubeUrl(e.target.value)}
                         placeholder="https://youtube.com/watch?v=..."
                         className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                       />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Voz del Docente (Opcional)</label>
                <textarea 
                  value={teacherVoice}
                  onChange={(e) => setTeacherVoice(e.target.value)}
                  placeholder="Lo que el docente expresa durante el monitoreo..."
                  className="w-full h-24 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Evidencia Adicional (Refinamiento)</label>
                <textarea 
                   value={additionalEvidence}
                   onChange={(e) => setAdditionalEvidence(e.target.value)}
                   placeholder="Agrega contextos adicionales para la IA..."
                   className="w-full h-24 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            </div>

            <button
              onClick={runAnalysis}
              disabled={isAnalyzing}
              className={cn(
                "w-full py-4 rounded-2xl font-black text-lg transition-all shadow-xl",
                isAnalyzing ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/25 active:scale-95"
              )}
            >
              {isAnalyzing ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin" /> Procesando con IA...
                </span>
              ) : (
                "EJECUTAR ANÁLISIS"
              )}
            </button>
            {error && (
              <div className="flex items-center gap-2 text-red-500 bg-red-50 p-4 rounded-xl text-sm border border-red-100">
                <AlertCircle size={16} className="shrink-0" />
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-2">
          {!result && !isAnalyzing && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 bg-slate-50 rounded-3xl border border-dotted border-slate-300 p-12">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                <Sparkles size={40} />
              </div>
              <div>
                <h3 className="text-xl font-display font-semiblod text-slate-600">Aún no hay resultados</h3>
                <p className="text-slate-400 text-sm max-w-xs mx-auto">Sube tus evidencias a la izquierda y presiona el botón de análisis para comenzar.</p>
              </div>
            </div>
          )}

          {isAnalyzing && (
             <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                  <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600" size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-display font-bold text-slate-900">IA-GESTIÓN está pensando</h3>
                  <p className="text-slate-500 mt-2">Estamos analizando evidencias técnicas y alineando al MBDD...</p>
                  <div className="mt-8 flex gap-2">
                    {[0, 1, 2].map(i => <div key={i} className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />)}
                  </div>
                </div>
             </div>
          )}

          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden"
            >
              {/* Header result */}
              <div className="p-8 bg-slate-900 text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-display font-bold">{result.teacherData.nombre}</h2>
                    <p className="text-blue-400 text-sm font-medium">{result.teacherData.area} • {result.teacherData.grado}</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                       onClick={() => generateAnexo3(result)}
                       className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2 text-xs font-bold"
                    >
                      <Download size={16} /> ANEXO 3
                    </button>
                    <button 
                      onClick={() => generateAnexo5(result)}
                       className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2 text-xs font-bold"
                    >
                      <Download size={16} /> ANEXO 5
                    </button>
                    <button 
                      onClick={() => generateAnexo6(result)}
                       className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center gap-2 text-xs font-bold"
                    >
                      <Download size={16} /> ANEXO 6
                    </button>
                  </div>
                </div>
              </div>

              {/* Tabs Result */}
              <div className="flex border-b border-slate-100">
                {['evidencias', 'monitoreo', 'dialogo', 'mapa'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveResultTab(tab)}
                    className={cn(
                      "px-6 py-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2",
                      activeResultTab === tab 
                        ? "text-blue-600 border-blue-600" 
                        : "text-slate-400 border-transparent hover:text-slate-600"
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="p-8 min-h-[400px]">
                <AnimatePresence mode="wait">
                  {activeResultTab === 'evidencias' && (
                    <motion.div key="res-ev" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                      {result.evidencias.map((ev, i) => (
                        <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="md:col-span-2">
                            <span className="text-[10px] font-black text-blue-600 uppercase">Conducta</span>
                            <p className="text-sm font-medium text-slate-800">{ev.conducta}</p>
                          </div>
                          <div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Interpretación</span>
                            <p className="text-xs text-slate-600 leading-relaxed">{ev.interpretacion}</p>
                          </div>
                          <div className="flex flex-col items-end justify-center">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-lg mb-2">Desempeño {ev.desempenoRelacionado}</span>
                            <p className="text-[9px] text-slate-400 italic text-right">{ev.sustentoLegal}</p>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {activeResultTab === 'monitoreo' && (
                    <motion.div key="res-mo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-6">
                         <h4 className="font-display font-bold text-slate-900 border-l-4 border-green-500 pl-3">Fortalezas</h4>
                         <ul className="space-y-2">
                           {result.resumen.fortalezas.map((f, i) => (
                             <li key={i} className="flex gap-2 text-sm text-slate-600">
                               <ChevronRight className="text-green-500 shrink-0" size={16} /> {f}
                             </li>
                           ))}
                         </ul>
                         <h4 className="font-display font-bold text-slate-900 border-l-4 border-red-500 pl-3">Debilidades</h4>
                         <ul className="space-y-2">
                           {result.resumen.debilidades.map((d, i) => (
                             <li key={i} className="flex gap-2 text-sm text-slate-600">
                               <ChevronRight className="text-red-500 shrink-0" size={16} /> {d}
                             </li>
                           ))}
                         </ul>
                       </div>
                       <div className="space-y-6">
                         <h4 className="font-display font-bold text-slate-900 border-l-4 border-blue-500 pl-3">Compromisos</h4>
                         <ul className="space-y-2">
                           {result.resumen.compromisos.map((c, i) => (
                             <li key={i} className="flex gap-2 text-sm text-slate-600">
                               <ChevronRight className="text-blue-500 shrink-0" size={16} /> {c}
                             </li>
                           ))}
                         </ul>
                       </div>
                    </motion.div>
                  )}

                  {activeResultTab === 'dialogo' && (
                    <motion.div key="res-di" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                      <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                        <h4 className="font-display font-bold text-slate-900 mb-2">Refuerzo de Logros</h4>
                        <p className="text-sm text-slate-600">{result.dialogo.logros}</p>
                      </div>
                      <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                        <h4 className="font-display font-bold text-slate-900 mb-2">Desafíos y Reflexión</h4>
                        <p className="text-sm text-slate-600 mb-4">{result.dialogo.necesidades}</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {result.dialogo.preguntasReflexivas.map((p, i) => (
                            <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-3">
                              <MessageSquare className="text-blue-500 shrink-0" size={18} />
                              <p className="text-xs font-semibold text-slate-700 italic">"¿{p}?"</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeResultTab === 'mapa' && (
                    <motion.div key="res-ma" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                        {result.rubricas.slice(0, 5).map((rubrica) => (
                          <div key={rubrica.id} className="space-y-2">
                            <div className={cn(
                              "heat-cell",
                              rubrica.nivel === 1 ? "level-1" : 
                              rubrica.nivel === 2 ? "level-2" : 
                              rubrica.nivel === 3 ? "level-3" : "level-4"
                            )}>
                              {rubrica.nivel}
                            </div>
                            <div className="text-[10px] font-bold text-center uppercase leading-none text-slate-500">
                              D{rubrica.id} {rubrica.nombre.split(' ')[0]}
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                          <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                             <Sparkles className="text-blue-600" size={16} /> Interpretación Pedagógica (Gemini)
                          </h3>
                          <p className="text-xs leading-relaxed text-slate-600">
                            {result.rubricas.find(r => r.nivel <= 2) 
                              ? `Se identifica una oportunidad de mejora crítica en el desempeño ${result.rubricas.find(r => r.nivel <= 2)?.id}. ${result.rubricas.find(r => r.nivel <= 2)?.sustentoTecnico}`
                              : "El desempeño docente muestra una tendencia hacia la consolidación de estrategias de pensamiento crítico y clima de aula positivo."}
                          </p>
                        </div>
                        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                          <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2 uppercase tracking-wider">
                            <Scale className="text-slate-400" size={16} /> Sustento Legal MBDD
                          </h3>
                          <ul className="text-[11px] space-y-2 text-slate-600 italic">
                            <li>• RSG N° 025-2019-MINEDU (Rubricas v2)</li>
                            <li>• Marco de Buen Desempeño Docente (MBDD)</li>
                            <li>• Ley de Reforma Magisterial N° 29944</li>
                          </ul>
                        </div>
                      </div>

                      <footer className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 -mx-8 -mb-8">
                        <button className="px-4 py-2 border border-slate-200 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-white transition-colors">
                          Editar Evidencia
                        </button>
                        <button 
                          onClick={() => generateAnexo3(result)}
                          className="px-4 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm"
                        >
                          Exportar Anexos <Download size={14} />
                        </button>
                      </footer>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
