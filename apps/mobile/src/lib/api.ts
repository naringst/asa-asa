import { supabase } from './supabase';

const RequestTimeoutMs = 8000;

export type CurrentMonthlyBookQuestion = {
  id: string;
  order: number;
  content: string;
  answered: boolean;
  myAnswer: string | null;
  myAnswerVisibility: 'public' | 'private' | null;
};

export type CurrentMonthlyBook = {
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
  questions: CurrentMonthlyBookQuestion[];
};

export type MonthlyBookSummary = {
  id: string;
  title: string;
  author: string;
  coverImageUrl: string | null;
  year: number;
  month: number;
  monthLabel: string;
  isActive: boolean;
};

export type PublicAnswer = {
  id: string;
  nickname: string;
  content: string;
  createdAt: string;
  createdAtLabel: string;
};

export type PublicBookReflection = {
  id: string;
  nickname: string;
  content: string;
  createdAt: string;
  createdAtLabel: string;
};

export type SaveAnswerInput = {
  questionId: string;
  content: string;
  visibility: 'public' | 'private';
};

export type SaveBookReflectionInput = {
  monthlyBookId: string;
  content: string;
  visibility: 'public' | 'private';
};

export type SaveMeetingNoteInput = {
  monthlyBookId: string;
  content: string;
};

export type GrantMeetingNoteEditorInput = {
  monthlyBookId: string;
  email: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

type MonthlyBookRow = {
  id: string;
  title: string;
  author: string;
  cover_image_url: string | null;
  description: string | null;
  year: number;
  month: number;
  meeting_date: string | null;
  book_reflections: BookReflectionRow[] | null;
  meeting_notes: MeetingNoteRow[] | null;
  questions: QuestionRow[] | null;
};

type QuestionRow = {
  id: string;
  content: string;
  display_order: number;
  answers: AnswerRow[] | null;
};

type AnswerRow = {
  content: string;
  visibility: 'public' | 'private' | null;
};

type BookReflectionRow = {
  content: string;
  visibility: 'public' | 'private' | null;
};

type MeetingNoteRow = {
  content: string;
  updated_at: string;
};

type GrantMeetingNoteEditorRow = {
  id: string;
  email: string;
  nickname: string;
};

type PublicAnswerRow = {
  id: string;
  content: string;
  created_at: string;
  nickname: string;
};

async function requireUserId(): Promise<string> {
  const {
    data: { session },
  } = await withTimeout(supabase.auth.getSession(), 'Auth session request timed out');

  if (!session?.user?.id) {
    throw new ApiError('Missing auth session', 401);
  }

  return session.user.id;
}

export async function getMonthlyBook(bookId?: string): Promise<CurrentMonthlyBook> {
  const userId = await requireUserId();

  // Scope nested user-owned embeds so each question/book comes back with at most
  // one answer/reflection from the caller.
  let query = supabase
    .from('monthly_books')
    .select(
      `id, title, author, cover_image_url, description, year, month, meeting_date,
       book_reflections ( content, visibility ),
       meeting_notes ( content, updated_at ),
       questions ( id, content, display_order, answers ( content, visibility ) )`,
    )
    .eq('book_reflections.user_id', userId)
    .eq('questions.answers.user_id', userId);

  query = bookId ? query.eq('id', bookId) : query.eq('status', 'active');

  const request = query
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .order('created_at', { ascending: false })
    .order('display_order', { ascending: true, referencedTable: 'questions' })
    .limit(1)
    .maybeSingle<MonthlyBookRow>();

  const { data, error } = await withTimeout(request, 'Book request timed out');

  if (error) {
    throw new ApiError(error.message || 'Failed to load monthly book', 500);
  }

  if (!data) {
    throw new ApiError('No active monthly book found', 404);
  }

  const canManageMeetingNote = await canManageCurrentMeetingNote(data.id);
  const canGrantMeetingNoteEditor = await isCurrentUserAdmin();

  return mapMonthlyBook(data, canManageMeetingNote, canGrantMeetingNoteEditor);
}

export async function listMonthlyBooks(): Promise<MonthlyBookSummary[]> {
  await requireUserId();

  const { data, error } = await withTimeout(
    supabase
      .from('monthly_books')
      .select('id, title, author, cover_image_url, year, month, status')
      .order('year', { ascending: false })
      .order('month', { ascending: false })
      .order('created_at', { ascending: false }),
    'Book list request timed out',
  );

  if (error) {
    throw new ApiError(error.message || 'Failed to load book list', 500);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    author: row.author,
    coverImageUrl: row.cover_image_url,
    year: row.year,
    month: row.month,
    monthLabel: `${row.year}년 ${row.month}월의 책`,
    isActive: row.status === 'active',
  }));
}

