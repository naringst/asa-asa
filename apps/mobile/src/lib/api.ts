import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { supabase } from './supabase';

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';
const ApiTimeoutMs = 8000;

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
  questions: CurrentMonthlyBookQuestion[];
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function getCurrentMonthlyBook() {
  return apiFetch<CurrentMonthlyBook>('/monthly-book/current');
}

async function apiFetch<T>(path: string): Promise<T> {
  const apiUrl = getApiUrl();

  if (!apiUrl) {
    throw new ApiError('API URL is not configured', 0);
  }

  const {
    data: { session },
  } = await withTimeout(supabase.auth.getSession(), 'Auth session request timed out');

  if (!session?.access_token) {
    throw new ApiError('Missing auth session', 401);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), ApiTimeoutMs);

  let response: Response;

  try {
    response = await fetch(`${apiUrl}${path}`, {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('API request timed out', 0);
    }

    throw new ApiError('API request failed', 0);
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new ApiError(await getErrorMessage(response), response.status);
  }

  return response.json() as Promise<T>;
}

async function getErrorMessage(response: Response) {
  try {
    const body = (await response.json()) as { message?: string };

    return body.message ?? 'API request failed';
  } catch {
    return 'API request failed';
  }
}

function getApiUrl() {
  if (Platform.OS === 'web' || !configuredApiUrl.includes('localhost')) {
    return configuredApiUrl;
  }

  const host = Constants.expoConfig?.hostUri?.split(':')[0];

  if (!host) {
    return configuredApiUrl;
  }

  return configuredApiUrl.replace('localhost', host);
}

async function withTimeout<T>(promise: Promise<T>, timeoutMessage: string) {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new ApiError(timeoutMessage, 0));
        }, ApiTimeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}
