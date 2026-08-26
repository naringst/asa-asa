import { useQuery } from '@tanstack/react-query';

import {
  getCurrentMonthlyBook,
  type CurrentMonthlyBook,
  type CurrentMonthlyBookQuestion,
} from '@/lib/api';

export const currentMonthlyBookQueryKey = ['monthly-book', 'current'] as const;

export function useCurrentMonthlyBook() {
  return useQuery({
    queryKey: currentMonthlyBookQueryKey,
    queryFn: getCurrentMonthlyBook,
    retry: false,
  });
}

export function findQuestion(
  book: CurrentMonthlyBook | undefined,
  questionId: string | string[] | undefined,
): CurrentMonthlyBookQuestion | undefined {
  if (!book) {
    return undefined;
  }

  const id = Array.isArray(questionId) ? questionId[0] : questionId;

  if (!id) {
    return book.questions[0];
  }

  return book.questions.find((question) => question.id === id);
}