export async function saveAnswer(input: SaveAnswerInput): Promise<void> {
  const userId = await requireUserId();

  const content = input.content.trim();

  if (!content) {
    throw new ApiError('Answer content is empty', 400);
  }

  const { error } = await withTimeout(
    supabase.from('answers').upsert(
      {
        question_id: input.questionId,
        user_id: userId,
        content,
        visibility: input.visibility,
        // `answers.updated_at` is NOT NULL with no DB default (Prisma normally
        // sets it in app code), so we must supply it on direct writes.
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'question_id,user_id' },
    ),
    'Save request timed out',
  );

  if (error) {
    throw new ApiError(error.message || 'Failed to save answer', 500);
  }
}

export async function saveBookReflection(input: SaveBookReflectionInput): Promise<void> {
  const userId = await requireUserId();

  const content = input.content.trim();

  if (!content) {
    throw new ApiError('Reflection content is empty', 400);
  }

  const { error } = await withTimeout(
    supabase.from('book_reflections').upsert(
      {
        monthly_book_id: input.monthlyBookId,
        user_id: userId,
        content,
        visibility: input.visibility,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'monthly_book_id,user_id' },
    ),
    'Save request timed out',
  );

  if (error) {
    throw new ApiError(error.message || 'Failed to save reflection', 500);
  }
}

export async function saveMeetingNote(input: SaveMeetingNoteInput): Promise<void> {
  const userId = await requireUserId();

  const content = input.content.trim();

  if (!content) {
    throw new ApiError('Meeting note content is empty', 400);
  }

  const { error } = await withTimeout(
    supabase.from('meeting_notes').upsert(
      {
        monthly_book_id: input.monthlyBookId,
        created_by: userId,
        content,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'monthly_book_id' },
    ),
    'Save request timed out',
  );

  if (error) {
    throw new ApiError(error.message || 'Failed to save meeting note', 500);
  }
}

export async function grantMeetingNoteEditor(
  input: GrantMeetingNoteEditorInput,
): Promise<GrantMeetingNoteEditorRow> {
  await requireUserId();

  const email = input.email.trim();

  if (!email) {
    throw new ApiError('Email is empty', 400);
  }

  const { data, error } = await withTimeout(
    supabase
      .rpc('grant_meeting_note_editor', {
        p_monthly_book_id: input.monthlyBookId,
        p_email: email,
      })
      .single<GrantMeetingNoteEditorRow>(),
    'Grant request timed out',
  );

  if (error) {
    throw new ApiError(error.message || 'Failed to grant editor permission', 500);
  }

  return data;
}

export async function getPublicAnswers(questionId: string): Promise<PublicAnswer[]> {
  await requireUserId();

  const { data, error } = await withTimeout(
    supabase.rpc('get_public_answers', { p_question_id: questionId }),
    'Public answers request timed out',
  );

  if (error) {
    throw new ApiError(error.message || 'Failed to load answers', 500);
  }

  return ((data ?? []) as PublicAnswerRow[]).map((row) => ({
    id: row.id,
    nickname: row.nickname,
    content: row.content,
    createdAt: row.created_at,
    createdAtLabel: formatAnswerDate(new Date(row.created_at)),
  }));
}

