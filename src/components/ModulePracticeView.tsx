import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import { getQuestionsByModule } from '../data';
import { MODULE_MAP } from '../data/modules';
import type { ModuleProgressStats } from '../hooks/useStudyProgress';
import type {
  ModuleId,
  ModuleSessionState,
  QuestionRecord,
} from '../types/quiz';
import { QuestionCard } from './QuestionCard';

interface ModulePracticeViewProps {
  moduleId: ModuleId;
  records: Record<number, QuestionRecord>;
  stats: ModuleProgressStats;
  session?: ModuleSessionState;
  onAnswerEvaluated: (questionId: number, selected: string[], isCorrect: boolean) => void;
  onUpdateSession: (moduleId: ModuleId, patch: Partial<ModuleSessionState>) => void;
  onResetModule: (moduleId: ModuleId) => void;
  onBackToModules: () => void;
}

export const ModulePracticeView: React.FC<ModulePracticeViewProps> = ({
  moduleId,
  records,
  stats,
  session,
  onAnswerEvaluated,
  onUpdateSession,
  onResetModule,
  onBackToModules,
}) => {
  const mod = MODULE_MAP[moduleId];
  const allModuleQuestions = useMemo(() => getQuestionsByModule(moduleId), [moduleId]);

  const activeFilter = session?.filter === 'errors' ? 'errors' : 'all';
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredQuestions = useMemo(() => {
    if (activeFilter === 'errors') {
      return allModuleQuestions.filter((q) => records[q.id]?.needsReview);
    }
    return allModuleQuestions;
  }, [allModuleQuestions, activeFilter, records]);

  const safeIndex = Math.min(
    Math.max(0, session?.currentIndex ?? 0),
    Math.max(0, filteredQuestions.length - 1)
  );
  const currentQuestion = filteredQuestions[safeIndex];

  const setFilter = (nextFilter: 'all' | 'errors') => {
    onUpdateSession(moduleId, { filter: nextFilter, currentIndex: 0 });
  };

  const goToIndex = (idx: number) => {
    onUpdateSession(moduleId, { currentIndex: idx });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToModules}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Módulos
        </button>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                activeFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todas ({allModuleQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('errors')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                activeFilter === 'errors'
                  ? 'bg-white text-red-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Errores ({stats.activeErrors})
            </button>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
              title="Reiniciar módulo"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 text-xs bg-red-50 border border-red-200 rounded-lg px-2.5 py-1">
              <button
                type="button"
                onClick={() => {
                  onResetModule(moduleId);
                  setConfirmReset(false);
                }}
                className="font-semibold text-red-600"
              >
                Reiniciar
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-slate-500"
              >
                Cancelar
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Module Title + Single Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
          <span className="font-semibold text-slate-900">
            Módulo {mod.code} · {mod.title}
          </span>
          <span className="font-mono">
            {stats.mastered}/{stats.total} dominadas ({stats.completionPct}%)
          </span>
        </div>
        <div className="mt-2.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-sky-600 rounded-full transition-all duration-300"
            style={{ width: `${stats.completionPct}%` }}
          />
        </div>
      </div>

      {/* Focused Question Card */}
      {currentQuestion ? (
        <QuestionCard
          question={currentQuestion}
          indexInSet={safeIndex}
          totalInSet={filteredQuestions.length}
          record={records[currentQuestion.id]}
          instantSingleCheck={true}
          onAnswerEvaluated={onAnswerEvaluated}
          onPrev={() => goToIndex(Math.max(0, safeIndex - 1))}
          onNext={() =>
            goToIndex(Math.min(filteredQuestions.length - 1, safeIndex + 1))
          }
          hasPrev={safeIndex > 0}
          hasNext={safeIndex < filteredQuestions.length - 1}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            No tienes errores pendientes en este módulo
          </h2>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mt-4 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors"
          >
            Ver todas las preguntas
          </button>
        </div>
      )}

      {/* Compact Question Jump Strip */}
      {filteredQuestions.length > 1 && (
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex flex-wrap gap-1.5">
            {filteredQuestions.map((q, idx) => {
              const rec = records[q.id];
              const isCurrent = idx === safeIndex;
              let cls =
                'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300';
              if (rec?.needsReview) {
                cls = 'bg-red-50 border-red-300 text-red-700 font-semibold';
              } else if (rec?.lastCorrect) {
                cls = 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold';
              }
              if (isCurrent) {
                cls += ' ring-2 ring-sky-600 ring-offset-1';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  className={`w-8 h-7 rounded border text-[11px] font-mono tabular-nums transition-colors ${cls}`}
                >
                  {q.id}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
