import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALL_QUESTIONS, getQuestionsByModule } from '../data';
import { THEMATIC_MODULES } from '../data/modules';
import type {
  MockExamAttempt,
  ModuleId,
  ModuleSessionState,
  QuestionRecord,
  StudyProgressState,
} from '../types/quiz';

const STORAGE_KEY = 'vialb_clase_b_progress_v1';

const DEFAULT_STATE: StudyProgressState = {
  records: {},
  moduleSessions: {},
  mockHistory: [],
  instantSingleCheck: true,
};

function loadInitialState(): StudyProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudyProgressState>;
    return {
      records: parsed.records ?? {},
      moduleSessions: parsed.moduleSessions ?? {},
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
      instantSingleCheck:
        typeof parsed.instantSingleCheck === 'boolean' ? parsed.instantSingleCheck : true,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface ModuleProgressStats {
  moduleId: ModuleId;
  total: number;
  answered: number;
  mastered: number; // lastCorrect === true
  activeErrors: number; // needsReview === true
  totalAttempts: number;
  totalCorrectHits: number;
  completionPct: number;
  accuracyPct: number;
}

export function useStudyProgress() {
  const [state, setState] = useState<StudyProgressState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const recordAnswer = useCallback(
    (questionId: number, selected: string[], isCorrect: boolean) => {
      setState((prev) => {
        const existing = prev.records[questionId];
        const nextRecord: QuestionRecord = {
          questionId,
          attempts: (existing?.attempts ?? 0) + 1,
          correctCount: (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0),
          incorrectCount: (existing?.incorrectCount ?? 0) + (isCorrect ? 0 : 1),
          lastCorrect: isCorrect,
          lastSelected: selected,
          lastAnsweredAt: Date.now(),
          needsReview: !isCorrect,
          consecutiveCorrect: isCorrect ? (existing?.consecutiveCorrect ?? 0) + 1 : 0,
        };
        return {
          ...prev,
          records: {
            ...prev.records,
            [questionId]: nextRecord,
          },
        };
      });
    },
    []
  );

  const updateModuleSession = useCallback(
    (moduleId: ModuleId, patch: Partial<ModuleSessionState>) => {
      setState((prev) => {
        const current = prev.moduleSessions[moduleId] ?? {
          currentIndex: 0,
          filter: 'all' as const,
          updatedAt: Date.now(),
        };
        return {
          ...prev,
          moduleSessions: {
            ...prev.moduleSessions,
            [moduleId]: {
              ...current,
              ...patch,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    []
  );

  const saveMockAttempt = useCallback((attempt: MockExamAttempt) => {
    setState((prev) => ({
      ...prev,
      mockHistory: [attempt, ...prev.mockHistory].slice(0, 30),
    }));
  }, []);

  const toggleInstantSingleCheck = useCallback((value: boolean) => {
    setState((prev) => ({ ...prev, instantSingleCheck: value }));
  }, []);

  const clearErrorFlag = useCallback((questionId: number) => {
    setState((prev) => {
      const rec = prev.records[questionId];
      if (!rec) return prev;
      return {
        ...prev,
        records: {
          ...prev.records,
          [questionId]: { ...rec, needsReview: false },
        },
      };
    });
  }, []);

  const resetModuleProgress = useCallback((moduleId: ModuleId) => {
    const moduleQuestionIds = new Set(getQuestionsByModule(moduleId).map((q) => q.id));
    setState((prev) => {
      const nextRecords: Record<number, QuestionRecord> = {};
      for (const [key, rec] of Object.entries(prev.records)) {
        const qid = Number(key);
        if (!moduleQuestionIds.has(qid)) {
          nextRecords[qid] = rec;
        }
      }
      const nextSessions = { ...prev.moduleSessions };
      delete nextSessions[moduleId];
      return {
        ...prev,
        records: nextRecords,
        moduleSessions: nextSessions,
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  const moduleStatsMap = useMemo(() => {
    const map = {} as Record<ModuleId, ModuleProgressStats>;
    for (const mod of THEMATIC_MODULES) {
      const questions = getQuestionsByModule(mod.id);
      let answered = 0;
      let mastered = 0;
      let activeErrors = 0;
      let totalAttempts = 0;
      let totalCorrectHits = 0;

      for (const q of questions) {
        const rec = state.records[q.id];
        if (rec) {
          answered += 1;
          if (rec.lastCorrect) mastered += 1;
          if (rec.needsReview) activeErrors += 1;
          totalAttempts += rec.attempts;
          totalCorrectHits += rec.correctCount;
        }
      }

      const total = questions.length;
      map[mod.id] = {
        moduleId: mod.id,
        total,
        answered,
        mastered,
        activeErrors,
        totalAttempts,
        totalCorrectHits,
        completionPct: total > 0 ? Math.round((mastered / total) * 100) : 0,
        accuracyPct: totalAttempts > 0 ? Math.round((totalCorrectHits / totalAttempts) * 100) : 0,
      };
    }
    return map;
  }, [state.records]);

  const globalStats = useMemo(() => {
    const total = ALL_QUESTIONS.length;
    let answered = 0;
    let mastered = 0;
    let activeErrors = 0;
    let totalAttempts = 0;
    let totalCorrectHits = 0;

    for (const q of ALL_QUESTIONS) {
      const rec = state.records[q.id];
      if (rec) {
        answered += 1;
        if (rec.lastCorrect) mastered += 1;
        if (rec.needsReview) activeErrors += 1;
        totalAttempts += rec.attempts;
        totalCorrectHits += rec.correctCount;
      }
    }

    const errorQuestions = ALL_QUESTIONS.filter((q) => state.records[q.id]?.needsReview);
    const mostMissedQuestions = ALL_QUESTIONS.filter(
      (q) => (state.records[q.id]?.incorrectCount ?? 0) > 0
    ).sort(
      (a, b) =>
        (state.records[b.id]?.incorrectCount ?? 0) - (state.records[a.id]?.incorrectCount ?? 0)
    );

    return {
      total,
      answered,
      mastered,
      activeErrors,
      completionPct: Math.round((mastered / total) * 100),
      accuracyPct: totalAttempts > 0 ? Math.round((totalCorrectHits / totalAttempts) * 100) : 0,
      errorQuestions,
      mostMissedQuestions,
      mockPassedCount: state.mockHistory.filter((m) => m.passed).length,
    };
  }, [state.records, state.mockHistory]);

  return {
    state,
    moduleStatsMap,
    globalStats,
    recordAnswer,
    updateModuleSession,
    saveMockAttempt,
    toggleInstantSingleCheck,
    clearErrorFlag,
    resetModuleProgress,
    resetAllProgress,
  };
}
