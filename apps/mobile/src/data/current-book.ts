export type CurrentQuestion = {
  id: string;
  order: number;
  content: string;
  answered: boolean;
  myAnswer?: string;
};

export type PublicAnswer = {
  id: string;
  nickname: string;
  content: string;
  createdAt: string;
};

export const currentBook = {
  monthLabel: '2026년 8월의 책',
  title: '우리는 여전히 삶을 사랑하는가',
  author: '에리히 프롬',
  meetingDate: '미정',
  description:
    '현대인이 삶을 사랑하는 능력을 잃어가는 이유를 살피고, 살아 있음의 감각을 회복하는 길을 묻는 책입니다.',
  totalQuestions: 3,
  answeredQuestions: 0,
  questions: [
    {
      id: 'q1',
      order: 1,
      content: '프롬이 말하는 “삶을 사랑하는 능력”은 무엇이라고 느꼈나요?',
      answered: false,
    },
    {
      id: 'q2',
      order: 2,
      content: '나는 언제 삶을 사랑한다고 느끼고, 언제 삶에 무관심해지나요?',
      answered: false,
    },
    {
      id: 'q3',
      order: 3,
      content: '이 책을 읽고 내 일상에서 바꾸고 싶은 태도나 습관이 생겼나요?',
      answered: false,
    },
  ],
  publicAnswers: {
    q1: [],
    q2: [],
    q3: [],
  } satisfies Record<string, PublicAnswer[]>,
};

export function getQuestionById(questionId: string | string[] | undefined) {
  const id = Array.isArray(questionId) ? questionId[0] : questionId;

  return currentBook.questions.find((question) => question.id === id) ?? currentBook.questions[0];
}
