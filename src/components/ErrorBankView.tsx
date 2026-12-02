import React, { useMemo, useState } from 'react';
import { CheckCircle2, Play, Trash2, XCircle } from 'lucide-react';
import { MODULE_MAP, THEMATIC_MODULES } from '../data/modules';
import type { ModuleId, Question, QuestionRecord } from '../types/quiz';
import { QuestionCard } from './QuestionCard';

interface ErrorBankViewProps {
  errorQuestions: Question[];
  records: Record<number, QuestionRecord>;
  instantSingleCheck: boolean;
  onAnswerEvaluated: (questionId: number, selected: string[], isCorrect: boolean) => void;
  onClearErrorFlag: (questionId: number) => void;
  onGoToModules: () => void;
}

export const ErrorBankView: React.FC<ErrorBankViewProps> = ({
  errorQuestions,
  records,
  instantSingleCheck,
  onAnswerEvaluated,
  onClearErrorFlag,
  onGoToModules,
}) => {
  const [selectedModule, setSelectedModule] = useState<'all' | ModuleId>('all');
  const [practiceMode, setPracticeMode] = useState(false);
  const [practiceIndex, setPracticeIndex] = useState(0);

  const filteredErrors = useMemo(() => {
    if (selectedModule === 'all') return errorQuestions;
    return errorQuestions.filter((q) => q.moduleId === selectedModule);
  }, [errorQuestions, selectedModule]);

  // Freeze queue when starting practice so answering one correctly doesn't immediately shift the array index under the user's feet
  const [practiceQueue, setPracticeQueue] = useState<Question[]>([]);

  const startPracticeSession = () => {
    if (filteredErrors.length === 0) return;
    setPracticeQueue(filteredErrors);
    setPracticeIndex(0);
    setPracticeMode(true);
  };

  if (practiceMode && practiceQueue.length > 0) {
    const safeIdx = Math.min(practiceIndex, practiceQueue.length - 1);
    const currentQ = practiceQueue[safeIdx];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Repaso intensivo de errores
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Al responder correctamente una pregunta en este repaso, se resuelve automáticamente de tu lista de errores.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPracticeMode(false)}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Volver al listado ({filteredErrors.length} pendientes)
          </button>
        </div>

        <div className="max-w-3xl mx-auto">
          <QuestionCard
            question={currentQ}
            indexInSet={safeIdx}
            totalInSet={practiceQueue.length}
            record={records[currentQ.id]}
            instantSingleCheck={instantSingleCheck}
            onAnswerEvaluated={onAnswerEvaluated}
            onPrev={() => setPracticeIndex(Math.max(0, safeIdx - 1))}
            onNext={() =>
              setPracticeIndex(Math.min(practiceQueue.length - 1, safeIdx + 1))
            }
            hasPrev={safeIdx > 0}
            hasNext={safeIdx < practiceQueue.length - 1}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            Mis Errores en Tiempo Real
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Cada pregunta que falles en los módulos temáticos o en el simulacro aparece aquí al instante con tu respuesta marcada versus la pauta oficial.
          </p>
        </div>

        {filteredErrors.length > 0 && (
          <button
            type="button"
            onClick={startPracticeSession}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" />
            Practicar {filteredErrors.length} {filteredErrors.length === 1 ? 'error' : 'errores'}
          </button>
        )}
      </div>

      {/* Module Filter Tabs */}
      {errorQuestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedModule('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              selectedModule === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            Todos ({errorQuestions.length})
          </button>
          {THEMATIC_MODULES.map((mod) => {
            const count = errorQuestions.filter((q) => q.moduleId === mod.id).length;
            if (count === 0) return null;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedModule(mod.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  selectedModule === mod.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {mod.code}. {mod.shortTitle} ({count})
              </button>
            );
          })}
        </div>
      )}

      {filteredErrors.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-xl mx-auto">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            No tienes errores pendientes por repasar
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            A medida que practiques los módulos o realices simulacros, tus respuestas incorrectas se guardarán aquí automáticamente.
          </p>
          <button
            type="button"
            onClick={onGoToModules}
            className="mt-5 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors"
          >
            Ir a los módulos temáticos
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredErrors.map((q) => {
            const rec = records[q.id];
            const mod = MODULE_MAP[q.moduleId];
            return (
              <div
                key={q.id}
                className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      Pregunta #{q.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{mod.title}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-red-600 font-medium tabular-nums">
                      <XCircle className="w-3.5 h-3.5" />
                      {rec?.incorrectCount ?? 1} fallo(s)
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onClearErrorFlag(q.id)}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-colors"
                    title="Marcar como revisada"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Marcar revisada
                  </button>
                </div>

                <h3 className="text-base font-semibold text-slate-900">{q.prompt}</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm pt-1">
                  <div className="p-3 rounded-lg bg-red-50/50 border border-red-200">
                    <div className="text-xs font-semibold text-red-800">
                      Tu última respuesta
                    </div>
                    <div className="mt-1 text-slate-800">
                      {rec?.lastSelected && rec.lastSelected.length > 0
                        ? q.type === 'matching'
                          ? rec.lastSelected.join(', ')
                          : rec.lastSelected
                              .map((id) => {
                                const opt = q.options.find((o) => o.id === id);
                                return opt ? `${id.toUpperCase()}) ${opt.text}` : id.toUpperCase();
                              })
                              .join(' · ')
                        : 'Sin selección'}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-200">
                    <div className="text-xs font-semibold text-emerald-800">
                      Respuesta correcta (Pauta oficial)
                    </div>
                    <div className="mt-1 text-slate-800">
                      {q.type === 'matching'
                        ? q.correctAnswers.join(', ')
                        : q.correctAnswers
                            .map((id) => {
                              const opt = q.options.find((o) => o.id === id);
                              return opt ? `${id.toUpperCase()}) ${opt.text}` : id.toUpperCase();
                            })
                            .join(' · ')}
                    </div>
                  </div>
                </div>

                {q.explanation && (
                  <p className="text-xs md:text-sm text-slate-600 leading-relaxed pt-1">
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
