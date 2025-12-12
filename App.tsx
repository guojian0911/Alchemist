import React, { useState } from 'react';
import { UploadZone } from './components/UploadZone';
import { ResultsDashboard } from './components/ResultsDashboard';
import { analyzeExamPaper } from './services/geminiService';
import { AnalysisStatus, ExamAnalysis } from './types';
import { Sparkles, Activity, Search, BookOpen } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [analysis, setAnalysis] = useState<ExamAnalysis | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileAnalysis = async (base64: string) => {
    // Initial state
    setStatus(AnalysisStatus.SCANNING);
    setErrorMsg(null);

    try {
      // Pass a callback to update status as the pipeline progresses
      const result = await analyzeExamPaper(base64, (currentStep) => {
        if (currentStep === 'GRADING') setStatus(AnalysisStatus.GRADING);
        if (currentStep === 'GENERATING_PLAN') setStatus(AnalysisStatus.GENERATING_PLAN);
      });
      
      setAnalysis(result);
      setStatus(AnalysisStatus.COMPLETE);
    } catch (err) {
      console.error(err);
      setStatus(AnalysisStatus.ERROR);
      setErrorMsg("无法清晰读取试卷内容，请尝试上传更清晰的图片。");
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setStatus(AnalysisStatus.IDLE);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-900 selection:bg-violet-100 selection:text-violet-900 pb-20">
      
      {/* Header / Brand */}
      <header className="pt-8 pb-4 px-6 max-w-5xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-violet-600 text-white p-2 rounded-xl">
             <Sparkles className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">ExamAlchemist</span>
        </div>
        {status === AnalysisStatus.IDLE && (
            <div className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-500 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-100">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                AI 系统在线
            </div>
        )}
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-10">
        
        {/* State: IDLE or PROCESSING phases or ERROR */}
        {(status !== AnalysisStatus.COMPLETE) && (
          <div className="max-w-2xl mx-auto">
            {status === AnalysisStatus.IDLE && (
               <div className="text-center mb-10 space-y-4">
                <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                    将考试分数转化为 <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">成长的动力</span>
                </h1>
                <p className="text-lg text-slate-500 max-w-lg mx-auto leading-relaxed">
                    上传试卷照片，AI 智能诊断知识盲区，即刻生成个性化提升方案。
                </p>
               </div>
            )}
            {/* Show Upload Zone unless Error occurred (can retry) or if Idle */}
            {(status === AnalysisStatus.IDLE || status === AnalysisStatus.ERROR) && (
                 <UploadZone 
                    onFileSelected={handleFileAnalysis} 
                    isProcessing={false} 
                />
            )}
            
            {/* Hide Upload Zone visually during processing but keep layout stable? 
                Actually let's replace it with the Status Card for better focus. */}
            {(status === AnalysisStatus.SCANNING || status === AnalysisStatus.GRADING || status === AnalysisStatus.GENERATING_PLAN) && (
               <div className="mt-8 bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 max-w-md mx-auto animate-in fade-in zoom-in-95 duration-500">
                  <div className="flex flex-col items-center text-center gap-6">
                    
                    {/* Icon Logic */}
                    <div className="w-20 h-20 rounded-full bg-violet-50 flex items-center justify-center relative">
                        {status === AnalysisStatus.SCANNING && <Activity className="w-10 h-10 text-violet-600 animate-pulse" />}
                        {status === AnalysisStatus.GRADING && <Search className="w-10 h-10 text-violet-600 animate-bounce" />}
                        {status === AnalysisStatus.GENERATING_PLAN && <BookOpen className="w-10 h-10 text-violet-600 animate-pulse" />}
                        
                        <div className="absolute inset-0 border-4 border-violet-100 rounded-full animate-[spin_3s_linear_infinite] border-t-violet-500"></div>
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">
                            {status === AnalysisStatus.SCANNING && '正在扫描试卷...'}
                            {status === AnalysisStatus.GRADING && 'AI 阅卷进行中...'}
                            {status === AnalysisStatus.GENERATING_PLAN && '匹配教参知识点...'}
                        </h3>
                        <p className="text-slate-500 text-sm max-w-xs mx-auto">
                            {status === AnalysisStatus.SCANNING && '提取手写字迹与题目结构'}
                            {status === AnalysisStatus.GRADING && '严格比对答案，确保判卷准确性'}
                            {status === AnalysisStatus.GENERATING_PLAN && '基于错题与《除法的应用》教学目标，定制专属提升方案'}
                        </p>
                    </div>

                    {/* Progress Steps */}
                    <div className="flex items-center gap-2 w-full justify-center opacity-60">
                        <div className="h-1.5 rounded-full w-8 transition-colors bg-violet-600" />
                        <div className={`h-1.5 rounded-full w-8 transition-colors ${status === AnalysisStatus.GRADING || status === AnalysisStatus.GENERATING_PLAN ? 'bg-violet-600' : 'bg-slate-200'}`} />
                        <div className={`h-1.5 rounded-full w-8 transition-colors ${status === AnalysisStatus.GENERATING_PLAN ? 'bg-violet-600' : 'bg-slate-200'}`} />
                    </div>
                  </div>
               </div>
            )}

            {/* Error State */}
            {status === AnalysisStatus.ERROR && (
                <div className="mt-8 p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-center animate-in shake">
                    <p className="font-semibold">诊断失败</p>
                    <p className="text-sm">{errorMsg}</p>
                    <button onClick={() => setStatus(AnalysisStatus.IDLE)} className="mt-2 text-sm underline hover:text-rose-800">重试</button>
                </div>
            )}
          </div>
        )}

        {/* State: COMPLETE */}
        {status === AnalysisStatus.COMPLETE && analysis && (
          <ResultsDashboard data={analysis} onReset={handleReset} />
        )}

      </main>
    </div>
  );
};

export default App;