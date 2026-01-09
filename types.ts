export enum AppState {
  INTRO = 'INTRO',
  ASSESSMENT_PROMPT = 'ASSESSMENT_PROMPT',
  ASSESSMENT_WRITING = 'ASSESSMENT_WRITING',
  ASSESSMENT_ANALYZING = 'ASSESSMENT_ANALYZING',
  RESULTS = 'RESULTS',
  CURRICULUM = 'CURRICULUM',
  PRACTICE_MODE = 'PRACTICE_MODE',
  FEEDBACK_VIEW = 'FEEDBACK_VIEW'
}

export interface ScoreBreakdown {
  taskResponse: number;
  coherenceCohesion: number;
  lexicalResource: number;
  grammaticalRange: number;
}

export interface AssessmentResult {
  bandScore: number;
  cefrLevel: string; // e.g., "B2", "C1"
  breakdown: ScoreBreakdown;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  essayReview: string; // The HTML/Markdown annotated review
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  focusArea: 'Task Response' | 'Cohesion' | 'Vocabulary' | 'Grammar';
  completed: boolean;
  prompt?: string;
}

export interface Curriculum {
  currentLevel: string;
  targetLevel: string;
  modules: Lesson[];
}

export interface PracticeSession {
  lessonId: string;
  prompt: string;
  userResponse: string;
  feedback?: AssessmentResult;
}