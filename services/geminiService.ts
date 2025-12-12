import { GoogleGenAI, Type } from "@google/genai";
import { ExamAnalysis, ExamQuestion } from "../types";
import { DIVISION_CURRICULUM } from "../data/curriculum";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- SCHEMA DEFINITIONS ---

// Phase 1: Pure Grading
const GRADING_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    studentName: { type: Type.STRING, description: "试卷上的学生姓名" },
    examQuestions: {
      type: Type.ARRAY,
      description: "提取并判卷每一道题",
      items: {
        type: Type.OBJECT,
        properties: {
          questionNumber: { type: Type.STRING },
          type: { type: Type.STRING },
          questionText: { type: Type.STRING },
          knowledgePoint: { type: Type.STRING, description: "题目考察的原始知识点关键字" },
          studentAnswer: { type: Type.STRING, description: "识别出的学生手写答案" },
          isCorrect: { type: Type.BOOLEAN, description: "仔细比对学生答案与正确答案" },
          correctAnswer: { type: Type.STRING, description: "该题目的正确答案" }
        },
        required: ["questionNumber", "questionText", "studentAnswer", "isCorrect", "correctAnswer", "knowledgePoint"]
      }
    },
    totalScore: { type: Type.NUMBER },
    maxScore: { type: Type.NUMBER }
  },
  required: ["studentName", "examQuestions", "totalScore", "maxScore"]
};

// Phase 2: Analysis & Planning
const PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    grade: { type: Type.STRING, enum: ["A", "B", "C", "D", "F"] },
    summary: { type: Type.STRING, description: "结合错题和教参的综合评价" },
    weakPoints: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          description: { type: Type.STRING, description: "结合教参中的'教学目标'或'重点'来解释为什么薄弱" }
        }
      }
    },
    practicePlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING, description: "根据教参'练习建议'生成的针对性题目" },
          answer: { type: Type.STRING },
          explanation: { type: Type.STRING, description: "结合教参逻辑的解析" },
          difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] }
        }
      }
    }
  },
  required: ["grade", "summary", "weakPoints", "practicePlan"]
};

// --- MAIN ORCHESTRATOR ---

export const analyzeExamPaper = async (
  base64Image: string, 
  onStatusUpdate?: (status: string) => void
): Promise<ExamAnalysis> => {
  try {
    // Stage 1: Grading (The "Teacher's Assistant")
    if (onStatusUpdate) onStatusUpdate("GRADING");
    const gradingResult = await performGrading(base64Image);

    // Filter for Incorrect Questions to drive the next stage
    const incorrectQuestions = gradingResult.examQuestions.filter(q => !q.isCorrect);
    
    // Stage 2: Alchemy (The "Expert Tutor")
    if (onStatusUpdate) onStatusUpdate("GENERATING_PLAN");
    const planResult = await generateRemedialPlan(
      gradingResult.studentName,
      gradingResult.totalScore, 
      gradingResult.maxScore,
      incorrectQuestions
    );

    // Merge Results
    return {
      studentName: gradingResult.studentName || "未知学生",
      totalScore: gradingResult.totalScore,
      maxScore: gradingResult.maxScore,
      examQuestions: gradingResult.examQuestions,
      ...planResult
    };

  } catch (error) {
    console.error("Pipeline Error:", error);
    throw error;
  }
};

// --- SUB-SERVICES ---

async function performGrading(base64Image: string): Promise<{
  studentName: string,
  examQuestions: ExamQuestion[],
  totalScore: number,
  maxScore: number
}> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        {
          text: `作为一名极其严谨的阅卷老师，请处理这张试卷图片：
          1. 识别学生姓名。
          2. 提取每道题的内容。
          3. **独立计算/推导每道题的正确答案**。
          4. 识别学生的手写答案。
          5. **严格比对**学生答案与正确答案，判断对错 (isCorrect)。不要因为字迹潦草就判对，必须答案逻辑匹配。
          6. 估算总分和满分。
          
          注意：不需要分析薄弱点，只需要客观的阅卷数据。`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: GRADING_SCHEMA
    }
  });

  const text = response.text;
  if (!text) throw new Error("Grading failed");
  return JSON.parse(text);
}

async function generateRemedialPlan(
  studentName: string,
  totalScore: number,
  maxScore: number,
  incorrectQuestions: ExamQuestion[]
): Promise<{
  grade: string,
  summary: string,
  weakPoints: any[],
  practicePlan: any[]
}> {
  // If no mistakes, short-circuit
  if (incorrectQuestions.length === 0) {
    return {
      grade: "A+",
      summary: "太棒了！学生在本次测试中表现完美，完全掌握了相关知识点。",
      weakPoints: [],
      practicePlan: [] // User requested: only wrong questions generate practice
    };
  }

  // Inject the specific curriculum data
  const curriculumContext = JSON.stringify(DIVISION_CURRICULUM);

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        {
          text: `你是一位依据特定教参进行教学的专家导师。
          
          **当前学生情况：**
          - 姓名：${studentName}
          - 得分：${totalScore} / ${maxScore}
          - **错题列表（重点分析）：** ${JSON.stringify(incorrectQuestions)}

          **参考教参数据（CURRICULUM）：**
          ${curriculumContext}

          **任务：**
          1. 分析错题是否落入教参(${DIVISION_CURRICULUM.标题})的范围内。
             - 如果错题涉及"余数处理"、"进一法"、"去尾法"，请**必须**引用教参中的[教学须知]或[教学重难点]来进行诊断。
             - 如果错题与此教参无关，请使用通用数学知识分析。
          2. 生成 [weakPoints]：
             - 描述必须结合教参语言（如"未能正确运用进一法"）。
          3. 生成 [practicePlan] (个性化提升方案)：
             - **仅针对错题对应的知识点出题**。学生做对的知识点不需要出题。
             - 题目设计应参考教参的[练习建议]（例如：放入实际情境审核）。
             - 生成 8-10 道高质量题目。

          请以 JSON 格式输出，包含 grade, summary, weakPoints, practicePlan。`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: PLAN_SCHEMA
    }
  });

  const text = response.text;
  if (!text) throw new Error("Analysis failed");
  return JSON.parse(text);
}
