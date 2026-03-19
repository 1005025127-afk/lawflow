/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { 
  LayoutDashboard, 
  Network, 
  Compass, 
  FileText, 
  Settings,
  HelpCircle,
  ChevronRight,
  LogOut,
  User,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ErrorBoundary from './components/ErrorBoundary';
import { LSEResult } from './services/lseService';

// Lazy load components to prevent initialization issues and improve performance
const CommandCenter = lazy(() => import('./components/CommandCenter'));
const SemanticBridge = lazy(() => import('./components/SemanticBridge'));
const CaseNavigator = lazy(() => import('./components/CaseNavigator'));
const InsightReport = lazy(() => import('./components/InsightReport'));

type Station = 'command' | 'bridge' | 'navigator' | 'report';

export default function App() {
  const [activeStation, setActiveStation] = useState<Station>('command');
  const [caseData, setCaseData] = useState<LSEResult | null>(null);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);

  const stations = [
    { id: 'command', name: '智法指挥中心', icon: LayoutDashboard },
    { id: 'bridge', name: '语义桥梁工作台', icon: Network },
    { id: 'navigator', name: '类案研判中心', icon: Compass },
    { id: 'report', name: '专业成果导出', icon: FileText },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-morning-mist">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarExpanded ? 240 : 80 }}
        onMouseEnter={() => setIsSidebarExpanded(true)}
        onMouseLeave={() => setIsSidebarExpanded(false)}
        className="flex flex-col bg-white border-r border-slate-200 z-50 overflow-hidden"
      >
        <div className="p-6 flex items-center gap-4">
          <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-brand-blue/20">
            <span className="text-white font-bold text-xl">L</span>
          </div>
          <AnimatePresence>
            {isSidebarExpanded && (
              <motion.span
                key="sidebar-title"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-bold text-slate-800 whitespace-nowrap"
              >
                LSE 深度融合版
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {stations.map((station) => (
            <button
              key={station.id}
              onClick={() => setActiveStation(station.id as Station)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-300 group ${
                activeStation === station.id 
                  ? 'bg-brand-blue text-white shadow-lg shadow-brand-blue/30' 
                  : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
              }`}
            >
              <station.icon className={`w-6 h-6 shrink-0 transition-transform duration-300 ${activeStation !== station.id && 'group-hover:scale-110'}`} />
              <AnimatePresence>
                {isSidebarExpanded && (
                  <motion.span
                    key={`sidebar-label-${station.id}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="font-medium whitespace-nowrap"
                  >
                    {station.name}
                  </motion.span>
                )}
              </AnimatePresence>
              {activeStation === station.id && isSidebarExpanded && (
                <ChevronRight className="w-4 h-4 ml-auto" />
              )}
            </button>
          ))}
        </nav>

        <div className="px-4 py-6 border-t border-slate-100 space-y-2">
          <button className="w-full flex items-center gap-4 p-3 rounded-xl text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all group">
            <Settings className="w-6 h-6 shrink-0 group-hover:rotate-45 transition-transform duration-500" />
            {isSidebarExpanded && <span className="font-medium">设置</span>}
          </button>
          <button className="w-full flex items-center gap-4 p-3 rounded-xl text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all">
            <HelpCircle className="w-6 h-6 shrink-0" />
            {isSidebarExpanded && <span className="font-medium">帮助</span>}
          </button>
          <div className="pt-4 flex items-center gap-4 p-3">
            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center shrink-0">
              <User className="w-6 h-6 text-slate-400" />
            </div>
            {isSidebarExpanded && (
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold text-slate-800 truncate">张律师</span>
                <span className="text-xs text-slate-400 truncate">高级合伙人</span>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden">
        <ErrorBoundary>
          <Suspense fallback={
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-brand-blue animate-spin" />
            </div>
          }>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStation}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                className="h-full w-full overflow-auto"
              >
                {activeStation === 'command' && (
                  <CommandCenter 
                    onProcessComplete={(data) => {
                      setCaseData(data);
                      setActiveStation('bridge');
                    }} 
                  />
                )}
                {activeStation === 'bridge' && (
                  <SemanticBridge 
                    data={caseData} 
                    onUpdate={(newData) => setCaseData(newData)}
                  />
                )}
                {activeStation === 'navigator' && (
                  <CaseNavigator 
                    data={caseData}
                  />
                )}
                {activeStation === 'report' && (
                  <InsightReport 
                    data={caseData}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}
