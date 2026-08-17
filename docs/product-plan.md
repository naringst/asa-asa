# Product Plan

## Product Goal

`asa-asa` is a private mobile app for our book club.

The MVP helps members check the current monthly book, read discussion questions, write their own answers, and view answers that other members chose to share.

## MVP Scope

### Core User Flow

```txt
Login
  -> Home: current monthly book
  -> Book detail
  -> Question list
  -> Question detail
  -> Write my answer or view all public answers
```

### Member Features

- Log in.
- View the current monthly book.
- Open the monthly book detail page.
- View questions for the monthly book.
- Write and edit my answer for each question.
- Set my answer visibility to public or private.
- View other members' public answers for each question.

### Admin Features

- Set and edit the current monthly book.
- Add, edit, and delete questions for the monthly book.
- View all answers, including private answers.

## Screens

### Login

- Email-based login through Supabase Auth.
- Social login can be added later if needed.

### Home

- Shows the current monthly book.
- Shows title, author, cover image, and meeting date.
- Shows answer progress for the current book.

### Book Detail

- Shows book information.
- Shows the question list.
- Shows whether I already answered each question.

### Question Detail

- Shows the question.
- Provides two primary actions:
  - Write my answer.
  - View all answers.

### My Answer

- Shows the selected question.
- Provides an answer editor.
- Provides a public/private visibility toggle.
- Saves my answer.

### All Answers

- Shows the selected question.
- Shows public answers from other members.
- Does not show private answers to regular members.

### Admin

- Manage the current monthly book.
- Manage questions.
- Review submitted answers.

## Roles and Permissions

### Admin

- Can manage monthly books.
- Can manage questions.
- Can view all answers.
- Can manage members later if needed.

### Member

- Can view the current monthly book.
- Can view questions.
- Can write and edit only their own answers.
- Can choose whether their own answer is public or private.
- Can view public answers from other members.

## Out of Scope for MVP

- Public book club discovery.
- Multiple book clubs.
- Payments.
- Chat.
- Push notifications.
- Book search API integration.
- Recommendations.
- Reviews and ratings.
- Realtime collaboration.

## Later Ideas

- Multiple book clubs.
- Book history archive.
- Push reminder before meeting day.
- Comment threads on public answers.
- Book search integration.
- Meeting notes.
- Attendance tracking.
