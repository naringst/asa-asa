import { MonthlyBookStatus, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const BookSeed = {
  title: '우리는 여전히 삶을 사랑하는가',
  author: '에리히 프롬',
  description:
    '에리히 프롬의 미발표 유작을 라이너 풍크가 엮은 책. 현대인이 삶을 사랑하는 능력을 잃어가는 이유를 살피고, 살아 있음의 감각을 회복하는 길을 묻는다.',
  year: 2026,
  month: 8,
  meetingDate: null,
  questions: [
    '프롬이 말하는 “삶을 사랑하는 능력”은 무엇이라고 느꼈나요?',
    '나는 언제 삶을 사랑한다고 느끼고, 언제 삶에 무관심해지나요?',
    '이 책을 읽고 내 일상에서 바꾸고 싶은 태도나 습관이 생겼나요?',
  ],
};

async function main() {
  const creator = await prisma.profile.findFirst({
    orderBy: { createdAt: 'asc' },
  });

  if (!creator) {
    throw new Error('No profile found. Sign up or log in once before seeding monthly book data.');
  }

  const monthlyBook = await prisma.$transaction(async (tx) => {
    await tx.monthlyBook.updateMany({
      where: { status: MonthlyBookStatus.ACTIVE },
      data: { status: MonthlyBookStatus.ARCHIVED },
    });

    const existingBook = await tx.monthlyBook.findFirst({
      where: {
        title: BookSeed.title,
        year: BookSeed.year,
        month: BookSeed.month,
      },
    });

    const book = existingBook
      ? await tx.monthlyBook.update({
          where: { id: existingBook.id },
          data: {
            author: BookSeed.author,
            description: BookSeed.description,
            meetingDate: BookSeed.meetingDate,
            status: MonthlyBookStatus.ACTIVE,
            createdBy: creator.id,
          },
        })
      : await tx.monthlyBook.create({
          data: {
            title: BookSeed.title,
            author: BookSeed.author,
            description: BookSeed.description,
            year: BookSeed.year,
            month: BookSeed.month,
            meetingDate: BookSeed.meetingDate,
            status: MonthlyBookStatus.ACTIVE,
            createdBy: creator.id,
          },
        });

    await tx.question.deleteMany({
      where: { monthlyBookId: book.id },
    });

    await tx.question.createMany({
      data: BookSeed.questions.map((content, index) => ({
        monthlyBookId: book.id,
        content,
        displayOrder: index + 1,
        createdBy: creator.id,
      })),
    });

    return book;
  });

  console.log(
    JSON.stringify(
      {
        id: monthlyBook.id,
        title: monthlyBook.title,
        author: monthlyBook.author,
        year: monthlyBook.year,
        month: monthlyBook.month,
        status: monthlyBook.status,
        questions: BookSeed.questions.length,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
