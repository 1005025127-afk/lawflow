import React, { useState } from 'react';
import { 
  Send, 
  Sparkles, 
  Shield, 
  User, 
  Activity, 
  Database, 
  Search, 
  FileCheck, 
  FileText,
  Image as ImageIcon,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { processLegalCase, LSEResult } from '../services/lseService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CommandCenterProps {
  onProcessComplete: (data: LSEResult) => void;
}

const steps = [
  { id: 'cleaning', name: '数据清洗', icon: Database, description: '移除语气词，映射标准法律术语' },
  { id: 'understanding', name: '案情理解', icon: Search, description: '剥离情绪，提取核心事实' },
  { id: 'granular', name: '颗粒度拆解', icon: Activity, description: '拆解为动作、转账、沟通瞬间' },
  { id: 'diagnosis', name: '要件诊断', icon: FileCheck, description: '扫描缺失的法律要件' },
  { id: 'simulation', name: '类案模拟', icon: Sparkles, description: '生成五维雷达图数据' },
];

export default function CommandCenter({ onProcessComplete }: CommandCenterProps) {
  const [inputText, setInputText] = useState('');
  const [perspective, setPerspective] = useState<'plaintiff' | 'defendant'>('plaintiff');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [caseImageUrl, setCaseImageUrl] = useState<string | null>(null);

  const handleProcess = async () => {
    if (!inputText.trim()) return;
    
    setIsProcessing(true);
    setCurrentStep(0);

    // Simulate pipeline steps
    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= steps.length - 1) {
          clearInterval(stepInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);

    try {
      const result = await processLegalCase(inputText, perspective);
      clearInterval(stepInterval);
      setCurrentStep(steps.length); // All steps complete
      
      // Small delay to show completion
      setTimeout(() => {
        onProcessComplete(result);
      }, 1000);
    } catch (error) {
      console.error('Processing error:', error);
      clearInterval(stepInterval);
      setIsProcessing(false);
      setCurrentStep(-1);
    }
  };

  const handleGenerateImage = async () => {
    if (!inputText.trim()) return;
    setIsGeneratingImage(true);
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: `法律案情可视化：${inputText.substring(0, 100)}` }),
      });
      const data = await response.json();
      if (data.imageUrl) {
        setCaseImageUrl(data.imageUrl);
      }
    } catch (error) {
      console.error('Image generation error:', error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">智法指挥中心</h1>
        <p className="text-slate-500">输入原始案情，启动 LSE 深度融合引擎进行结构化处理。</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-brand-blue/10 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-brand-blue" />
                </div>
                <h2 className="font-bold text-slate-800">原始案情输入</h2>
              </div>
              
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => setPerspective('plaintiff')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    perspective === 'plaintiff' ? "bg-white text-brand-blue shadow-sm" : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  <User className="w-4 h-4" />
                  原告视角
                </button>
                <button
                  onClick={() => setPerspective('defendant')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    perspective === 'defendant' ? "bg-white text-brand-blue shadow-sm" : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  <Shield className="w-4 h-4" />
                  被告视角
                </button>
              </div>
            </div>

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="请输入案情描述、谈话记录或微信记录..."
              className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue outline-none transition-all resize-none text-slate-700 leading-relaxed"
            />

            <div className="flex gap-4">
              <button
                onClick={handleProcess}
                disabled={isProcessing || !inputText.trim()}
                className="flex-1 bg-brand-blue text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-brand-blue/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-brand-blue/20"
              >
                {isProcessing ? (
                  <React.Fragment key="processing">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    正在深度处理...
                  </React.Fragment>
                ) : (
                  <React.Fragment key="idle">
                    <Send className="w-5 h-5" />
                    启动 LSE 引擎
                  </React.Fragment>
                )}
              </button>
              
              <button
                onClick={handleGenerateImage}
                disabled={isGeneratingImage || !inputText.trim()}
                className="px-6 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 disabled:opacity-50 transition-all"
              >
                {isGeneratingImage ? (
                  <Loader2 key="gen-loader" className="w-5 h-5 animate-spin" />
                ) : (
                  <ImageIcon key="gen-icon" className="w-5 h-5" />
                )}
                生成案情图
              </button>
            </div>
          </div>

            <AnimatePresence>
              {caseImageUrl && (
                <motion.div
                  key="case-image"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass-card p-4 overflow-hidden"
                >
                  <img 
                    src={caseImageUrl} 
                    alt="Case Visualization" 
                    className="w-full h-auto rounded-xl shadow-inner"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Pipeline Section */}
          <div className="space-y-6">
            <div className="glass-card p-6 space-y-6">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-brand-blue" />
                <h2 className="font-bold text-slate-800">LSE 处理管线</h2>
              </div>

              <div className="space-y-4">
                {steps.map((step, index) => {
                  const isActive = index === currentStep;
                  const isCompleted = index < currentStep;
                  
                  return (
                    <div key={step.id} className="relative flex items-start gap-4 group cursor-pointer">
                      {index !== steps.length - 1 && (
                        <div className={cn(
                          "absolute left-5 top-10 w-0.5 h-8 transition-colors duration-500",
                          isCompleted ? "bg-brand-blue" : "bg-slate-100"
                        )} />
                      )}
                      
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-500 z-10",
                        isActive ? "bg-brand-blue text-white scale-110 shadow-lg shadow-brand-blue/30" : 
                        isCompleted ? "bg-brand-blue/10 text-brand-blue" : "bg-slate-50 text-slate-300"
                      )}>
                        <step.icon className="w-5 h-5" />
                      </div>

                      <div className="pt-1">
                        <h3 className={cn(
                          "text-sm font-bold transition-colors duration-300",
                          isActive ? "text-brand-blue" : isCompleted ? "text-slate-700" : "text-slate-400"
                        )}>
                          {step.name}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">{step.description}</p>
                      </div>

                      <AnimatePresence>
                        {isActive && (
                          <motion.div
                            key={`active-indicator-${step.id}`}
                            initial={{ opacity: 0, scaleY: 0 }}
                            animate={{ opacity: 1, scaleY: 1 }}
                            exit={{ opacity: 0, scaleY: 0 }}
                            className="absolute -left-2 top-0 bottom-0 w-1 bg-brand-blue rounded-full"
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

            {isProcessing && (
              <div className="pt-4">
                <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-brand-blue"
                    initial={{ width: "0%" }}
                    animate={{ width: `${(currentStep / steps.length) * 100}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-2 text-center uppercase tracking-widest">
                  Processing Engine v3.1.2-Flash
                </p>
              </div>
            )}
          </div>

          <div className="glass-card p-6 bg-brand-blue/5 border-brand-blue/20">
            <h4 className="text-xs font-bold text-brand-blue uppercase tracking-wider mb-2">引擎提示</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              LSE 引擎将自动识别案情中的关键时间节点与金额流转。建议输入尽可能详尽的谈话细节，以获得更高精度的颗粒度拆解。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
