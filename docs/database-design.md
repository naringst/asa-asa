# Database Design

## Overview

The MVP uses Supabase Postgres as the primary database.

Supabase Auth owns authentication users. The app stores domain-specific user data in `profiles`, linked to `auth.users.id`.

The mobile app should access domain data through the NestJS API. NestJS uses Prisma to read and write Supabase Postgres.

Note: Supabase Auth tables live in the `auth` schema. When implementing migrations, verify whether the `profiles.id -> auth.users.id` foreign key should be managed by Prisma migrations or by a separate SQL migration.

## Entity Relationship

```txt
auth.users
  1 -> 1 profiles

profiles
  1 -> N answers
  1 -> N questions created by admin

monthly_books
  1 -> N questions

questions
  1 -> N answers
```

## Tables

### profiles

Stores app-specific user information.

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key. References `auth.users.id`. |
| `email` | `text` | yes | Copied from Supabase Auth for display/admin use. |
| `nickname` | `text` | yes | Display name in answer lists. |
| `role` | `user_role` | yes | `admin` or `member`. |
| `created_at` | `timestamptz` | yes | Defaults to `now()`. |
| `updated_at` | `timestamptz` | yes | Updated on profile changes. |

### monthly_books

Stores each monthly selected book.

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key. |
| `title` | `text` | yes | Book title. |
| `author` | `text` | yes | Book author. |
| `cover_image_url` | `text` | no | Supabase Storage URL or external image URL. |
| `description` | `text` | no | Optional book description or memo. |
| `year` | `integer` | yes | Selection year. |
| `month` | `integer` | yes | Selection month, 1-12. |
| `meeting_date` | `timestamptz` | no | Book club meeting date. |
| `status` | `monthly_book_status` | yes | `active` or `archived`. |
| `created_by` | `uuid` | yes | References `profiles.id`. |
| `created_at` | `timestamptz` | yes | Defaults to `now()`. |
| `updated_at` | `timestamptz` | yes | Updated on book changes. |

Rules:

- Only one monthly book should have `status = 'active'`.
- Admins can create and update monthly books.
- Members can read the active monthly book.

### questions

Stores admin-created questions for a monthly book.

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key. |
| `monthly_book_id` | `uuid` | yes | References `monthly_books.id`. |
| `content` | `text` | yes | Question text. |
| `display_order` | `integer` | yes | Sort order within a monthly book. |
| `created_by` | `uuid` | yes | References `profiles.id`. |
| `created_at` | `timestamptz` | yes | Defaults to `now()`. |
| `updated_at` | `timestamptz` | yes | Updated on question changes. |

Rules:

- Admins can create, update, and delete questions.
- Members can read questions for the active monthly book.

### answers

Stores each member's answer to a question.

| Column | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | yes | Primary key. |
| `question_id` | `uuid` | yes | References `questions.id`. |
| `user_id` | `uuid` | yes | References `profiles.id`. |
| `content` | `text` | yes | Answer body. |
| `visibility` | `answer_visibility` | yes | `public` or `private`. |
| `created_at` | `timestamptz` | yes | Defaults to `now()`. |
| `updated_at` | `timestamptz` | yes | Updated on answer changes. |

Rules:

- A member can have only one answer per question.
- Members can create and update only their own answers.
- Members can view public answers from other members.
- Members can view their own private answers.
- Admins can view all answers.

## Enums

### user_role

```sql
create type user_role as enum ('admin', 'member');
```

### monthly_book_status

```sql
create type monthly_book_status as enum ('active', 'archived');
```

### answer_visibility

```sql
create type answer_visibility as enum ('public', 'private');
```

## Constraints and Indexes

Recommended constraints:

- `profiles.id` references `auth.users(id)`.
- `monthly_books.created_by` references `profiles(id)`.
- `questions.monthly_book_id` references `monthly_books(id)` with cascade delete.
- `questions.created_by` references `profiles(id)`.
- `answers.question_id` references `questions(id)` with cascade delete.
- `answers.user_id` references `profiles(id)`.
- `answers` has a unique constraint on `question_id, user_id`.
- `monthly_books.month` is between 1 and 12.
- `questions.display_order` is unique per `monthly_book_id`.

