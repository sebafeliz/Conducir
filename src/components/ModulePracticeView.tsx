import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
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
  instantSingleCheck: boolean;
  onToggleInstantCheck: (val: boolean) => void;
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
  instantSingleCheck,
  onToggleInstantCheck,
  onAnswerEvaluated,
  onUpdateSession,
  onResetModule,
  onBackToModules,
}) => {
  const mod = MODULE_MAP[moduleId];
  const allModuleQuestions = useMemo(() => getQuestionsByModule(moduleId), [moduleId]);

  const filter = session?.filter ?? 'all';
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredQuestions = useMemo(() => {
    if (filter === 'pending') {
      return allModuleQuestions.filter((q) => !records[q.id]?.lastCorrect);
    }
    if (filter === 'errors') {
      return allModuleQuestions.filter((q) => records[q.id]?.needsReview);
    }
    return allModuleQuestions;
  }, [allModuleQuestions, filter, records]);

  const safeIndex = Math.min(
    Math.max(0, session?.currentIndex ?? 0),
    Math.max(0, filteredQuestions.length - 1)
  );
  const currentQuestion = filteredQuestions[safeIndex];

  const moduleErrorQuestions = useMemo(
    () => allModuleQuestions.filter((q) => records[q.id]?.needsReview),
    [allModuleQuestions, records]
  );

  const setFilter = (nextFilter: 'all' | 'pending' | 'errors') => {
    onUpdateSession(moduleId, { filter: nextFilter, currentIndex: 0 });
  };

  const goToIndex = (idx: number) => {
    onUpdateSession(moduleId, { currentIndex: idx });
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Module Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <button
            type="button"
            onClick={onBackToModules}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a módulos temáticos
          </button>
          <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
            <span className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
              Módulo {mod.code}
            </span>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 text-balance">
              {mod.title}
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">{mod.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none bg-white border border-slate-200 rounded-lg px-3 py-2">
            <input
              type="checkbox"
              checked={instantSingleCheck}
              onChange={(e) => onToggleInstantCheck(e.target.checked)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-600"
            />
            Corrección inmediata
          </label>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-700 bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar módulo
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
              <span className="text-xs font-medium text-red-800">¿Borrar avance?</span>
              <button
                type="button"
                onClick={() => {
                  onResetModule(moduleId);
                  setConfirmReset(false);
                }}
                className="px-2 py-0.5 text-xs font-semibold bg-red-600 text-white rounded hover:bg-red-700"
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-0.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                No
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2-Zone Sandbox Split: Left Question Stage (65%) + Right Control/Errors Deck (35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          {currentQuestion ? (
            <QuestionCard
              question={currentQuestion}
              indexInSet={safeIndex}
              totalInSet={filteredQuestions.length}
              record={records[currentQuestion.id]}
              instantSingleCheck={instantSingleCheck}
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
                {filter === 'errors'
                  ? 'No tienes errores pendientes en este módulo'
                  : 'Has respondido todas las preguntas pendientes'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Cambia el filtro a "Todas" para repasar el módulo completo o vuelve a los módulos temáticos.
              </p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="mt-4 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors"
              >
                Ver todas las preguntas ({allModuleQuestions.length})
              </button>
            </div>
          )}
        </div>

        {/* Right Deck: Saved Progress, Filter & Real-Time Error List */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Progress Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">Progreso guardado</span>
              <span className="font-mono text-sm font-semibold text-sky-700 tabular-nums">
                {stats.completionPct}%
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-600 rounded-full transition-all duration-300"
                style={{ width: `${stats.completionPct}%` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center tabular-nums">
              <div>
                <div className="font-mono text-lg font-semibold text-emerald-700">
                  {stats.mastered}
                </div>
                <div className="text-xs text-slate-500">Dominadas</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-red-600">
                  {stats.activeErrors}
                </div>
                <div className="text-xs text-slate-500">Con error</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-slate-700">
                  {stats.total - stats.answered}
                </div>
                <div className="text-xs text-slate-500">Sin responder</div>
              </div>
            </div>

            {/* Interactive Filter Tabs */}
            <div className="mt-4 grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Todas ({allModuleQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('pending')}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === 'pending'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pendientes
              </button>
              <button
                type="button"
                onClick={() => setFilter('errors')}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === 'errors'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Errores ({stats.activeErrors})
              </button>
            </div>
          </div>

          {/* Question Navigator Grid */}
          {filteredQuestions.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-slate-900">
                  Mapa de preguntas
                </span>
                <span className="text-xs text-slate-500 tabular-nums">
                  {filteredQuestions.length} en vista
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {filteredQuestions.map((q, idx) => {
                  const rec = records[q.id];
                  const isCurrent = idx === safeIndex;
                  let btnClass =
                    'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300';
                  if (rec?.needsReview) {
                    btnClass = 'bg-red-50 border-red-300 text-red-700 font-semibold';
                  } else if (rec?.lastCorrect) {
                    btnClass = 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold';
                  }
                  if (isCurrent) {
                    btnClass += ' ring-2 ring-sky-600 ring-offset-1';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goToIndex(idx)}
                      title={`Pregunta #${q.id}`}
                      className={`h-8 rounded-md border text-xs font-mono tabular-nums transition-colors ${btnClass}`}
                    >
                      {q.id}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Real-Time Error Monitor for Current Module */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">
                Errores detectados aquí
              </span>
              <span className="font-mono text-xs font-semibold text-red-600 tabular-nums">
                {moduleErrorQuestions.length}
              </span>
            </div>

            {moduleErrorQuestions.length === 0 ? (
              <p className="mt-2.5 text-xs text-slate-500 leading-relaxed">
                Sin errores pendientes en este módulo. Cualquier respuesta incorrecta aparecerá aquí al instante para repasarla.
              </p>
            ) : (
              <div className="mt-3 space-y-2 max-h-60 overflow-y-auto pr-1">
                {moduleErrorQuestions.map((q) => {
                  const rec = records[q.id];
                  const jumpIdx = allModuleQuestions.findIndex((item) => item.id === q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        onUpdateSession(moduleId, {
                          filter: 'all',
                          currentIndex: jumpIdx >= 0 ? jumpIdx : 0,
                        });
                      }}
                      className="w-full text-left p-2.5 rounded-lg border border-red-200/80 bg-red-50/40 hover:bg-red-50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-red-700">
                          <XCircle className="w-3.5 h-3.5" />
                          #{q.id}
                        </span>
                        <span className="text-[11px] text-red-700 tabular-nums">
                          {rec?.incorrectCount ?? 1} fallo(s)
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-700 line-clamp-2">{q.prompt}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
