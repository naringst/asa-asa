import { useQuery } from '@tanstack/react-query';

import {
  getMonthlyBook,
  type CurrentMonthlyBook,
  type CurrentMonthlyBookQuestion,
} from '@/lib/api';

// Prefix key: invalidating this clears both the active book and any book
// opened by id from the home list.
export const currentMonthlyBookQueryKey = ['monthly-book'] as const;

// The book stack (detail → questions → answers → notes) all renders whichever
// book was tapped on home. Screens below book-detail have no route param for
// it, so the selection lives here instead of in the URL.
let selectedBookId: string | null = null;

export function setSelectedMonthlyBookId(bookId: string | null) {
  selectedBookId = bookId;
}

export function useCurrentMonthlyBook() {
  return useQuery({
    queryKey: [...currentMonthlyBookQueryKey, selectedBookId ?? 'current'],
    queryFn: () => getMonthlyBook(selectedBookId ?? undefined),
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
