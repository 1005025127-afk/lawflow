import React from 'react';
import { 
  FileText, 
  Clock, 
  Scale, 
  Briefcase, 
  AlertCircle, 
  CheckCircle2, 
  Zap, 
  ChevronRight,
  TrendingUp,
  ShieldAlert
} from 'lucide-react';
import { motion } from 'motion/react';
import { LSEResult, FactItem } from '../services/lseService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SemanticBridgeProps {
  data: LSEResult | null;
  onUpdate?: (newData: LSEResult) => void;
}

export default function SemanticBridge({ data, onUpdate }: SemanticBridgeProps) {
  if (!data) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
          <Zap className="w-10 h-10 text-slate-300" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-400">等待数据输入</h2>
          <p className="text-slate-400 max-w-xs">请先在智法指挥中心输入案情并启动 LSE 引擎。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">语义桥梁工作台</h1>
            <span className={cn(
              "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
              data.perspective === 'plaintiff' ? "bg-brand-blue/10 text-brand-blue" : "bg-red-50 text-red-500"
            )}>
              {data.perspective === 'plaintiff' ? '原告视角' : '被告视角'}
            </span>
          </div>
          <p className="text-slate-500">结构化案情映射与法律要件对齐。</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            {data.legal_tags.map((tag, i) => (
              <div key={i} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-600 shadow-sm">
                {tag}
              </div>
            ))}
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div className="text-right">
            <div className="text-xs text-slate-400 uppercase tracking-widest">综合评分</div>
            <div className="text-2xl font-black text-brand-blue">{data.evaluation.total_score}</div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Summary & Diagnosis */}
        <div className="lg:col-span-4 space-y-8">
          <section className="glass-card p-6 space-y-6">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-blue" />
              <h2 className="font-bold text-slate-800">案情结构化摘要</h2>
            </div>
            
            <div className="space-y-6">
              <SummaryItem icon={Scale} label="主体关系" content={data.summary.subject} />
              <SummaryItem icon={Clock} label="时间线" content={data.summary.timeline} />
              <SummaryItem icon={Briefcase} label="核心诉求" content={data.summary.claims} />
              <SummaryItem icon={CheckCircle2} label="关键证据" content={data.summary.evidence} />
            </div>
          </section>

          <section className="glass-card p-6 space-y-6 bg-red-50/30 border-red-100">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <h2 className="font-bold text-slate-800">要件诊断与建议</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-red-500 uppercase tracking-wider">缺失要件</h3>
                <div className="flex flex-wrap gap-2">
                  {data.diagnosis.missing_elements.map((el, i) => (
                    <span key={i} className="px-2 py-1 bg-white border border-red-100 rounded text-xs text-red-600">
                      {el}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">补强建议</h3>
                <ul className="space-y-2">
                  {data.diagnosis.suggestions.map((s, i) => (
                    <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Granular Facts */}
        <div className="lg:col-span-8 space-y-8">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-blue" />
                <h2 className="font-bold text-slate-800">颗粒度事实拆解</h2>
              </div>
              <span className="text-xs text-slate-400 font-medium">共 {data.granular_facts.length} 个事实项</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.granular_facts.map((fact, index) => (
                <FactCard key={fact.id} fact={fact} index={index} perspective={data.perspective} />
              ))}
            </div>
          </section>

          <section className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-slate-800">多维评估模型</h2>
              <div className="text-[10px] text-slate-400 uppercase tracking-widest">LSE-Eval v2.0</div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <ScoreItem label="法律准确度" score={data.evaluation.legal_accuracy} />
              <ScoreItem label="事实完整性" score={data.evaluation.fact_completeness} />
              <ScoreItem label="诊断深度" score={data.evaluation.diagnosis_depth} />
              <ScoreItem label="可追溯性" score={data.evaluation.traceability} />
              <ScoreItem label="专业度" score={data.evaluation.professionalism} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function SummaryItem({ icon: Icon, label, content }: { icon: any, label: string, content: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
        <Icon className="w-3 h-3" />
        {label}
      </div>
      <p className="text-sm text-slate-700 leading-relaxed bg-slate-50/50 p-3 rounded-xl border border-slate-100">
        {content}
      </p>
    </div>
  );
}

function FactCard({ fact, index, perspective }: { fact: FactItem, index: number, perspective: string, key?: string }) {
  const isUnfavorable = fact.is_unfavorable && perspective === 'defendant';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={cn(
        "glass-card p-4 space-y-3 relative overflow-hidden group hover:shadow-lg transition-all duration-300",
        isUnfavorable && "border-red-200 bg-red-50/20"
      )}
    >
      <div className="flex items-start justify-between">
        <span className="text-[10px] font-black text-slate-200 uppercase tracking-tighter">FACT #{fact.id}</span>
        {isUnfavorable && (
          <div className="flex items-center gap-1 text-[10px] font-bold text-red-500 uppercase bg-red-100 px-2 py-0.5 rounded">
            <ShieldAlert className="w-3 h-3" />
            不利因素
          </div>
        )}
      </div>
      
      <p className="text-sm font-medium text-slate-800 leading-relaxed">
        {fact.text}
      </p>

      <div className="pt-2 border-t border-slate-100">
        <div className="text-[10px] text-slate-400 uppercase tracking-widest mb-1">原始语料</div>
        <p className="text-xs text-slate-500 italic line-clamp-2">
          "{fact.original_snippet}"
        </p>
      </div>

      <div className="absolute bottom-0 right-0 w-16 h-16 bg-slate-50 rounded-tl-full -mr-8 -mb-8 opacity-0 group-hover:opacity-100 transition-opacity" />
    </motion.div>
  );
}

function ScoreItem({ label, score }: { label: string, score: number }) {
  return (
    <div className="text-center space-y-2">
      <div className="relative w-16 h-16 mx-auto">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="transparent"
            stroke="currentColor"
            strokeWidth="4"
            className="text-slate-100"
          />
          <motion.circle
            cx="32"
            cy="32"
            r="28"
            fill="transparent"
            stroke="currentColor"
            strokeWidth="4"
            strokeDasharray={175.9}
            initial={{ strokeDashoffset: 175.9 }}
            animate={{ strokeDashoffset: 175.9 - (175.9 * score) / 100 }}
            className="text-brand-blue"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-800">
          {score}
        </div>
      </div>
      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{label}</div>
    </div>
  );
}
