import React, { useCallback, useState } from 'react';
import { Upload, FileText, Loader2 } from 'lucide-react';

interface UploadZoneProps {
  onFileSelected: (base64: string) => void;
  isProcessing: boolean;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelected, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    processFile(file);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data URL prefix for API
      const base64Data = base64String.split(',')[1];
      onFileSelected(base64Data);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div 
      className={`
        relative overflow-hidden rounded-3xl border-2 border-dashed transition-all duration-300
        flex flex-col items-center justify-center p-12 text-center group cursor-pointer
        ${isDragging 
          ? 'border-violet-500 bg-violet-50/50 scale-[1.02]' 
          : 'border-slate-200 hover:border-violet-300 hover:bg-slate-50'
        }
        ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => document.getElementById('fileInput')?.click()}
    >
      <input 
        type="file" 
        id="fileInput" 
        className="hidden" 
        accept="image/*"
        onChange={handleInputChange}
      />
      
      <div className="bg-white p-4 rounded-full shadow-lg shadow-violet-100 mb-6 group-hover:scale-110 transition-transform duration-300">
        {isProcessing ? (
          <Loader2 className="w-8 h-8 text-violet-600 animate-spin" />
        ) : (
          <Upload className="w-8 h-8 text-violet-600" />
        )}
      </div>

      <h3 className="text-xl font-semibold text-slate-800 mb-2">
        {isProcessing ? '正在分析试卷...' : '点击或拖拽上传试卷'}
      </h3>
      <p className="text-slate-500 max-w-sm">
        {isProcessing 
          ? 'AI 正在提取答案并诊断薄弱点...' 
          : '请上传清晰的试卷照片，支持手写体识别。'}
      </p>

      {/* Decorative background blurs */}
      <div className="absolute -top-10 -left-10 w-40 h-40 bg-violet-200 rounded-full blur-3xl opacity-20 pointer-events-none group-hover:opacity-30 transition-opacity" />
      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-emerald-200 rounded-full blur-3xl opacity-20 pointer-events-none group-hover:opacity-30 transition-opacity" />
    </div>
  );
};
