import React, { useState, useEffect, useRef } from 'react';
import { ExamAnalysis, WeakPoint, PracticeQuestion, ExamQuestion } from '../types';
import { User, AlertCircle, CheckCircle, BrainCircuit, ArrowRight, RefreshCw, FileText, Check, X, BookOpen, Printer, Play, ChevronRight, ChevronLeft, HelpCircle, Save, XCircle } from 'lucide-react';

interface ResultsDashboardProps {
  data: ExamAnalysis;
  onReset: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ data, onReset }) => {
  const percentage = Math.round((data.totalScore / data.maxScore) * 100);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  return (
    <>
      {/* --- SCREEN VIEW (Interactive Dashboard) --- */}
      {/* Hide dashboard when print preview is active to simulate a clean document view */}
      <div className={`animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-8 ${showPrintPreview ? 'hidden' : 'block'}`}>
        
        {/* Header Card */}
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
              <User className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">学生分析</p>
              <h2 className="text-2xl font-bold text-slate-900">{data.studentName}</h2>
            </div>
          </div>
          
          <div className="flex items-center gap-8 w-full md:w-auto bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">评级</p>
              <p className={`text-3xl font-black ${getGradeColor(data.grade)}`}>{data.grade}</p>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">得分</p>
              <p className="text-3xl font-bold text-slate-700">{data.totalScore}<span className="text-lg text-slate-400 font-normal">/{data.maxScore}</span></p>
            </div>
          </div>
        </div>

        {/* Exam Questions Breakdown (QA List) */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                  <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">试卷扫描记录</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {data.examQuestions && data.examQuestions.length > 0 ? (
                  data.examQuestions.map((q, idx) => (
                      <ExamQuestionRow key={idx} question={q} />
                  ))
              ) : (
                  <div className="p-8 text-center text-slate-400 italic">未提取到具体的题目信息</div>
              )}
          </div>
        </div>

        {/* Summary Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left: Diagnosis (Weaknesses) */}
          <div className="md:col-span-2 space-y-6">
             <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-6">
                <AlertCircle className="w-5 h-5 text-rose-500" />
                <h3 className="text-lg font-bold text-slate-800">诊断报告</h3>
              </div>
              
              <p className="text-slate-600 mb-6 leading-relaxed border-l-4 border-violet-500 pl-4 italic">
                "{data.summary}"
              </p>

              <div className="space-y-4">
                {data.weakPoints.map((wp, idx) => (
                  <WeakPointCard key={idx} point={wp} />
                ))}
              </div>
            </div>
          </div>

          {/* Right: Quick Actions / Stats */}
          <div className="space-y-6">
            <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-lg shadow-indigo-200 relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-indigo-100 font-medium mb-1">知识掌握度</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-bold">{percentage}%</span>
                </div>
                <div className="mt-4 w-full bg-indigo-900/30 h-2 rounded-full overflow-hidden">
                  <div className="bg-white h-full rounded-full transition-all duration-1000" style={{ width: `${percentage}%` }}></div>
                </div>
                <p className="mt-4 text-sm text-indigo-100 opacity-80">基于本次试卷评估</p>
              </div>
              <BrainCircuit className="absolute -bottom-4 -right-4 w-32 h-32 text-indigo-500 opacity-20" />
            </div>

            <button 
              onClick={onReset}
              className="w-full py-4 rounded-2xl border-2 border-slate-200 text-slate-600 font-semibold hover:border-slate-300 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              扫描下一张
            </button>
          </div>
        </div>

        {/* Action Plan (Practice Questions) */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-8 border-b border-slate-100 bg-emerald-50/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
               <div className="bg-emerald-100 p-2 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
               </div>
               <div>
                 <h3 className="text-xl font-bold text-slate-900">个性化提升方案</h3>
                 <p className="text-slate-500 text-sm">针对您的薄弱环节生成的强化练习题。</p>
               </div>
            </div>

            <div className="flex items-center gap-3">
               <button 
                onClick={() => setShowPrintPreview(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
               >
                 <Printer className="w-4 h-4" />
                 生成作业单
               </button>
               <button 
                onClick={() => setIsQuizOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all"
               >
                 <Play className="w-4 h-4 fill-current" />
                 开始线上刷题
               </button>
            </div>
          </div>
          
          <div className="divide-y divide-slate-100">
            {data.practicePlan.map((q, idx) => (
              <PracticeQuestionRow key={idx} question={q} index={idx} />
            ))}
          </div>
        </div>
      </div>

      {/* --- PRINT PREVIEW OVERLAY (Worksheet) --- */}
      {showPrintPreview && (
         <div className="fixed inset-0 bg-white z-50 overflow-y-auto animate-in fade-in duration-300">
            <div className="max-w-[210mm] mx-auto bg-white min-h-screen shadow-2xl my-8 print:shadow-none print:my-0">
                {/* Print Control Header (Hidden when printing) */}
                <div className="sticky top-0 left-0 right-0 bg-slate-800 text-white p-4 flex justify-between items-center print:hidden z-10 rounded-t-lg">
                    <span className="font-semibold">打印预览模式</span>
                    <div className="flex gap-4">
                        <button onClick={() => setShowPrintPreview(false)} className="px-4 py-1.5 hover:bg-slate-700 rounded transition-colors text-sm">
                            退出预览
                        </button>
                        <button onClick={() => window.print()} className="px-4 py-1.5 bg-white text-slate-900 font-bold rounded hover:bg-slate-100 transition-colors text-sm flex items-center gap-2">
                            <Printer className="w-4 h-4" /> 打印 (Ctrl+P)
                        </button>
                    </div>
                </div>
                <PrintableWorksheet data={data} />
            </div>
         </div>
      )}

      {/* --- QUIZ MODAL --- */}
      {isQuizOpen && (
        <QuizModal 
          questions={data.practicePlan} 
          onClose={() => setIsQuizOpen(false)} 
        />
      )}
    </>
  );
};

// --- Sub-components ---

const QuizModal: React.FC<{ questions: PracticeQuestion[], onClose: () => void }> = ({ questions, onClose }) => {
    // Phases: 'ANSWERING' (doing questions) -> 'REVIEW' (checking answers)
    const [phase, setPhase] = useState<'ANSWERING' | 'REVIEW'>('ANSWERING');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<{[key: number]: string}>({});
    const [selfGrading, setSelfGrading] = useState<{[key: number]: boolean}>({}); // Track if user thinks they got it right

    const currentQ = questions[currentIndex];

    const handleAnswerChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setUserAnswers(prev => ({
            ...prev,
            [currentIndex]: e.target.value
        }));
    };

    const toggleSelfGrade = (idx: number) => {
        setSelfGrading(prev => ({
            ...prev,
            [idx]: !prev[idx]
        }));
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            // Finished last question, go to review
            setPhase('REVIEW');
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    // Auto-focus textarea on navigation
    const textAreaRef = useRef<HTMLTextAreaElement>(null);
    useEffect(() => {
        if (phase === 'ANSWERING' && textAreaRef.current) {
            textAreaRef.current.focus();
        }
    }, [currentIndex, phase]);

    // Calculate Score in Review
    const correctCount = Object.values(selfGrading).filter(Boolean).length;
    const scorePercent = Math.round((correctCount / questions.length) * 100);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[90vh]">
                
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${phase === 'ANSWERING' ? 'bg-violet-100 text-violet-600' : 'bg-emerald-100 text-emerald-600'}`}>
                            {phase === 'ANSWERING' ? <BrainCircuit className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800">
                                {phase === 'ANSWERING' ? '沉浸练习模式' : '练习成绩单'}
                            </h3>
                            <p className="text-xs text-slate-500">
                                {phase === 'ANSWERING' 
                                    ? `第 ${currentIndex + 1} / ${questions.length} 题` 
                                    : '请核对答案并评估您的表现'
                                }
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Progress Bar (Only for Answering Phase) */}
                {phase === 'ANSWERING' && (
                    <div className="h-1 bg-slate-100 w-full">
                        <div className="h-full bg-violet-600 transition-all duration-300" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
                    </div>
                )}

                {/* --- CONTENT: ANSWERING PHASE --- */}
                {phase === 'ANSWERING' && (
                    <div className="flex-1 overflow-y-auto p-8 md:p-12 flex flex-col">
                        <div className="max-w-3xl mx-auto w-full">
                             <span className={`
                                inline-block mb-6 px-3 py-1 rounded-full text-xs font-bold tracking-wide border
                                ${currentQ.difficulty === 'Hard' ? 'bg-rose-50 text-rose-600 border-rose-100' : 
                                  currentQ.difficulty === 'Medium' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                                  'bg-emerald-50 text-emerald-600 border-emerald-100'}
                            `}>
                                {currentQ.difficulty === 'Hard' ? '困难' : currentQ.difficulty === 'Medium' ? '中等' : '简单'}
                            </span>

                            <h2 className="text-2xl font-bold text-slate-800 mb-8 leading-relaxed">
                                {currentQ.question}
                            </h2>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-400 uppercase">您的回答</label>
                                <textarea
                                    ref={textAreaRef}
                                    value={userAnswers[currentIndex] || ''}
                                    onChange={handleAnswerChange}
                                    placeholder="在此输入您的答案..."
                                    className="w-full h-48 p-4 rounded-xl border-2 border-slate-200 focus:border-violet-500 focus:ring-4 focus:ring-violet-50 transition-all resize-none text-lg text-slate-700 bg-slate-50 focus:bg-white outline-none"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* --- CONTENT: REVIEW PHASE --- */}
                {phase === 'REVIEW' && (
                     <div className="flex-1 overflow-y-auto bg-slate-50">
                        {/* Score Summary */}
                        <div className="bg-white p-8 border-b border-slate-100 text-center">
                            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">本次练习正确率</h2>
                            <div className="flex items-center justify-center gap-2 mb-2">
                                <span className="text-5xl font-black text-slate-800">{scorePercent}%</span>
                            </div>
                            <p className="text-slate-500 text-sm">
                                共 {questions.length} 题，自评答对 <span className="text-emerald-600 font-bold">{correctCount}</span> 题
                            </p>
                        </div>

                        <div className="max-w-3xl mx-auto p-6 space-y-8">
                            {questions.map((q, idx) => (
                                <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                                    {/* Question Header */}
                                    <div className="flex items-start justify-between gap-4 mb-4">
                                        <div className="flex gap-3">
                                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-xs mt-0.5">
                                                {idx + 1}
                                            </span>
                                            <h4 className="font-bold text-slate-800 text-lg">{q.question}</h4>
                                        </div>
                                        {/* Self Grading Toggle */}
                                        <button 
                                            onClick={() => toggleSelfGrade(idx)}
                                            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                                selfGrading[idx] 
                                                ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                                                : 'bg-slate-50 text-slate-400 border-slate-200 hover:border-slate-300'
                                            }`}
                                        >
                                            {selfGrading[idx] ? <Check className="w-3 h-3" /> : <div className="w-3 h-3 rounded-full border-2 border-slate-300"></div>}
                                            {selfGrading[idx] ? '我做对了' : '标记为正确'}
                                        </button>
                                    </div>

                                    {/* Comparison Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <span className="text-xs font-bold text-slate-400 uppercase">您的回答</span>
                                            <div className="p-3 bg-slate-50 rounded-lg text-slate-700 text-sm font-mono min-h-[60px] border border-slate-100">
                                                {userAnswers[idx] || <span className="text-slate-400 italic">未作答</span>}
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-xs font-bold text-emerald-600 uppercase">正确答案</span>
                                            <div className="p-3 bg-emerald-50/50 rounded-lg text-emerald-800 text-sm font-bold min-h-[60px] border border-emerald-100/50">
                                                {q.answer}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Explanation */}
                                    <div className="mt-4 pt-4 border-t border-slate-100">
                                        <div className="flex items-center gap-2 mb-1">
                                            <BookOpen className="w-3 h-3 text-violet-500" />
                                            <span className="text-xs font-bold text-violet-600">解析</span>
                                        </div>
                                        <p className="text-sm text-slate-600 leading-relaxed">
                                            {q.explanation}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                     </div>
                )}

                {/* Footer Controls */}
                <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-between z-10">
                    {phase === 'ANSWERING' ? (
                        <>
                            <button 
                                onClick={handlePrev}
                                disabled={currentIndex === 0}
                                className="px-4 py-2 rounded-xl font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-200 disabled:opacity-30 disabled:hover:bg-transparent transition-colors flex items-center gap-2"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                上一题
                            </button>
                            <button 
                                onClick={handleNext}
                                className={`
                                    px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5
                                    ${currentIndex === questions.length - 1 
                                        ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white' 
                                        : 'bg-white border border-slate-200 text-slate-700 hover:border-violet-300'}
                                `}
                            >
                                {currentIndex === questions.length - 1 ? '提交试卷' : '下一题'}
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </>
                    ) : (
                        <div className="w-full flex justify-end">
                             <button 
                                onClick={onClose}
                                className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-lg"
                            >
                                完成复盘
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const PrintableWorksheet: React.FC<{ data: ExamAnalysis }> = ({ data }) => {
    const today = new Date().toLocaleDateString('zh-CN');

    return (
        <div className="font-serif text-black p-12 max-w-[210mm] mx-auto bg-white">
            
            {/* Page 1: Questions */}
            <div className="mb-8 border-b-2 border-black pb-4 flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold mb-2">ExamAlchemist 个性化提升练习单</h1>
                    <p className="text-sm text-gray-600">学生：{data.studentName} | 日期：{today}</p>
                </div>
                <div className="text-right">
                    <p className="text-4xl font-bold">{data.grade}</p>
                    <p className="text-xs text-gray-500 uppercase">当前评级</p>
                </div>
            </div>

            <div className="mb-8">
                <h2 className="font-bold border-b border-gray-300 mb-4 pb-1">诊断寄语</h2>
                <p className="italic text-sm text-gray-700">{data.summary}</p>
            </div>

            <div className="space-y-8">
                <h2 className="font-bold border-b border-gray-300 pb-1">强化练习题</h2>
                {data.practicePlan.map((q, idx) => (
                    <div key={idx} className="break-inside-avoid">
                        <div className="flex gap-2 font-semibold text-lg mb-2">
                            <span>{idx + 1}.</span>
                            <span>{q.question}</span>
                            <span className="text-xs font-normal border border-gray-400 px-1 rounded ml-2 self-center h-fit">
                                {q.difficulty === 'Hard' ? '困难' : q.difficulty === 'Medium' ? '中等' : '简单'}
                            </span>
                        </div>
                        {/* Writing Space */}
                        <div className="h-32 border-b border-gray-200 border-dashed w-full mt-2 relative">
                             <div className="absolute top-1/3 w-full border-b border-gray-100"></div>
                             <div className="absolute top-2/3 w-full border-b border-gray-100"></div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="text-center mt-12 text-xs text-gray-400">
                Generated by ExamAlchemist AI Tutor
            </div>

            {/* Page Break */}
            <div className="break-before-page h-24 print:h-0"></div>

            {/* Page 2: Answer Key */}
            <div className="mb-8 border-b-2 border-black pb-4 mt-8 print:mt-0">
                <h1 className="text-xl font-bold">参考答案与解析</h1>
                <p className="text-sm text-gray-600">请在完成练习后核对。</p>
            </div>

            <div className="space-y-6">
                {data.practicePlan.map((q, idx) => (
                    <div key={idx} className="break-inside-avoid border-b border-gray-100 pb-4">
                         <div className="font-semibold mb-1">题目 {idx + 1}</div>
                         <div className="grid grid-cols-12 gap-4">
                             <div className="col-span-12">
                                 <span className="font-bold text-sm">答案：</span>
                                 <span className="font-mono">{q.answer}</span>
                             </div>
                             <div className="col-span-12 text-sm text-gray-700">
                                 <span className="font-bold">解析：</span>
                                 {q.explanation}
                             </div>
                         </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ExamQuestionRow: React.FC<{ question: ExamQuestion }> = ({ question }) => {
    return (
        <div className="p-4 hover:bg-slate-50 transition-colors flex gap-4 items-start">
            {/* Status Icon */}
            <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                question.isCorrect ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
            }`}>
                {question.isCorrect ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
            </div>

            <div className="flex-1 space-y-2">
                {/* Meta Tags */}
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-slate-400 font-semibold text-sm mr-1">#{question.questionNumber}</span>
                    <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                        {question.type}
                    </span>
                    <span className="text-xs font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100 flex items-center gap-1">
                        <BookOpen className="w-3 h-3" />
                        {question.knowledgePoint}
                    </span>
                </div>
                
                {/* Question Text */}
                <p className="text-slate-800 font-medium text-sm leading-relaxed">
                    {question.questionText}
                </p>

                {/* Answer Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 bg-slate-50 p-3 rounded-lg text-sm">
                    <div>
                        <span className="text-xs text-slate-400 uppercase font-semibold block mb-1">学生答案</span>
                        <p className={`font-mono ${question.isCorrect ? 'text-emerald-700' : 'text-rose-600 line-through decoration-rose-300'}`}>
                            {question.studentAnswer || '(未作答)'}
                        </p>
                    </div>
                    {!question.isCorrect && (
                         <div>
                            <span className="text-xs text-slate-400 uppercase font-semibold block mb-1">正确参考</span>
                            <p className="font-mono text-slate-700">
                                {question.correctAnswer}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

const WeakPointCard: React.FC<{ point: WeakPoint }> = ({ point }) => {
  const isHigh = point.severity === 'High';
  const severityMap = { Low: '低优先级', Medium: '中优先级', High: '高优先级' };

  return (
    <div className={`
      p-4 rounded-2xl border 
      ${isHigh ? 'bg-rose-50 border-rose-100' : 'bg-slate-50 border-slate-100'}
    `}>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-sm font-bold px-2 py-1 rounded-md ${isHigh ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
          {point.topic}
        </span>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          {severityMap[point.severity]}
        </span>
      </div>
      <p className="text-slate-600 text-sm">{point.description}</p>
    </div>
  );
};

const PracticeQuestionRow: React.FC<{ question: PracticeQuestion; index: number }> = ({ question, index }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const difficultyMap = { Easy: '简单', Medium: '中等', Hard: '困难' };

  return (
    <div className="p-6 md:p-8 hover:bg-slate-50 transition-colors">
      <div className="flex items-start gap-4">
        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
          {index + 1}
        </span>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
              question.difficulty === 'Hard' ? 'bg-rose-50 text-rose-600 border-rose-100' : 
              question.difficulty === 'Medium' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
              'bg-emerald-50 text-emerald-600 border-emerald-100'
            }`}>
              {difficultyMap[question.difficulty]}
            </span>
          </div>
          <h4 className="text-lg font-medium text-slate-800 mb-4">{question.question}</h4>
          
          {isOpen ? (
            <div className="mt-4 bg-slate-100 rounded-xl p-6 animate-in fade-in slide-in-from-top-2">
              <p className="font-bold text-slate-700 mb-1">答案：</p>
              <p className="text-slate-800 font-mono text-lg mb-4">{question.answer}</p>
              <p className="font-bold text-slate-700 mb-1">解析：</p>
              <p className="text-slate-600 text-sm">{question.explanation}</p>
              <button 
                onClick={() => setIsOpen(false)}
                className="mt-4 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                收起
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsOpen(true)}
              className="group flex items-center gap-2 text-violet-600 font-semibold text-sm hover:text-violet-700 transition-colors"
            >
              查看答案与解析
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const getGradeColor = (grade: string) => {
  if (grade.startsWith('A')) return 'text-emerald-500';
  if (grade.startsWith('B')) return 'text-blue-500';
  if (grade.startsWith('C')) return 'text-amber-500';
  return 'text-rose-500';
};
