import React from 'react';
import { motion } from 'motion/react';
import { 
  Zap, 
  Target, 
  MessageSquare, 
  Scale, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  const benefits = [
    {
      title: "Ahorro de Tiempo",
      description: "Automatiza la transcripción y el análisis de cuadernos de campo en segundos.",
      icon: Zap,
      color: "text-amber-500",
      bg: "bg-amber-50"
    },
    {
      title: "Precisión Técnica",
      description: "Alineamiento estricto al Marco de Buen Desempeño Docente (MBDD).",
      icon: Target,
      color: "text-blue-500",
      bg: "bg-blue-50"
    },
    {
      title: "Diálogo Reflexivo",
      description: "Genera matrices de preguntas para fomentar el crecimiento docente.",
      icon: MessageSquare,
      color: "text-green-500",
      bg: "bg-green-50"
    },
    {
      title: "Sustento Legal",
      description: "Fundamentación basada en normativas actuales del MINEDU.",
      icon: Scale,
      color: "text-purple-500",
      bg: "bg-purple-50"
    }
  ];

  return (
    <div className="space-y-24 pb-24">
      {/* Hero Section */}
      <section className="relative pt-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider"
            >
              <Sparkles size={14} />
              Revolución Digital Pedagógica
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-5xl md:text-7xl font-display font-black text-slate-900 leading-[1.1] tracking-tight"
            >
              Gestión Educativa <br />
              <span className="text-blue-600 italic">Impulsada por IA</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto"
            >
              Analiza, evalúa y retroalimenta el desempeño docente con precisión quirúrgica. 
              Diseñado específicamente para coordinadores de la I.E. J.A. Rázuri.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
            >
              <button
                onClick={onStart}
                className="group relative px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-xl shadow-blue-500/25"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Empezar Análisis <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-blue-700 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300" />
              </button>
              <button
                className="px-8 py-4 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 transition-all"
              >
                Ver Tutorial
              </button>
            </motion.div>
          </div>
        </div>

        {/* Decorative Grid */}
        <div className="absolute top-0 left-0 w-full h-full -z-0 opacity-[0.03] pointer-events-none overflow-hidden">
          <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] w-[200%] h-full">
            {Array.from({ length: 400 }).map((_, i) => (
              <div key={i} className="border border-slate-900 h-20" />
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group p-8 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className={`w-14 h-14 ${benefit.bg} ${benefit.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <benefit.icon size={28} />
              </div>
              <h3 className="text-xl font-display font-bold text-slate-900 mb-3">{benefit.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{benefit.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Authorship Section */}
      <section className="max-w-4xl mx-auto px-4 text-center">
        <div className="p-12 bg-slate-900 rounded-[3rem] text-white relative overflow-hidden">
          <div className="relative z-10 flex flex-col items-center">
            <img 
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Christian" 
              alt="Author" 
              className="w-24 h-24 rounded-full border-4 border-blue-600 mb-6 bg-slate-800"
            />
            <h2 className="text-3xl font-display font-bold mb-2">Christian P.</h2>
            <p className="text-blue-400 font-medium mb-6 uppercase tracking-widest text-xs">Autor y Desarrollador Líder</p>
            <p className="text-slate-400 text-lg max-w-lg italic">
              "Esta herramienta nace de la necesidad de dignificar la labor de monitoreo, 
              convirtiéndola en un proceso verdaderamente técnico y reflexivo."
            </p>
          </div>
          {/* Abstract Shape */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        </div>
      </section>
    </div>
  );
}
