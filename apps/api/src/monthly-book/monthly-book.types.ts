export type CurrentMonthlyBookQuestionResponse = {
  id: string;
  order: number;
  content: string;
  answered: boolean;
  myAnswer: string | null;
  myAnswerVisibility: 'public' | 'private' | null;
};

export type CurrentMonthlyBookResponse = {
  id: string;
  title: string;
  author: string;
  coverImageUrl: string | null;
  description: string | null;
  year: number;
  month: number;
  monthLabel: string;
  meetingDate: string | null;
  meetingDateLabel: string | null;
  totalQuestions: number;
  answeredQuestions: number;
  myReflection: string | null;
  myReflectionVisibility: 'public' | 'private' | null;
  meetingNote: string | null;
  meetingNoteUpdatedAt: string | null;
  meetingNoteUpdatedAtLabel: string | null;
  canManageMeetingNote: boolean;
  canGrantMeetingNoteEditor: boolean;
  questions: CurrentMonthlyBookQuestionResponse[];
};
