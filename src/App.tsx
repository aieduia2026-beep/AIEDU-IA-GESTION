/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  FileSearch, 
  Settings, 
  Menu, 
  X, 
  ShieldCheck, 
  Zap, 
  MessageSquare, 
  Scale,
  LogOut,
  Plus
} from 'lucide-react';
import { cn } from './lib/utils';
import LandingPage from './components/LandingPage';
import ToolPage from './components/ToolPage';

export type Page = 'home' | 'tool' | 'settings';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem('GEMINI_API_KEY') || '');

  useEffect(() => {
    localStorage.setItem('GEMINI_API_KEY', apiKey);
  }, [apiKey]);

  const navItems = [
    { id: 'home', label: 'Dashboard', icon: Home, description: 'Menú Principal' },
    { id: 'tool', label: 'Monitoreo IA', icon: FileSearch, description: 'Herramientas' },
  ];

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentPage('home')}>
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold">AI</div>
            <h1 className="text-lg font-bold tracking-tight leading-none uppercase">
              AIEDU<br />
              <span className="text-[10px] text-slate-400 font-medium tracking-widest uppercase">IA-GESTIÓN</span>
            </h1>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 text-sm overflow-y-auto">
          <div className="text-slate-500 uppercase text-[10px] font-bold tracking-widest pb-2 px-2">Navegación</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id as Page)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200",
                currentPage === item.id 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
          
          <div className="pt-6 text-slate-500 uppercase text-[10px] font-bold tracking-widest pb-2 px-2">Sistema</div>
          <button
            onClick={() => setCurrentPage('settings')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200",
              currentPage === 'settings' 
                ? "bg-blue-600 text-white" 
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            )}
          >
            <Settings size={18} />
            Gemini Settings
          </button>
        </nav>

        {/* User Card */}
        <div className="p-4 bg-slate-950/50 m-4 rounded-xl border border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold">CP</div>
            <div>
              <div className="text-xs font-bold text-white">Christian P.</div>
              <div className="text-[10px] text-slate-400">Senior Dev & UX</div>
            </div>
          </div>
          <div className="text-[10px] text-slate-500 text-center uppercase tracking-tighter">
            v2.1.0 • I.E. J.A. Rázuri
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-2">
              <span className={cn("w-2 h-2 rounded-full", apiKey ? "bg-emerald-500 animate-pulse" : "bg-red-500")}></span>
              {apiKey ? "Gemini 1.5 Conectado" : "Esperando API Key"}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500 uppercase tracking-wider">UGEL Pacasmayo</span>
          </div>
          <div className="flex items-center gap-3">
             <button 
                onClick={() => setCurrentPage('tool')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-200 transition-transform active:scale-95"
             >
                NUEVO MONITOREO <Plus size={14} strokeWidth={3} />
             </button>
          </div>
        </header>

        {/* Dynamic Canvas Area */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#F8FAFC]">
          <AnimatePresence mode="wait">
            {currentPage === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <LandingPage onStart={() => setCurrentPage('tool')} />
              </motion.div>
            )}
            {currentPage === 'tool' && (
              <motion.div
                key="tool"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <ToolPage apiKey={apiKey} />
              </motion.div>
            )}
            {currentPage === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-3xl mx-auto py-12"
              >
                <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Settings className="text-blue-600" />
                    Configuración de API
                  </h2>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2 uppercase tracking-widest text-[10px]">
                        Google Gemini API Key
                      </label>
                      <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="AIza..."
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono text-sm"
                      />
                    </div>
                    <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex gap-4">
                      <ShieldCheck className="text-emerald-600 shrink-0" />
                      <div className="text-xs text-emerald-800 leading-relaxed">
                        <strong>Seguridad Local:</strong> La llave se almacena solo en tu navegador (localStorage). Nunca se envía a servidores externos excepto para las consultas directas a Google AI.
                      </div>
                    </div>
                    <button
                      onClick={() => setCurrentPage('home')}
                      className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors uppercase tracking-widest text-xs"
                    >
                      Guardar Configuración
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
