import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { ALL_QUESTIONS, getQuestionsByModule } from '../data';
import { THEMATIC_MODULES } from '../data/modules';
import type { ModuleProgressStats } from '../hooks/useStudyProgress';
import type { ModuleId, ModuleSessionState, Question } from '../types/quiz';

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
    mockPassedCount: number;
  };
  onOpenModule: (moduleId: ModuleId, initialFilter?: 'all' | 'pending' | 'errors', jumpToQuestionId?: number) => void;
  onStartMockExam: () => void;
  onOpenErrors: () => void;
  onOpenSimulator: () => void;
  onResetAll: () => void;
}

export const ModulesDashboard: React.FC<ModulesDashboardProps> = ({
  moduleStatsMap,
  moduleSessions,
  globalStats,
  onOpenModule,
  onStartMockExam,
  onOpenErrors,
  onOpenSimulator,
  onResetAll,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmGlobalReset, setConfirmGlobalReset] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const numMatch = q.replace('#', '');
    return ALL_QUESTIONS.filter((item) => {
      if (/^\d+$/.test(numMatch) && String(item.id) === numMatch) return true;
      return (
        item.prompt.toLowerCase().includes(q) ||
        item.options.some((o) => o.text.toLowerCase().includes(q))
      );
    }).slice(0, 8);
  }, [searchQuery]);

  const handleJumpToQuestion = (question: Question) => {
    setSearchQuery('');
    onOpenModule(question.moduleId, 'all', question.id);
  };

  return (
    <div className="space-y-10">
      {/* Hero Banner Split + Single Dominant Anchor */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 md:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-sky-700 tracking-wide">
              Cuestionario Oficial Licencias Clase B · 280 Preguntas
            </p>
            <h1 className="mt-2.5 text-3xl md:text-4xl font-bold text-slate-900 tracking-tight text-balance">
              Prepárate por módulos temáticos con corrección de errores en tiempo real
            </h1>
            <p className="mt-3 text-base text-slate-600 max-w-2xl leading-relaxed">
              Estudia las 280 preguntas e ilustraciones del cuestionario oficial, guarda tu avance automáticamente en cada módulo y repasa exactamente tus fallos hasta dominarlos.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartMockExam}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              Iniciar simulacro de 35 preguntas
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenErrors}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Repasar mis errores ({globalStats.activeErrors})
            </button>

            <button
              type="button"
              onClick={onOpenSimulator}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Simulador de frenado
            </button>
          </div>
        </div>

        {/* Right Companion Card: Live Study Search */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Buscador rápido del cuestionario
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Busca por número (#36, #242) o tema (alcohol, neumático, cebra, hielo).
            </p>
            <div className="mt-4 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar pregunta o palabra clave..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
              />
            </div>

            {searchQuery.trim().length > 0 && (
              <div className="mt-3 space-y-1.5 max-h-48 overflow-y-auto">
                {searchResults.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">
                    No se encontraron preguntas para "{searchQuery}".
                  </p>
                ) : (
                  searchResults.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => handleJumpToQuestion(q)}
                      className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
                    >
                      <span className="font-mono text-xs font-semibold text-sky-700">
                        #{q.id}
                      </span>
                      <p className="text-xs text-slate-700 line-clamp-2 mt-0.5">{q.prompt}</p>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Progreso guardado en este navegador</span>
            {!confirmGlobalReset ? (
              <button
                type="button"
                onClick={() => setConfirmGlobalReset(true)}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-red-600 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar todo
              </button>
            ) : (
              <span className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmGlobalReset(false);
                  }}
                  className="font-semibold text-red-600 hover:underline"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmGlobalReset(false)}
                  className="text-slate-500 hover:text-slate-900"
                >
                  Cancelar
                </button>
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Dominio del cuestionario</div>
          <div className="mt-2 flex items-baseline gap-2 tabular-nums">
            <span className="font-mono text-2xl md:text-3xl font-bold text-slate-900">
              {globalStats.mastered}
            </span>
            <span className="font-mono text-sm text-slate-500">/ {globalStats.total}</span>
          </div>
          <div className="mt-2.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 rounded-full transition-all duration-300"
              style={{ width: `${globalStats.completionPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Precisión acumulada</div>
          <div className="mt-2 flex items-baseline gap-2 tabular-nums">
            <span className="font-mono text-2xl md:text-3xl font-bold text-emerald-700">
              {globalStats.accuracyPct}%
            </span>
            <span className="text-xs text-slate-500">
              {globalStats.answered} respondidas
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">Sobre todos tus intentos</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Errores pendientes</div>
          <div className="mt-2 flex items-baseline gap-2 tabular-nums">
            <span
              className={`font-mono text-2xl md:text-3xl font-bold ${
                globalStats.activeErrors > 0 ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {globalStats.activeErrors}
            </span>
            <span className="text-xs text-slate-500">preguntas</span>
          </div>
          <button
            type="button"
            onClick={onOpenErrors}
            className="mt-2 text-xs font-semibold text-sky-700 hover:underline"
          >
            {globalStats.activeErrors > 0 ? 'Ir a repasar errores →' : 'Sin errores pendientes'}
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Simulacros aprobados</div>
          <div className="mt-2 flex items-baseline gap-2 tabular-nums">
            <span className="font-mono text-2xl md:text-3xl font-bold text-slate-900">
              {globalStats.mockPassedCount}
            </span>
            <span className="text-xs text-slate-500">exámenes</span>
          </div>
          <button
            type="button"
            onClick={onStartMockExam}
            className="mt-2 text-xs font-semibold text-sky-700 hover:underline"
          >
            Rendir nuevo simulacro →
          </button>
        </div>
      </section>

      {/* Thematic Modules Grid */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">
              Módulos temáticos de estudio
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Cada módulo guarda automáticamente tu última pregunta visitada, aciertos y errores.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            8 módulos · 280 preguntas totales
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {THEMATIC_MODULES.map((mod) => {
            const st = moduleStatsMap[mod.id];
            const session = moduleSessions[mod.id];
            const hasStarted = st.answered > 0 || (session?.currentIndex ?? 0) > 0;
            const modCount = getQuestionsByModule(mod.id).length;

            return (
              <article
                key={mod.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  {/* Quiet 1-line unboxed text kicker */}
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500 tabular-nums">
                    <div>
                      <span className="font-mono font-semibold text-slate-800">
                        Módulo {mod.code}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{modCount} preguntas</span>
                      {st.activeErrors > 0 && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="text-red-600 font-semibold">
                            {st.activeErrors} {st.activeErrors === 1 ? 'error' : 'errores'}
                          </span>
                        </>
                      )}
                    </div>
                    <span className="font-mono font-semibold text-slate-900">
                      {st.completionPct}%
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg font-bold text-slate-900">{mod.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {mod.description}
                  </p>

                  {/* Topic list as unboxed inline text */}
                  <p className="mt-3 text-xs text-slate-500">
                    {mod.topics.join(' · ')}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${st.completionPct}%`,
                        backgroundColor: mod.accentColor,
                      }}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs text-slate-500 tabular-nums">
                      <span>{st.mastered}/{st.total} dominadas</span>
                      {st.answered > 0 && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{st.accuracyPct}% precisión</span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {st.activeErrors > 0 && (
                        <button
                          type="button"
                          onClick={() => onOpenModule(mod.id, 'errors')}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-red-200 text-red-700 bg-red-50/50 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          Repasar errores
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenModule(mod.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        {hasStarted ? 'Continuar' : 'Comenzar'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
