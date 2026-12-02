export type QuestionType = 'single' | 'multiple' | 'matching';

export type ModuleId =
  | 'mecanica-seguridad'
  | 'velocidad-distancias'
  | 'conductor-factores'
  | 'convivencia-usuarios'
  | 'maniobras-adelantamiento'
  | 'cruces-estacionamiento'
  | 'clima-noche-carga'
  | 'senales-emergencias-ley';

export interface QuestionOption {
  id: string; // 'a', 'b', 'c', 'd', 'e', 'f'
  text: string;
}

export interface MatchingItem {
  id: string; // 'a', 'b', 'c', 'd'
  label: string;
  correctMatch: string; // '1'..'6'
}

export interface Question {
  id: number; // 1..280
  moduleId: ModuleId;
  prompt: string;
  instruction: string; // e.g. "Marque una respuesta", "Marque dos respuestas", etc.
  type: QuestionType;
  requiredCount?: number; // 2 or 3 when exact count is requested, undefined for variable
  options: QuestionOption[];
  correctAnswers: string[]; // ['a'] or ['a', 'c']
  matchingItems?: MatchingItem[]; // for Q242
  matchingChoices?: string[]; // ['1','2','3','4','5','6']
  image?: string; // '/assets/questions/q7.jpg'
  explanation?: string;
}

export interface ThematicModule {
  id: ModuleId;
  code: string; // '01'..'08'
  title: string;
  shortTitle: string;
  description: string;
  topics: string[];
  accentColor: string; // semantic hex or tailwind token name
}

export interface QuestionRecord {
  questionId: number;
  attempts: number;
  correctCount: number;
  incorrectCount: number;
  lastCorrect: boolean;
  lastSelected: string[]; // or ['a:3', 'b:5', ...] for matching
  lastAnsweredAt: number;
  needsReview: boolean; // true whenever last answer was wrong (or until resolved in review)
  consecutiveCorrect: number;
}

export interface MockExamAttempt {
  id: string;
  completedAt: number;
  durationSeconds: number;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  passed: boolean;
  questionResults: Array<{
    questionId: number;
    selected: string[];
    isCorrect: boolean;
  }>;
}

export interface ModuleSessionState {
  currentIndex: number;
  filter: 'all' | 'pending' | 'errors';
  updatedAt: number;
}

export interface StudyProgressState {
  records: Record<number, QuestionRecord>;
  moduleSessions: Partial<Record<ModuleId, ModuleSessionState>>;
  mockHistory: MockExamAttempt[];
  instantSingleCheck: boolean;
}
