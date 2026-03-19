import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Share2, 
  Printer, 
  CheckCircle2, 
  ShieldCheck, 
  Award,
  ChevronRight,
  Loader2,
  Mail,
  Zap
} from 'lucide-react';
import { motion } from 'motion/react';
import { LSEResult } from '../services/lseService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface InsightReportProps {
  data: LSEResult | null;
}

export default function InsightReport({ data }: InsightReportProps) {
  const [isExporting, setIsExporting] = useState(false);

  if (!data) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
          <FileText className="w-10 h-10 text-slate-300" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-400">等待数据输入</h2>
          <p className="text-slate-400 max-w-xs">请先在智法指挥中心输入案情并启动 LSE 引擎。</p>
        </div>
      </div>
    );
  }

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert('报告已生成并准备下载！');
    }, 2000);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">专业成果导出</h1>
          <p className="text-slate-500">生成标准化的法律案情结构化报告与研判意见。</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-slate-600 transition-all shadow-sm">
            <Printer className="w-5 h-5" />
          </button>
          <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-slate-600 transition-all shadow-sm">
            <Share2 className="w-5 h-5" />
          </button>
          <button 
            onClick={handleExport}
            disabled={isExporting}
            className="px-6 py-3 bg-brand-blue text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-brand-blue/20 hover:bg-brand-blue/90 transition-all disabled:opacity-50"
          >
            {isExporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            导出 PDF 报告
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Report Preview */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden min-h-[800px] flex flex-col">
            {/* Report Header */}
            <div className="p-12 border-b border-slate-100 bg-slate-50/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/5 rounded-full -mr-32 -mt-32" />
              <div className="relative z-10 flex justify-between items-start">
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-brand-blue rounded-2xl flex items-center justify-center shadow-lg shadow-brand-blue/20">
                    <span className="text-white font-black text-2xl">LSE</span>
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">法律案情结构化研判报告</h2>
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                      <span>编号: {data.case_id}</span>
                      <span className="w-1 h-1 bg-slate-300 rounded-full" />
                      <span>日期: {new Date().toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right space-y-2">
                  <div className="flex items-center justify-end gap-2 text-brand-blue font-bold">
                    <ShieldCheck className="w-5 h-5" />
                    <span className="text-sm uppercase tracking-widest">AI 深度认证</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium">
                    基于 Gemini 3.1 Pro 引擎生成
                  </div>
                </div>
              </div>
            </div>

            {/* Report Content */}
            <div className="p-12 flex-1 space-y-10">
              <section className="space-y-4">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-brand-blue rounded-full" />
                  案情核心摘要
                </h3>
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">争议焦点</span>
                    <p className="text-sm text-slate-700 font-medium">{data.dispute_focus}</p>
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">管辖建议</span>
                    <p className="text-sm text-slate-700 font-medium">{data.jurisdiction_level}</p>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-brand-blue rounded-full" />
                  结构化事实清单
                </h3>
                <div className="space-y-3">
                  {data.granular_facts.slice(0, 5).map((fact, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-xs font-black text-slate-300 mt-0.5">{i + 1}</span>
                      <p className="text-sm text-slate-700 leading-relaxed">{fact.text}</p>
                    </div>
                  ))}
                  {data.granular_facts.length > 5 && (
                    <div className="text-center text-xs text-slate-400 pt-2">
                      ... 更多 {data.granular_facts.length - 5} 项事实已在完整版报告中列出
                    </div>
                  )}
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-brand-blue rounded-full" />
                  研判意见
                </h3>
                <div className="p-6 bg-brand-blue/5 border border-brand-blue/10 rounded-2xl space-y-4">
                  <div className="flex items-center gap-2 text-brand-blue font-bold text-sm">
                    <Award className="w-4 h-4" />
                    专家建议
                  </div>
                  <ul className="space-y-3">
                    {data.diagnosis.suggestions.map((s, i) => (
                      <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>

            {/* Report Footer */}
            <div className="p-12 border-t border-slate-100 bg-slate-50/30 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center">
                  <Mail className="w-5 h-5 text-slate-400" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-800">智法 LSE 实验室</div>
                  <div className="text-[10px] text-slate-400">lse-lab@legal-ai.com</div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="w-12 h-12 border-2 border-brand-blue/20 rounded-full flex items-center justify-center p-1">
                  <div className="w-full h-full bg-brand-blue/10 rounded-full flex items-center justify-center text-brand-blue font-black text-[8px] uppercase">
                    SEAL
                  </div>
                </div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Verified by LSE Engine
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Options */}
        <div className="space-y-6">
          <div className="glass-card p-6 space-y-6">
            <h3 className="font-bold text-slate-800">导出选项</h3>
            <div className="space-y-4">
              <ExportOption label="完整研判报告" description="包含所有颗粒度事实与类案分析" active />
              <ExportOption label="简版案情摘要" description="仅包含核心事实与争议焦点" />
              <ExportOption label="证据补强清单" description="针对缺失要件的专项补强建议" />
            </div>
          </div>

          <div className="glass-card p-6 space-y-4 bg-slate-900 text-white">
            <h3 className="font-bold flex items-center gap-2">
              <Zap className="w-5 h-5 text-brand-blue" />
              高级功能
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              升级至专业版，可解锁“一键生成起诉状/答辩状”功能，并支持多方协同在线批注。
            </p>
            <button className="w-full py-3 bg-brand-blue text-white rounded-xl font-bold text-sm hover:bg-brand-blue/90 transition-all">
              了解更多
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExportOption({ label, description, active = false }: { label: string, description: string, active?: boolean }) {
  return (
    <div className={cn(
      "p-4 rounded-2xl border transition-all cursor-pointer group",
      active ? "bg-brand-blue/5 border-brand-blue/30" : "bg-white border-slate-100 hover:border-slate-200"
    )}>
      <div className="flex items-center justify-between mb-1">
        <span className={cn("text-sm font-bold", active ? "text-brand-blue" : "text-slate-700")}>{label}</span>
        <div className={cn(
          "w-4 h-4 rounded-full border flex items-center justify-center",
          active ? "border-brand-blue bg-brand-blue" : "border-slate-200"
        )}>
          {active && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
        </div>
      </div>
      <p className="text-xs text-slate-400">{description}</p>
    </div>
  );
}
