import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  Search, 
  ChevronRight, 
  ExternalLink, 
  BarChart3, 
  Layers, 
  Zap,
  ArrowRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { LSEResult } from '../services/lseService';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer 
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CaseNavigatorProps {
  data: LSEResult | null;
}

export default function CaseNavigator({ data }: CaseNavigatorProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  if (!data) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
          <Compass className="w-10 h-10 text-slate-300" />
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
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">类案研判中心</h1>
          <p className="text-slate-500">基于 LSE 结构化特征的类案检索与五维对标。</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="px-4 py-2 bg-white border border-slate-200 rounded-xl flex items-center gap-2 shadow-sm">
            <Search className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-medium text-slate-600">检索范围：全国法院</span>
          </div>
          <div className="px-4 py-2 bg-brand-blue text-white rounded-xl flex items-center gap-2 shadow-lg shadow-brand-blue/20 font-bold text-sm">
            <Zap className="w-4 h-4" />
            重新匹配
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Similar Cases List */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
              <Layers className="w-5 h-5 text-brand-blue" />
              高相似度类案
            </h2>
            <span className="text-xs text-slate-400 uppercase tracking-widest">Top 3 Matches</span>
          </div>

          <div className="space-y-4">
            {data.similar_cases.map((caseItem, index) => (
              <motion.div
                key={caseItem.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 group hover:border-brand-blue/30 transition-all duration-300 cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black text-brand-blue bg-brand-blue/10 px-2 py-0.5 rounded">
                        {Math.round(caseItem.similarity * 100)}% 相似
                      </span>
                      <span className="text-xs text-slate-400">{caseItem.court}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 group-hover:text-brand-blue transition-colors">
                      {caseItem.title}
                    </h3>
                  </div>
                  <ExternalLink className="w-5 h-5 text-slate-300 group-hover:text-brand-blue transition-colors" />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">裁判要旨</div>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {caseItem.key_points}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">案情差异</div>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {caseItem.differences}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                      <BarChart3 className="w-3 h-3" />
                      五维对标已完成
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-brand-blue opacity-0 group-hover:opacity-100 transition-opacity">
                    查看详情
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Column: Radar Comparison */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-bold text-slate-800">五维特征对标</h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-brand-blue rounded-full" />
                  <span className="text-[10px] font-bold text-slate-400">本案</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-slate-200 rounded-full" />
                  <span className="text-[10px] font-bold text-slate-400">类案</span>
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-[400px]">
              {isMounted && (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={transformRadarData(data.similar_cases[0].radar_data)}>
                    <PolarGrid stroke="#f1f5f9" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name="本案"
                      dataKey="current"
                      stroke="#2563EB"
                      fill="#2563EB"
                      fillOpacity={0.1}
                    />
                    <Radar
                      name="类案"
                      dataKey="similar"
                      stroke="#e2e8f0"
                      fill="#e2e8f0"
                      fillOpacity={0.1}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="mt-8 space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">对标分析</h4>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-sm text-slate-600 leading-relaxed">
                  本案在<span className="font-bold text-brand-blue">证据链条</span>与<span className="font-bold text-brand-blue">法律适用</span>维度与类案高度吻合。主要差异在于事实细节的颗粒度，建议参考类案中关于“违约责任”的认定逻辑。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function transformRadarData(data: any) {
  const mapping: Record<string, string> = {
    facts: '案情事实',
    evidence: '证据强度',
    law: '法律适用',
    procedure: '程序正当',
    logic: '裁判逻辑'
  };

  return Object.entries(data).map(([key, value]) => ({
    subject: mapping[key] || key,
    current: 85, // Mock current case baseline
    similar: value as number,
    fullMark: 100
  }));
}
