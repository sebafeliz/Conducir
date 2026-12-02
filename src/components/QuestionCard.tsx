import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  XCircle,
  ZoomIn,
  X,
} from 'lucide-react';
import { evaluateQuestion } from '../data';
import { MODULE_MAP } from '../data/modules';
import type { Question, QuestionRecord } from '../types/quiz';

interface QuestionCardProps {
  question: Question;
  indexInSet: number;
  totalInSet: number;
  record?: QuestionRecord;
  instantSingleCheck: boolean;
  isMockMode?: boolean;
  mockSelected?: string[];
  mockSubmitted?: boolean;
  onAnswerEvaluated?: (questionId: number, selected: string[], isCorrect: boolean) => void;
  onMockSelectChange?: (questionId: number, selected: string[]) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  indexInSet,
  totalInSet,
  record,
  instantSingleCheck,
  isMockMode = false,
  mockSelected,
  mockSubmitted = false,
  onAnswerEvaluated,
  onMockSelectChange,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}) => {
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  // Sync state when navigating to a new question
  useEffect(() => {
    setImgError(false);
    setZoomOpen(false);
    if (isMockMode) {
      setSelected(mockSelected ?? []);
      setChecked(mockSubmitted);
    } else {
      // Fresh attempt state so user can answer or re-practice, while still showing historical status in header
      setSelected([]);
      setChecked(false);
    }
  }, [question.id, isMockMode, mockSubmitted]);

  // Keep mock selection synced externally if needed
  useEffect(() => {
    if (isMockMode && mockSelected) {
      setSelected(mockSelected);
    }
  }, [isMockMode, mockSelected]);

  const moduleMeta = MODULE_MAP[question.moduleId];
  const evaluation = checked ? evaluateQuestion(question, selected) : null;

  const commitEvaluation = (nextSel: string[]) => {
    setChecked(true);
    const res = evaluateQuestion(question, nextSel);
    onAnswerEvaluated?.(question.id, nextSel, res.isCorrect);
  };

  const handleSingleClick = (optId: string) => {
    if (checked) return;
    const nextSel = [optId];
    setSelected(nextSel);

    if (isMockMode) {
      onMockSelectChange?.(question.id, nextSel);
      return;
    }

    if (instantSingleCheck) {
      commitEvaluation(nextSel);
    }
  };

  const handleMultiToggle = (optId: string) => {
    if (checked) return;
    const exists = selected.includes(optId);
    let nextSel: string[];
    if (exists) {
      nextSel = selected.filter((id) => id !== optId);
    } else {
      if (
        question.requiredCount &&
        selected.length >= question.requiredCount
      ) {
        // Replace oldest or prevent exceeding exact N; replacing oldest feels smooth, or keep cap
        nextSel = [...selected.slice(1), optId];
      } else {
        nextSel = [...selected, optId];
      }
    }
    setSelected(nextSel);
    if (isMockMode) {
      onMockSelectChange?.(question.id, nextSel);
    }
  };

  const handleMatchingPick = (itemId: string, choiceNum: string) => {
    if (checked) return;
    const filtered = selected.filter((entry) => !entry.startsWith(`${itemId}:`));
    const nextSel = [...filtered, `${itemId}:${choiceNum}`];
    setSelected(nextSel);
    if (isMockMode) {
      onMockSelectChange?.(question.id, nextSel);
    }
  };

  const getMatchingSelectedValue = (itemId: string): string | undefined => {
    const found = selected.find((entry) => entry.startsWith(`${itemId}:`));
    return found ? found.split(':')[1] : undefined;
  };

  const handleResetAttempt = () => {
    if (isMockMode) return;
    setSelected([]);
    setChecked(false);
  };

  const canSubmitCheck = (() => {
    if (checked || isMockMode) return false;
    if (question.type === 'matching') {
      return (question.matchingItems?.length ?? 0) === selected.length;
    }
    return selected.length > 0;
  })();

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
      {/* Unboxed Metadata Header (Zero-Pill Rule) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-medium text-slate-900 tabular-nums">
            Pregunta #{question.id}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {indexInSet + 1} de {totalInSet}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-600 font-medium">{moduleMeta.shortTitle}</span>
          <span aria-hidden="true">·</span>
          <span>{question.instruction}</span>
        </div>

        {!isMockMode && record && (
          <div className="flex items-center gap-2 tabular-nums">
            {record.needsReview ? (
              <span className="inline-flex items-center gap-1 text-red-600 font-medium">
                <XCircle className="w-3.5 h-3.5" />
                Pendiente de repaso ({record.incorrectCount} {record.incorrectCount === 1 ? 'error' : 'errores'})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Dominada ({record.correctCount}/{record.attempts})
              </span>
            )}
          </div>
        )}
      </div>

      {/* Question Prompt */}
      <h2 className="mt-5 text-lg md:text-xl font-semibold text-slate-900 leading-snug text-balance">
        {question.prompt}
      </h2>

      {/* Official PDF Illustration / Photo */}
      {question.image && (
        <div className="mt-5">
          {!imgError ? (
            <div className="inline-block bg-slate-50 border border-slate-200 rounded-lg p-3 max-w-full">
              <div className="relative group">
                <img
                  src={question.image}
                  alt={`Ilustración oficial pregunta ${question.id}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="max-h-64 w-auto rounded object-contain mx-auto"
                />
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-sky-700 transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  Ampliar imagen
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-500">
              Imagen ilustrativa de la pregunta #{question.id} no disponible.
            </div>
          )}
        </div>
      )}

      {/* Matching UI for Q242 */}
      {question.type === 'matching' && question.matchingItems && question.matchingChoices && (
        <div className="mt-6 space-y-3">
          {question.matchingItems.map((item) => {
            const picked = getMatchingSelectedValue(item.id);
            const isItemCorrect = checked && picked === item.correctMatch;
            const isItemWrong = checked && picked !== item.correctMatch;

            return (
              <div
                key={item.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border transition-colors ${
                  isItemCorrect
                    ? 'bg-emerald-50/60 border-emerald-300'
                    : isItemWrong
                    ? 'bg-red-50/60 border-red-300'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-slate-500 uppercase">
                    {item.id})
                  </span>
                  <span className="text-sm md:text-base font-medium text-slate-900">
                    {item.label}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                    {question.matchingChoices!.map((num) => {
                      const active = picked === num;
                      const showCorrectHighlight = checked && item.correctMatch === num;
                      return (
                        <button
                          key={num}
                          type="button"
                          disabled={checked}
                          onClick={() => handleMatchingPick(item.id, num)}
                          className={`w-8 h-8 text-xs font-mono font-semibold rounded-md transition-colors tabular-nums ${
                            showCorrectHighlight
                              ? 'bg-emerald-600 text-white'
                              : active && isItemWrong
                              ? 'bg-red-600 text-white'
                              : active
                              ? 'bg-sky-600 text-white'
                              : 'text-slate-700 hover:bg-white'
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                  {checked && (
                    <span
                      className={`text-xs font-semibold whitespace-nowrap ${
                        isItemCorrect ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {isItemCorrect ? 'Correcta' : `Correcta: ${item.correctMatch}`}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Standard Single / Multiple Options */}
      {question.type !== 'matching' && (
        <div className="mt-6 space-y-2.5">
          {question.type === 'multiple' && !checked && (
            <div className="flex items-center justify-between text-xs text-slate-500 pb-1 tabular-nums">
              <span>
                {question.requiredCount
                  ? `Seleccione exactamente ${question.requiredCount} opciones`
                  : 'Puede haber 1 o más opciones correctas'}
              </span>
              <span className="font-mono">
                {selected.length}
                {question.requiredCount ? ` / ${question.requiredCount}` : ''} seleccionadas
              </span>
            </div>
          )}

          {question.options.map((opt) => {
            const isSelected = selected.includes(opt.id);
            const isCorrectOption = question.correctAnswers.includes(opt.id);

            let cardStyle =
              'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 text-slate-800';
            let statusLabel: React.ReactNode = null;

            if (checked) {
              if (isSelected && isCorrectOption) {
                cardStyle = 'bg-emerald-50/70 border-emerald-400 text-slate-900';
                statusLabel = (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Correcta
                  </span>
                );
              } else if (isSelected && !isCorrectOption) {
                cardStyle = 'bg-red-50/70 border-red-400 text-slate-900';
                statusLabel = (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 shrink-0">
                    <XCircle className="w-4 h-4" />
                    Error
                  </span>
                );
              } else if (!isSelected && isCorrectOption) {
                cardStyle = 'bg-amber-50/70 border-amber-400 text-slate-900';
                statusLabel = (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 shrink-0">
                    <AlertTriangle className="w-4 h-4" />
                    {question.type === 'single' ? 'Respuesta correcta' : 'Faltó marcar'}
                  </span>
                );
              } else {
                cardStyle = 'bg-slate-50/50 border-slate-200 text-slate-500';
              }
            } else if (isSelected) {
              cardStyle = 'bg-sky-50/80 border-sky-500 text-slate-900';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={checked}
                onClick={() =>
                  question.type === 'single'
                    ? handleSingleClick(opt.id)
                    : handleMultiToggle(opt.id)
                }
                className={`w-full text-left flex items-start justify-between gap-4 p-4 rounded-lg border transition-colors min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${cardStyle}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 inline-flex items-center justify-center w-6 h-6 text-xs font-mono font-semibold shrink-0 border ${
                      question.type === 'single' ? 'rounded-full' : 'rounded-md'
                    } ${
                      checked && isSelected && isCorrectOption
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : checked && isSelected && !isCorrectOption
                        ? 'bg-red-600 border-red-600 text-white'
                        : checked && !isSelected && isCorrectOption
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : isSelected
                        ? 'bg-sky-600 border-sky-600 text-white'
                        : 'bg-slate-50 border-slate-300 text-slate-600'
                    }`}
                  >
                    {opt.id.toUpperCase()}
                  </span>
                  <span className="text-sm md:text-[15px] leading-relaxed">{opt.text}</span>
                </div>
                {statusLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Real-Time Self-Assessment Feedback Panel */}
      {checked && evaluation && (
        <div
          className={`mt-6 p-4 md:p-5 rounded-lg border ${
            evaluation.isCorrect
              ? 'bg-emerald-50/50 border-emerald-200'
              : 'bg-red-50/50 border-red-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {evaluation.isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span className="font-semibold text-sm md:text-base text-emerald-900">
                    Respuesta correcta
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <span className="font-semibold text-sm md:text-base text-red-900">
                    Respuesta incorrecta — registrada en Mis Errores
                  </span>
                </>
              )}
            </div>
            <span className="text-xs font-mono font-medium text-slate-700 tabular-nums">
              Pauta oficial:{' '}
              {question.type === 'matching'
                ? question.correctAnswers.join(', ')
                : question.correctAnswers.map((a) => a.toUpperCase()).join(', ')}
            </span>
          </div>

          {!evaluation.isCorrect && question.type === 'multiple' && (
            <p className="mt-2 text-xs text-red-800">
              {evaluation.wrongAnswers.length > 0 && (
                <span>
                  Marcó incorrectamente:{' '}
                  <strong>{evaluation.wrongAnswers.map((w) => w.toUpperCase()).join(', ')}</strong>.{' '}
                </span>
              )}
              {evaluation.missingAnswers.length > 0 && (
                <span>
                  Faltó marcar:{' '}
                  <strong>{evaluation.missingAnswers.map((m) => m.toUpperCase()).join(', ')}</strong>.
                </span>
              )}
            </p>
          )}

          {question.explanation && (
            <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">
              {question.explanation}
            </p>
          )}
        </div>
      )}

      {/* Action Footer */}
      <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Anterior
          </button>

          {!isMockMode && checked && (
            <button
              type="button"
              onClick={handleResetAttempt}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Reintentar
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {!isMockMode && !checked && (question.type !== 'single' || !instantSingleCheck) && (
            <button
              type="button"
              disabled={!canSubmitCheck}
              onClick={() => commitEvaluation(selected)}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors whitespace-nowrap shrink-0"
            >
              Comprobar respuesta
            </button>
          )}

          <button
            type="button"
            disabled={!hasNext}
            onClick={onNext}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              checked && hasNext
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none'
            }`}
          >
            Siguiente
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Image Zoom Modal */}
      {zoomOpen && question.image && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="bg-white rounded-xl p-4 max-w-2xl w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-sm font-semibold text-slate-900">
                Pregunta #{question.id} · Imagen ampliada
              </span>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Cerrar imagen ampliada"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 flex justify-center">
              <img
                src={question.image}
                alt={`Ilustración ampliada pregunta ${question.id}`}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