Recommended indexes:

- `monthly_books(status)`.
- `monthly_books(year, month)`.
- `questions(monthly_book_id, display_order)`.
- `answers(question_id)`.
- `answers(user_id)`.
- `answers(question_id, visibility)`.

For the single active monthly book rule, use a partial unique index:

```sql
create unique index monthly_books_one_active_idx
on monthly_books (status)
where status = 'active';
```

## Initial API Mapping

| Feature | API |
| --- | --- |
| Current monthly book | `GET /monthly-book/current` |
| Current book questions | `GET /monthly-book/current/questions` |
| Question detail | `GET /questions/:questionId` |
| My answer | `GET /questions/:questionId/my-answer` |
| Save my answer | `PUT /questions/:questionId/my-answer` |
| Public answers | `GET /questions/:questionId/public-answers` |
| Admin book create/update | `POST /admin/monthly-book`, `PUT /admin/monthly-book/:id` |
| Admin question create/update/delete | `POST /admin/monthly-book/:id/questions`, `PUT /admin/questions/:questionId`, `DELETE /admin/questions/:questionId` |

## Prisma Model Draft

```prisma
enum UserRole {
  admin
  member
}

enum MonthlyBookStatus {
  active
  archived
}

enum AnswerVisibility {
  public
  private
}

model Profile {
  id        String   @id @db.Uuid
  email     String
  nickname  String
  role      UserRole @default(member)
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz

  monthlyBooks MonthlyBook[] @relation("MonthlyBookCreator")
  questions    Question[]    @relation("QuestionCreator")
  answers      Answer[]

  @@map("profiles")
}

model MonthlyBook {
  id            String            @id @default(uuid()) @db.Uuid
  title         String
  author        String
  coverImageUrl String?           @map("cover_image_url")
  description   String?
  year          Int
  month         Int
  meetingDate   DateTime?         @map("meeting_date") @db.Timestamptz
  status        MonthlyBookStatus @default(active)
  createdBy     String            @map("created_by") @db.Uuid
  createdAt     DateTime          @default(now()) @map("created_at") @db.Timestamptz
  updatedAt     DateTime          @updatedAt @map("updated_at") @db.Timestamptz

  creator   Profile    @relation("MonthlyBookCreator", fields: [createdBy], references: [id])
  questions Question[]

  @@index([status])
  @@index([year, month])
  @@map("monthly_books")
}

model Question {
  id            String   @id @default(uuid()) @db.Uuid
  monthlyBookId String   @map("monthly_book_id") @db.Uuid
  content       String
  displayOrder  Int      @map("display_order")
  createdBy     String   @map("created_by") @db.Uuid
  createdAt     DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt     DateTime @updatedAt @map("updated_at") @db.Timestamptz

  monthlyBook MonthlyBook @relation(fields: [monthlyBookId], references: [id], onDelete: Cascade)
  creator     Profile     @relation("QuestionCreator", fields: [createdBy], references: [id])
  answers     Answer[]

  @@unique([monthlyBookId, displayOrder])
  @@index([monthlyBookId, displayOrder])
  @@map("questions")
}

model Answer {
  id         String           @id @default(uuid()) @db.Uuid
  questionId String           @map("question_id") @db.Uuid
  userId     String           @map("user_id") @db.Uuid
  content    String
  visibility AnswerVisibility @default(private)
  createdAt  DateTime         @default(now()) @map("created_at") @db.Timestamptz
  updatedAt  DateTime         @updatedAt @map("updated_at") @db.Timestamptz

  question Question @relation(fields: [questionId], references: [id], onDelete: Cascade)
  user     Profile  @relation(fields: [userId], references: [id])

  @@unique([questionId, userId])
  @@index([questionId])
  @@index([userId])
  @@index([questionId, visibility])
  @@map("answers")
}
```
