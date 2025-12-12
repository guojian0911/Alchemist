export enum AnalysisStatus {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING', // Uploading & OCR
  GRADING = 'GRADING', // Phase 1: Identifying & Grading
  GENERATING_PLAN = 'GENERATING_PLAN', // Phase 2: Curriculum Matching & Plan Generation
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface PracticeQuestion {
  question: string;
  answer: string;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface WeakPoint {
  topic: string;
  severity: 'Low' | 'Medium' | 'High';
  description: string;
}

export interface ExamQuestion {
  questionNumber: string;
  type: string; // e.g., "选择题", "填空题"
  questionText: string;
  knowledgePoint: string;
  studentAnswer: string;
  isCorrect: boolean;
  correctAnswer: string; // Optional context for the user
}

export interface ExamAnalysis {
  studentName: string;
  totalScore: number;
  maxScore: number;
  grade: string;
  summary: string;
  examQuestions: ExamQuestion[]; // New field for detailed QA breakdown
  weakPoints: WeakPoint[];
  practicePlan: PracticeQuestion[];
}
