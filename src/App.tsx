import { useState } from 'react';
import { useStudyProgress } from './hooks/useStudyProgress';
import type { ModuleId } from './types/quiz';
import { ErrorBankView } from './components/ErrorBankView';
import { MockExamView } from './components/MockExamView';
import { ModulePracticeView } from './components/ModulePracticeView';
import { ModulesDashboard } from './components/ModulesDashboard';

type AppView = 'modules' | 'module-practice' | 'mock-exam' | 'errors';

export default function App() {
  const {
    state,
    moduleStatsMap,
    globalStats,
    recordAnswer,
    updateModuleSession,
    saveMockAttempt,
    clearErrorFlag,
    resetModuleProgress,
    resetAllProgress,
  } = useStudyProgress();

  const [view, setView] = useState<AppView>('modules');
  const [activeModuleId, setActiveModuleId] = useState<ModuleId>('mecanica-seguridad');

  const handleOpenModule = (
    moduleId: ModuleId,
    initialFilter?: 'all' | 'errors'
  ) => {
    setActiveModuleId(moduleId);
    if (initialFilter) {
      updateModuleSession(moduleId, { filter: initialFilter, currentIndex: 0 });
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
    { id: 'errors', label: `Mis Errores (${globalStats.activeErrors})` },
    { id: 'mock-exam', label: 'Simulacro' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNavigate('modules')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            VialB
          </button>

          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-6 text-sm font-medium"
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
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => handleNavigate('mock-exam')}
            className="hidden sm:inline-flex px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            Examen
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-7">
        {view === 'modules' && (
          <ModulesDashboard
            moduleStatsMap={moduleStatsMap}
            moduleSessions={state.moduleSessions}
            globalStats={globalStats}
            onOpenModule={handleOpenModule}
            onStartMockExam={() => handleNavigate('mock-exam')}
            onOpenErrors={() => handleNavigate('errors')}
            onResetAll={resetAllProgress}
          />
        )}

        {view === 'module-practice' && (
          <ModulePracticeView
            moduleId={activeModuleId}
            records={state.records}
            stats={moduleStatsMap[activeModuleId]}
            session={state.moduleSessions[activeModuleId]}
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
            instantSingleCheck={true}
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
      </main>
    </div>
  );
}
