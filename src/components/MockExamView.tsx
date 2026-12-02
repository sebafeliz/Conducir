import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, Play, RotateCcw, XCircle } from 'lucide-react';
import { ALL_QUESTIONS, evaluateQuestion } from '../data';
import { MODULE_MAP } from '../data/modules';
import type { MockExamAttempt, Question } from '../types/quiz';
import { QuestionCard } from './QuestionCard';

interface MockExamViewProps {
  mockHistory: MockExamAttempt[];
  onRecordAnswer: (questionId: number, selected: string[], isCorrect: boolean) => void;
  onSaveMockAttempt: (attempt: MockExamAttempt) => void;
}

const EXAM_QUESTION_COUNT = 35;
const EXAM_DURATION_SECONDS = 45 * 60;
const PASSING_SCORE = 30; // ~85% mastery (30/35)

function pickRandomExamQuestions(): Question[] {
  const pool = [...ALL_QUESTIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, EXAM_QUESTION_COUNT);
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const MockExamView: React.FC<MockExamViewProps> = ({
  mockHistory,
  onRecordAnswer,
  onSaveMockAttempt,
}) => {
  const [stage, setStage] = useState<'intro' | 'running' | 'results'>('intro');
  const [realTimeMode, setRealTimeMode] = useState(true);
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string[]>>({});
  const [evaluatedLive, setEvaluatedLive] = useState<Record<number, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [lastAttempt, setLastAttempt] = useState<MockExamAttempt | null>(null);

  useEffect(() => {
    if (stage !== 'running') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  // Auto-submit if countdown reaches zero
  useEffect(() => {
    if (stage === 'running' && secondsLeft === 0) {
      finishExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, stage]);

  const startExam = () => {
    const picked = pickRandomExamQuestions();
    setExamQuestions(picked);
    setAnswers({});
    setEvaluatedLive({});
    setCurrentIdx(0);
    setSecondsLeft(EXAM_DURATION_SECONDS);
    setLastAttempt(null);
    setStage('running');
  };

  const finishExam = () => {
    const results = examQuestions.map((q) => {
      const sel = answers[q.id] ?? [];
      const evalRes = evaluateQuestion(q, sel);
      // Persist into global question bank & error notebook if not already recorded in live mode
      if (!evaluatedLive[q.id]) {
        onRecordAnswer(q.id, sel, evalRes.isCorrect);
      }
      return {
        questionId: q.id,
        selected: sel,
        isCorrect: evalRes.isCorrect,
      };
    });

    const correctCount = results.filter((r) => r.isCorrect).length;
    const incorrectCount = results.length - correctCount;
    const attempt: MockExamAttempt = {
      id: `${Date.now()}`,
      completedAt: Date.now(),
      durationSeconds: EXAM_DURATION_SECONDS - secondsLeft,
      totalQuestions: results.length,
      correctCount,
      incorrectCount,
      passed: correctCount >= PASSING_SCORE,
      questionResults: results,
    };

    onSaveMockAttempt(attempt);
    setLastAttempt(attempt);
    setStage('results');
  };

  const answeredCount = useMemo(
    () =>
      examQuestions.filter((q) => (answers[q.id]?.length ?? 0) > 0).length,
    [examQuestions, answers]
  );

  if (stage === 'intro') {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 md:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-sky-700">
                Simulacro de Examen Teórico · Clase B
              </p>
              <h1 className="mt-2 text-2xl md:text-3xl font-bold text-slate-900">
                Evaluación cronometrada de 35 preguntas
              </h1>
              <p className="mt-2.5 text-sm md:text-base text-slate-600 max-w-2xl leading-relaxed">
                Cada simulacro selecciona 35 preguntas aleatorias del cuestionario oficial con un límite de 45 minutos. Necesitas al menos {PASSING_SCORE} respuestas correctas para aprobar. Todos tus fallos se guardan automáticamente en Mis Errores.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRealTimeMode(true)}
                  className={`p-4 rounded-lg border text-left transition-colors ${
                    realTimeMode
                      ? 'border-sky-500 bg-sky-50/70'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-sm font-semibold text-slate-900">
                    Autoevaluación en tiempo real
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Muestra tus aciertos, errores y la explicación inmediatamente tras responder cada pregunta.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setRealTimeMode(false)}
                  className={`p-4 rounded-lg border text-left transition-colors ${
                    !realTimeMode
                      ? 'border-sky-500 bg-sky-50/70'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-sm font-semibold text-slate-900">
                    Modo examen municipal
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Responde todas las preguntas y revisa la corrección completa al finalizar el simulacro.
                  </p>
                </button>
              </div>
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={startExam}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors"
              >
                <Play className="w-4 h-4" />
                Comenzar simulacro ahora
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Historial de simulacros
            </h2>
            {mockHistory.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Aún no has completado ningún simulacro. Completa uno para ver tu evolución aquí.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {mockHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border border-slate-200 flex items-center justify-between gap-2 tabular-nums"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        {item.passed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Aprobado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-600">
                            <XCircle className="w-3.5 h-3.5" />
                            Reprobado
                          </span>
                        )}
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500 font-normal">
                          {new Date(item.completedAt).toLocaleDateString('es-CL')}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Tiempo: {formatTime(item.durationSeconds)}
                      </div>
                    </div>
                    <div className="font-mono text-sm font-bold text-slate-900">
                      {item.correctCount}/{item.totalQuestions}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'results' && lastAttempt) {
    const failedItems = lastAttempt.questionResults.filter((r) => !r.isCorrect);

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-semibold">
              {lastAttempt.passed ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="w-5 h-5" />
                  Simulacro aprobado
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-red-600">
                  <XCircle className="w-5 h-5" />
                  Simulacro reprobado (mínimo {PASSING_SCORE}/{EXAM_QUESTION_COUNT})
                </span>
              )}
            </div>
            <h1 className="mt-2 text-2xl md:text-3xl font-bold text-slate-900 tabular-nums">
              Resultado: {lastAttempt.correctCount} correctas de {lastAttempt.totalQuestions}
            </h1>
            <p className="mt-1 text-sm text-slate-600 tabular-nums">
              Duración: {formatTime(lastAttempt.durationSeconds)} · {lastAttempt.incorrectCount} errores registrados en Mis Errores
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={startExam}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Nuevo simulacro
            </button>
            <button
              type="button"
              onClick={() => setStage('intro')}
              className="px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Ver historial
            </button>
          </div>
        </div>

        {/* Detailed Error Breakdown */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Revisión de errores ({failedItems.length})
          </h2>

          {failedItems.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <p className="mt-2 text-base font-semibold text-slate-900">
                ¡Puntaje perfecto! No cometiste ningún error en este simulacro.
              </p>
            </div>
          ) : (
            failedItems.map((res) => {
              const q = examQuestions.find((item) => item.id === res.questionId);
              if (!q) return null;
              const mod = MODULE_MAP[q.moduleId];
              return (
                <div
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5"
                >
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900">#{q.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{mod.title}</span>
                  </div>
                  <p className="text-sm md:text-base font-semibold text-slate-900">
                    {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs md:text-sm">
                    <div className="p-3 rounded-lg bg-red-50/50 border border-red-200">
                      <span className="font-semibold text-red-800 block">Tu respuesta:</span>
                      <span className="text-slate-700">
                        {res.selected.length > 0
                          ? q.type === 'matching'
                            ? res.selected.join(', ')
                            : res.selected.map((s) => s.toUpperCase()).join(', ')
                          : 'Sin responder'}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-200">
                      <span className="font-semibold text-emerald-800 block">
                        Pauta oficial:
                      </span>
                      <span className="text-slate-700">
                        {q.type === 'matching'
                          ? q.correctAnswers.join(', ')
                          : q.correctAnswers
                              .map((id) => {
                                const opt = q.options.find((o) => o.id === id);
                                return opt ? `${id.toUpperCase()}) ${opt.text}` : id.toUpperCase();
                              })
                              .join(' · ')}
                      </span>
                    </div>
                  </div>
                  {q.explanation && (
                    <p className="text-xs text-slate-600">{q.explanation}</p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // Running Stage
  const currentQ = examQuestions[currentIdx];

  return (
    <div className="space-y-6">
      {/* Exam Status Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-sm tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-900">
            <Clock className="w-4 h-4 text-sky-600" />
            {formatTime(secondsLeft)}
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-600">
            Respondidas: <strong className="font-mono text-slate-900">{answeredCount}/{EXAM_QUESTION_COUNT}</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={finishExam}
          className="px-4 py-2 text-xs md:text-sm font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          Finalizar y corregir ({answeredCount}/{EXAM_QUESTION_COUNT})
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          {currentQ && (
            <QuestionCard
              question={currentQ}
              indexInSet={currentIdx}
              totalInSet={examQuestions.length}
              instantSingleCheck={realTimeMode}
              isMockMode={!realTimeMode}
              mockSelected={answers[currentQ.id]}
              mockSubmitted={false}
              onMockSelectChange={(qid, sel) =>
                setAnswers((prev) => ({ ...prev, [qid]: sel }))
              }
              onAnswerEvaluated={(qid, sel, isCorrect) => {
                setAnswers((prev) => ({ ...prev, [qid]: sel }));
                setEvaluatedLive((prev) => ({ ...prev, [qid]: true }));
                onRecordAnswer(qid, sel, isCorrect);
              }}
              onPrev={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              onNext={() =>
                setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))
              }
              hasPrev={currentIdx > 0}
              hasNext={currentIdx < examQuestions.length - 1}
            />
          )}
        </div>

        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-slate-900">Navegador del examen</span>
            <span className="text-xs font-mono text-slate-500 tabular-nums">35 preguntas</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {examQuestions.map((q, idx) => {
              const sel = answers[q.id];
              const hasAns = (sel?.length ?? 0) > 0;
              const isLiveChecked = evaluatedLive[q.id];
              let cls = 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300';
              if (isLiveChecked) {
                const ok = evaluateQuestion(q, sel ?? []).isCorrect;
                cls = ok
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                  : 'bg-red-50 border-red-300 text-red-700 font-semibold';
              } else if (hasAns) {
                cls = 'bg-sky-50 border-sky-300 text-sky-800 font-semibold';
              }
              if (idx === currentIdx) {
                cls += ' ring-2 ring-sky-600 ring-offset-1';
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-8 rounded-md border text-xs font-mono tabular-nums transition-colors ${cls}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
