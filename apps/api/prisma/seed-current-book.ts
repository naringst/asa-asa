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
    '나는 삶을 사랑하고 있는가?\n프롬이 말하는 ‘삶을 사랑한다’는 것은 단순히 행복하거나 긍정적으로 사는 것과는 다르다. 그는 삶에 대한 적극적인 관심, 성장하려는 태도, 생명력이 있는 상태를 삶을 사랑하는 것으로 본다.\n그렇다면 나는 지금 내 삶을 ‘사랑하고 있다’고 말할 수 있을까? 내가 그렇게 느끼거나 느끼지 못하게 만드는 가장 큰 요인은 무엇일까?',
    '내가 원하는 것 vs 사회가 원하게 만든 것\n프롬은 현대인이 자신의 욕망이라고 생각하는 것조차 사회가 만들어낸 욕망일 수 있다고 말한다. 우리는 좋은 직장, 돈, 성공, 인정, 안정 등을 원하지만 그것이 정말 내가 원하는 것인지 구분하기 어려울 때가 있다.\n지금 내가 중요하다고 생각하는 것들 중에서, ‘내가 진짜 원하는 것’과 ‘사회적으로 원해야 한다고 배운 것’은 각각 무엇일까?',
    '나를 사랑하지 못하면서 타인을 사랑할 수 있을까?\n프롬은 사랑을 특정 대상에게 느끼는 감정이 아니라, 세상과 자신을 대하는 근본적인 긍정의 태도로 본다. 따라서 자기 자신에 대한 사랑과 타인에 대한 사랑은 서로 분리된 것이 아니라고 말한다.\n나는 나 자신을 충분히 사랑하지 못하면서도 다른 사람을 진심으로 사랑할 수 있다고 생각하는가?',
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
