import React, { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { THEMATIC_MODULES } from '../data/modules';
import type { ModuleProgressStats } from '../hooks/useStudyProgress';
import type { ModuleId, ModuleSessionState } from '../types/quiz';

interface ModulesDashboardProps {
  moduleStatsMap: Record<ModuleId, ModuleProgressStats>;
  moduleSessions: Partial<Record<ModuleId, ModuleSessionState>>;
  globalStats: {
    total: number;
    answered: number;
    mastered: number;
    activeErrors: number;
    completionPct: number;
    accuracyPct: number;
  };
  onOpenModule: (moduleId: ModuleId, initialFilter?: 'all' | 'errors') => void;
  onStartMockExam: () => void;
  onOpenErrors: () => void;
  onResetAll: () => void;
}

export const ModulesDashboard: React.FC<ModulesDashboardProps> = ({
  moduleStatsMap,
  moduleSessions,
  globalStats,
  onOpenModule,
  onStartMockExam,
  onOpenErrors,
  onResetAll,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-8">
      {/* Clean Header & Overall Progress */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              Módulos de Estudio · Clase B
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {globalStats.mastered} de {globalStats.total} preguntas dominadas · {globalStats.accuracyPct}% de precisión · {globalStats.activeErrors} errores por repasar
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {globalStats.activeErrors > 0 && (
              <button
                type="button"
                onClick={onOpenErrors}
                className="px-4 py-2 text-sm font-semibold rounded-lg border border-red-200 bg-red-50/60 text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap"
              >
                Repasar errores ({globalStats.activeErrors})
              </button>
            )}
            <button
              type="button"
              onClick={onStartMockExam}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
            >
              Simulacro de 35 preguntas
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 rounded-full transition-all duration-300"
              style={{ width: `${globalStats.completionPct}%` }}
            />
          </div>
          <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
            {globalStats.completionPct}%
          </span>

          {globalStats.answered > 0 && (
            !confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-600 transition-colors shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            ) : (
              <span className="inline-flex items-center gap-2 text-xs shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  className="font-semibold text-red-600 hover:underline"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-slate-500 hover:text-slate-900"
                >
                  Cancelar
                </button>
              </span>
            )
          )}
        </div>
      </section>

      {/* Clean 8 Thematic Modules Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {THEMATIC_MODULES.map((mod) => {
          const st = moduleStatsMap[mod.id];
          const session = moduleSessions[mod.id];
          const hasStarted = st.answered > 0 || (session?.currentIndex ?? 0) > 0;

          return (
            <article
              key={mod.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                  <span className="font-mono font-semibold text-slate-700">
                    Módulo {mod.code} · {st.total} preguntas
                  </span>
                  <span className="font-mono font-semibold text-slate-900">
                    {st.mastered}/{st.total}
                  </span>
                </div>

                <h2 className="mt-1.5 text-base md:text-lg font-bold text-slate-900">
                  {mod.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                  {mod.description}
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-3">
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${st.completionPct}%`,
                      backgroundColor: mod.accentColor,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs text-slate-500 tabular-nums">
                    {st.activeErrors > 0 ? (
                      <button
                        type="button"
                        onClick={() => onOpenModule(mod.id, 'errors')}
                        className="font-semibold text-red-600 hover:underline"
                      >
                        Repasar {st.activeErrors} {st.activeErrors === 1 ? 'error' : 'errores'}
                      </button>
                    ) : (
                      <span>{st.completionPct}% completado</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenModule(mod.id, 'all')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    {hasStarted ? 'Continuar' : 'Estudiar'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
