import { useState } from 'react';
import { getQuestionsByModule } from './data';
import { useStudyProgress } from './hooks/useStudyProgress';
import type { ModuleId } from './types/quiz';
import { ErrorBankView } from './components/ErrorBankView';
import { MockExamView } from './components/MockExamView';
import { ModulePracticeView } from './components/ModulePracticeView';
import { ModulesDashboard } from './components/ModulesDashboard';
import { PhysicsSimulatorView } from './components/PhysicsSimulatorView';

type AppView = 'modules' | 'module-practice' | 'mock-exam' | 'errors' | 'simulator';

export default function App() {
  const {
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
  } = useStudyProgress();

  const [view, setView] = useState<AppView>('modules');
  const [activeModuleId, setActiveModuleId] = useState<ModuleId>('mecanica-seguridad');

  const handleOpenModule = (
    moduleId: ModuleId,
    initialFilter?: 'all' | 'pending' | 'errors',
    jumpToQuestionId?: number
  ) => {
    setActiveModuleId(moduleId);

    if (jumpToQuestionId !== undefined) {
      const modQuestions = getQuestionsByModule(moduleId);
      const idx = modQuestions.findIndex((q) => q.id === jumpToQuestionId);
      updateModuleSession(moduleId, {
        filter: 'all',
        currentIndex: idx >= 0 ? idx : 0,
      });
    } else if (initialFilter) {
      updateModuleSession(moduleId, {
        filter: initialFilter,
        currentIndex: 0,
      });
    }

    setView('module-practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'modules', label: 'Módulos' },
    { id: 'mock-exam', label: 'Simulacro' },
    { id: 'errors', label: `Mis Errores (${globalStats.activeErrors})` },
    { id: 'simulator', label: 'Física y Frenado' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('modules')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            VialB
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive =
                view === item.id ||
                (view === 'module-practice' && item.id === 'modules');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    isActive
                      ? 'text-slate-900 border-sky-600 font-semibold'
                      : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('mock-exam')}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              Examen Oficial
            </button>
          </div>
        </div>

        {/* Mobile Compact Nav Row */}
        <nav
          aria-label="Navegación móvil"
          className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium"
        >
          {navItems.map((item) => {
            const isActive =
              view === item.id ||
              (view === 'module-practice' && item.id === 'modules');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 ${
                  isActive
                    ? 'text-slate-900 border-sky-600 font-semibold'
                    : 'text-slate-600 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'modules' && (
          <ModulesDashboard
            moduleStatsMap={moduleStatsMap}
            moduleSessions={state.moduleSessions}
            globalStats={globalStats}
            onOpenModule={handleOpenModule}
            onStartMockExam={() => handleNavigate('mock-exam')}
            onOpenErrors={() => handleNavigate('errors')}
            onOpenSimulator={() => handleNavigate('simulator')}
            onResetAll={resetAllProgress}
          />
        )}

        {view === 'module-practice' && (
          <ModulePracticeView
            moduleId={activeModuleId}
            records={state.records}
            stats={moduleStatsMap[activeModuleId]}
            session={state.moduleSessions[activeModuleId]}
            instantSingleCheck={state.instantSingleCheck}
            onToggleInstantCheck={toggleInstantSingleCheck}
            onAnswerEvaluated={recordAnswer}
            onUpdateSession={updateModuleSession}
            onResetModule={resetModuleProgress}
            onBackToModules={() => handleNavigate('modules')}
          />
        )}

        {view === 'errors' && (
          <ErrorBankView
            errorQuestions={globalStats.errorQuestions}
            records={state.records}
            instantSingleCheck={state.instantSingleCheck}
            onAnswerEvaluated={recordAnswer}
            onClearErrorFlag={clearErrorFlag}
            onGoToModules={() => handleNavigate('modules')}
          />
        )}

        {view === 'mock-exam' && (
          <MockExamView
            mockHistory={state.mockHistory}
            onRecordAnswer={recordAnswer}
            onSaveMockAttempt={saveMockAttempt}
          />
        )}

        {view === 'simulator' && (
          <PhysicsSimulatorView
            onPracticePhysicsModule={() => handleOpenModule('velocidad-distancias', 'all')}
          />
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>VialB · Cuestionario General Licencias Clase B (280 preguntas y pauta oficial)</span>
          <a
            href="/assets/aistudio/cuestionario_clase_b._efdf9b44.pdf"
            download="cuestionario_clase_b.pdf"
            className="text-sky-700 hover:underline font-medium"
          >
            Descargar PDF original
          </a>
        </div>
      </footer>
    </div>
  );
}
