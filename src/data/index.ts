import { QUESTIONS_PART_1 } from './questionsPart1';
import { QUESTIONS_PART_2 } from './questionsPart2';
import { QUESTIONS_PART_3 } from './questionsPart3';
import type { ModuleId, Question } from '../types/quiz';

export const ALL_QUESTIONS: Question[] = [
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
  ...QUESTIONS_PART_3,
].sort((a, b) => a.id - b.id);

export const QUESTION_BY_ID: Record<number, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export function getQuestionsByModule(moduleId: ModuleId): Question[] {
  return ALL_QUESTIONS.filter((q) => q.moduleId === moduleId);
}

/**
 * Evaluates a user's selection against the official Page 76 answer key.
 * For matching questions (Q242), selections are encoded as ['a:3', 'b:5', 'c:1', 'd:4'] or matched directly.
 */
export function evaluateQuestion(question: Question, selected: string[]): {
  isCorrect: boolean;
  missingAnswers: string[];
  wrongAnswers: string[];
  matchedCorrectCount: number;
} {
  if (question.type === 'matching' && question.matchingItems) {
    const selectedMap = new Map<string, string>();
    for (const entry of selected) {
      const [itemId, choice] = entry.split(':');
      if (itemId && choice) {
        selectedMap.set(itemId, choice);
      }
    }
    const missingAnswers: string[] = [];
    const wrongAnswers: string[] = [];
    let matchedCorrectCount = 0;

    for (const item of question.matchingItems) {
      const userChoice = selectedMap.get(item.id);
      if (!userChoice) {
        missingAnswers.push(`${item.id}${item.correctMatch}`);
      } else if (userChoice === item.correctMatch) {
        matchedCorrectCount += 1;
      } else {
        wrongAnswers.push(`${item.id}:${userChoice}`);
      }
    }

    const isCorrect =
      matchedCorrectCount === question.matchingItems.length &&
      wrongAnswers.length === 0 &&
      missingAnswers.length === 0;

    return { isCorrect, missingAnswers, wrongAnswers, matchedCorrectCount };
  }

  const normalizedSelected = Array.from(new Set(selected)).sort();
  const normalizedCorrect = Array.from(new Set(question.correctAnswers)).sort();

  const missingAnswers = normalizedCorrect.filter((c) => !normalizedSelected.includes(c));
  const wrongAnswers = normalizedSelected.filter((s) => !normalizedCorrect.includes(s));
  const isCorrect = missingAnswers.length === 0 && wrongAnswers.length === 0;
  const matchedCorrectCount = normalizedSelected.filter((s) => normalizedCorrect.includes(s)).length;

  return { isCorrect, missingAnswers, wrongAnswers, matchedCorrectCount };
}