export async function getPublicBookReflections(
  monthlyBookId: string,
): Promise<PublicBookReflection[]> {
  await requireUserId();

  const { data, error } = await withTimeout(
    supabase.rpc('get_public_book_reflections', { p_monthly_book_id: monthlyBookId }),
    'Public reflections request timed out',
  );

  if (error) {
    throw new ApiError(error.message || 'Failed to load reflections', 500);
  }

  return ((data ?? []) as PublicAnswerRow[]).map((row) => ({
    id: row.id,
    nickname: row.nickname,
    content: row.content,
    createdAt: row.created_at,
    createdAtLabel: formatAnswerDate(new Date(row.created_at)),
  }));
}

async function canManageCurrentMeetingNote(monthlyBookId: string): Promise<boolean> {
  const { data, error } = await withTimeout(
    supabase.rpc('can_manage_meeting_note', { p_monthly_book_id: monthlyBookId }),
    'Permission request timed out',
  );

  if (error) {
    return false;
  }

  return data === true;
}

async function isCurrentUserAdmin(): Promise<boolean> {
  const { data, error } = await withTimeout(
    supabase.rpc('is_current_user_admin'),
    'Permission request timed out',
  );

  if (error) {
    return false;
  }

  return data === true;
}

function mapMonthlyBook(
  row: MonthlyBookRow,
  canManageMeetingNote: boolean,
  canGrantMeetingNoteEditor: boolean,
): CurrentMonthlyBook {
  const questions = (row.questions ?? [])
    .slice()
    .sort((a, b) => a.display_order - b.display_order)
    .map((question) => {
      const myAnswer = question.answers?.[0];

      return {
        id: question.id,
        order: question.display_order,
        content: question.content,
        answered: Boolean(myAnswer),
        myAnswer: myAnswer?.content ?? null,
        myAnswerVisibility: mapAnswerVisibility(myAnswer?.visibility ?? null),
      };
    });

  const meetingDate = row.meeting_date ? new Date(row.meeting_date) : null;
  const myReflection = row.book_reflections?.[0];
  const meetingNote = row.meeting_notes?.[0];
  const meetingNoteUpdatedAt = meetingNote?.updated_at ? new Date(meetingNote.updated_at) : null;

  return {
    id: row.id,
    title: row.title,
    author: row.author,
    coverImageUrl: row.cover_image_url,
    description: row.description,
    year: row.year,
    month: row.month,
    monthLabel: `${row.year}년 ${row.month}월의 책`,
    meetingDate: meetingDate ? meetingDate.toISOString() : null,
    meetingDateLabel: meetingDate ? formatMeetingDate(meetingDate) : null,
    totalQuestions: questions.length,
    answeredQuestions: questions.filter((question) => question.answered).length,
    myReflection: myReflection?.content ?? null,
    myReflectionVisibility: mapAnswerVisibility(myReflection?.visibility ?? null),
    meetingNote: meetingNote?.content ?? null,
    meetingNoteUpdatedAt: meetingNoteUpdatedAt ? meetingNoteUpdatedAt.toISOString() : null,
    meetingNoteUpdatedAtLabel: meetingNoteUpdatedAt ? formatAnswerDate(meetingNoteUpdatedAt) : null,
    canManageMeetingNote,
    canGrantMeetingNoteEditor,
    questions,
  };
}

function mapAnswerVisibility(
  visibility: 'public' | 'private' | null,
): 'public' | 'private' | null {
  if (visibility === 'public' || visibility === 'private') {
    return visibility;
  }

  return null;
}

function formatMeetingDate(date: Date) {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Seoul',
  }).format(date);
}

function formatAnswerDate(date: Date) {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Seoul',
  }).format(date);
}

async function withTimeout<T>(promise: PromiseLike<T>, timeoutMessage: string) {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new ApiError(timeoutMessage, 0));
        }, RequestTimeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}
