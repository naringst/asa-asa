import { Injectable, NotFoundException } from '@nestjs/common';
import { AnswerVisibility, MonthlyBookStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { CurrentMonthlyBookResponse } from './monthly-book.types';

@Injectable()
export class MonthlyBookService {
  constructor(private readonly prisma: PrismaService) {}

  async getCurrentMonthlyBook(
    userId: string,
  ): Promise<CurrentMonthlyBookResponse> {
    const monthlyBook = await this.prisma.monthlyBook.findFirst({
      where: { status: MonthlyBookStatus.ACTIVE },
      orderBy: [{ year: 'desc' }, { month: 'desc' }, { createdAt: 'desc' }],
      include: {
        questions: {
          orderBy: { displayOrder: 'asc' },
          include: {
            answers: {
              where: { userId },
              take: 1,
            },
          },
        },
      },
    });

    if (!monthlyBook) {
      throw new NotFoundException('No active monthly book found');
    }

    const questions = monthlyBook.questions.map((question) => {
      const myAnswer = question.answers[0];

      return {
        id: question.id,
        order: question.displayOrder,
        content: question.content,
        answered: Boolean(myAnswer),
        myAnswer: myAnswer?.content ?? null,
        myAnswerVisibility: this.mapAnswerVisibility(
          myAnswer?.visibility ?? null,
        ),
      };
    });

    return {
      id: monthlyBook.id,
      title: monthlyBook.title,
      author: monthlyBook.author,
      coverImageUrl: monthlyBook.coverImageUrl,
      description: monthlyBook.description,
      year: monthlyBook.year,
      month: monthlyBook.month,
      monthLabel: `${monthlyBook.year}년 ${monthlyBook.month}월의 책`,
      meetingDate: monthlyBook.meetingDate?.toISOString() ?? null,
      meetingDateLabel: monthlyBook.meetingDate
        ? this.formatMeetingDate(monthlyBook.meetingDate)
        : null,
      totalQuestions: questions.length,
      answeredQuestions: questions.filter((question) => question.answered)
        .length,
      questions,
    };
  }

  private mapAnswerVisibility(
    visibility: AnswerVisibility | null,
  ): 'public' | 'private' | null {
    if (visibility === AnswerVisibility.PUBLIC) {
      return 'public';
    }

    if (visibility === AnswerVisibility.PRIVATE) {
      return 'private';
    }

    return null;
  }

  private formatMeetingDate(date: Date) {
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
}
