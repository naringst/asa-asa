import { MonthlyBookStatus, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const BookSeed = {
  title: '모순',
  author: '양귀자',
  coverImageUrl: 'https://image.aladin.co.kr/product/2584/37/cover500/s392131969_1.jpg',
  description:
    '스물다섯 살 안진진이 서로 다른 삶을 약속하는 두 남자 사이에서 선택의 기로에 서는 이야기. 쌍둥이인 어머니와 이모의 엇갈린 인생을 지켜보며, 삶의 행복과 불행이 얼마나 모순적으로 얽혀 있는지를 그린다.',
  year: 2026,
  month: 12,
  meetingDate: null,
  questions: [
    '진진은 나영규와의 결혼으로 무엇을 얻고 싶었을까?\n진진은 김장우에게 마음이 끌리면서도 결국 나영규와 결혼하기로 한다.\n- 진진이 그 선택으로 가장 얻고 싶었던 것은 무엇이었을까?\n- 그렇게 생각하게 된 장면은 어디였을까?\n- 반대로 진진이 그 선택으로 포기한 것은 무엇이었을까?',
    '우리는 행복을 선택하는 걸까, 불행을 피하는 걸까?\n진진은 서로 다른 삶을 약속하는 두 남자 사이에서 선택의 기로에 놓인다. 김장우와의 삶이 행복을 좇는 선택이라면, 나영규와의 삶은 불행해질 가능성을 줄이는 선택에 가깝다.\n- 인생에서 중요한 선택을 할 때 나는 무엇을 기준으로 삼을까?\n- 경제적 안정, 사랑, 자유, 가족, 사회적 인정 중 나에게 가장 중요한 것은 무엇일까?\n- 지금까지 내가 내린 선택들은 김장우와 나영규 중 누구의 방식에 더 가까웠을까?',
    '책 제목인 ‘모순’을 딱 한 장면에 붙인다면, 어느 장면을 고를까?\n《모순》에는 서로 어긋나는 마음이 동시에 존재하는 장면이 곳곳에 등장한다. 각자 ‘모순’이라는 제목이 가장 잘 어울린다고 느낀 장면을 하나씩 골라 보자.\n- 그 장면에서 어떤 두 마음이나 믿음이 함께 존재한다고 느꼈을까?\n- 우리 삶에도 그런 모순의 순간이 있었을까?',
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
            coverImageUrl: BookSeed.coverImageUrl,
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
            coverImageUrl: BookSeed.coverImageUrl,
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
