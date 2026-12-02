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
const PASSING_SCORE = 30;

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
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string[]>>({});
  const [evaluatedLive, setEvaluatedLive] = useState<Record<number, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [lastAttempt, setLastAttempt] = useState<MockExamAttempt | null>(null);

  useEffect(() => {
    if (stage !== 'running') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    if (stage === 'running' && secondsLeft === 0) {
      finishExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, stage]);

  const startExam = () => {
    setExamQuestions(pickRandomExamQuestions());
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
      if (!evaluatedLive[q.id]) {
        onRecordAnswer(q.id, sel, evalRes.isCorrect);
      }
      return { questionId: q.id, selected: sel, isCorrect: evalRes.isCorrect };
    });

    const correctCount = results.filter((r) => r.isCorrect).length;
    const attempt: MockExamAttempt = {
      id: `${Date.now()}`,
      completedAt: Date.now(),
      durationSeconds: EXAM_DURATION_SECONDS - secondsLeft,
      totalQuestions: results.length,
      correctCount,
      incorrectCount: results.length - correctCount,
      passed: correctCount >= PASSING_SCORE,
      questionResults: results,
    };

    onSaveMockAttempt(attempt);
    setLastAttempt(attempt);
    setStage('results');
  };

  const answeredCount = useMemo(
    () => examQuestions.filter((q) => (answers[q.id]?.length ?? 0) > 0).length,
    [examQuestions, answers]
  );

  if (stage === 'intro') {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Simulacro Oficial · 35 Preguntas
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            35 preguntas al azar del cuestionario oficial con 45 minutos de tiempo límite y corrección en tiempo real. Apruebas con {PASSING_SCORE} o más aciertos.
          </p>
          <button
            type="button"
            onClick={startExam}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors"
          >
            <Play className="w-4 h-4" />
            Comenzar simulacro
          </button>
        </div>

        {mockHistory.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-slate-900 mb-3">
              Últimos simulacros
            </h2>
            <div className="divide-y divide-slate-100">
              {mockHistory.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between text-sm tabular-nums"
                >
                  <div className="flex items-center gap-2">
                    {item.passed ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-4 h-4" />
                        Aprobado
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                        <XCircle className="w-4 h-4" />
                        Reprobado
                      </span>
                    )}
                    <span className="text-slate-400">·</span>
                    <span className="text-xs text-slate-500">
                      {new Date(item.completedAt).toLocaleDateString('es-CL')} · {formatTime(item.durationSeconds)}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-slate-900">
                    {item.correctCount}/{item.totalQuestions}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (stage === 'results' && lastAttempt) {
    const failedItems = lastAttempt.questionResults.filter((r) => !r.isCorrect);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold">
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
            <h1 className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
              {lastAttempt.correctCount} de {lastAttempt.totalQuestions} correctas
            </h1>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              Tiempo: {formatTime(lastAttempt.durationSeconds)} · Errores guardados en Mis Errores
            </p>
          </div>

          <button
            type="button"
            onClick={startExam}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Intentar otro
          </button>
        </div>

        {failedItems.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Errores ({failedItems.length})
            </h2>
            {failedItems.map((res) => {
              const q = examQuestions.find((item) => item.id === res.questionId);
              if (!q) return null;
              return (
                <div
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 space-y-2"
                >
                  <div className="text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-900">#{q.id}</span> · {MODULE_MAP[q.moduleId].shortTitle}
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{q.prompt}</p>
                  <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded p-2.5">
                    <strong>Correcta:</strong>{' '}
                    {q.type === 'matching'
                      ? q.correctAnswers.join(', ')
                      : q.correctAnswers
                          .map((id) => {
                            const opt = q.options.find((o) => o.id === id);
                            return opt ? `${id.toUpperCase()}) ${opt.text}` : id.toUpperCase();
                          })
                          .join(' · ')}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const currentQ = examQuestions[currentIdx];

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-sm tabular-nums">
          <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-900">
            <Clock className="w-4 h-4 text-sky-600" />
            {formatTime(secondsLeft)}
          </span>
          <span className="text-xs text-slate-500">
            {answeredCount}/{EXAM_QUESTION_COUNT} respondidas
          </span>
        </div>

        <button
          type="button"
          onClick={finishExam}
          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors"
        >
          Finalizar examen
        </button>
      </div>

      {currentQ && (
        <QuestionCard
          question={currentQ}
          indexInSet={currentIdx}
          totalInSet={examQuestions.length}
          instantSingleCheck={true}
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

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex flex-wrap gap-1.5">
          {examQuestions.map((q, idx) => {
            const sel = answers[q.id];
            const isLiveChecked = evaluatedLive[q.id];
            let cls = 'bg-slate-50 border-slate-200 text-slate-600';
            if (isLiveChecked) {
              const ok = evaluateQuestion(q, sel ?? []).isCorrect;
              cls = ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold'
                : 'bg-red-50 border-red-300 text-red-700 font-semibold';
            }
            if (idx === currentIdx) {
              cls += ' ring-2 ring-sky-600 ring-offset-1';
            }
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`w-8 h-7 rounded border text-[11px] font-mono tabular-nums transition-colors ${cls}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
