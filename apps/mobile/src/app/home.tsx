import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ApiError, getCurrentMonthlyBook } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';

const Accent = {
  ink: '#15181C',
  green: '#4F7D68',
  greenDark: '#315746',
  mint: '#E7F0EA',
  paper: '#F7F1E8',
  paperLine: '#E3D9CA',
  orange: '#B77945',
  orangeSoft: '#F3E4D4',
  border: '#D9DBDF',
  white: '#FFFFFF',
} as const;

export default function HomeScreen() {
  const theme = useTheme();
  const currentBookQuery = useQuery({
    queryKey: ['monthly-book', 'current'],
    queryFn: getCurrentMonthlyBook,
    retry: false,
  });
  const currentBook = currentBookQuery.data;
  const progress = currentBook
    ? currentBook.answeredQuestions / Math.max(currentBook.totalQuestions, 1)
    : 0;

  useEffect(() => {
    if (currentBookQuery.error instanceof ApiError && currentBookQuery.error.status === 401) {
      router.replace('/');
    }
  }, [currentBookQuery.error]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/');
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.topBar}>
            <View>
              <ThemedText type="smallBold" style={styles.brand}>
                asa-asa
              </ThemedText>
              {currentBook ? (
                <ThemedText type="small" themeColor="textSecondary">
                  {currentBook.monthLabel}
                </ThemedText>
              ) : null}
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={handleLogout}
              style={({ pressed }) => [
                styles.logoutButton,
                { borderColor: theme.backgroundSelected },
                pressed && styles.pressed,
              ]}>
              <ThemedText type="smallBold" style={styles.logoutText}>
                로그아웃
              </ThemedText>
            </Pressable>
          </View>

          {currentBookQuery.isLoading ? (
            <View style={[styles.statePanel, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText style={styles.stateTitle}>책 정보를 불러오는 중입니다</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                잠시만 기다려 주세요.
              </ThemedText>
            </View>
          ) : null}

          {currentBookQuery.error && !currentBookQuery.isLoading ? (
            <View style={[styles.statePanel, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText style={styles.stateTitle}>
                {getHomeErrorTitle(currentBookQuery.error)}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {getHomeErrorDescription(currentBookQuery.error)}
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => currentBookQuery.refetch()}
                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
                <ThemedText type="smallBold" style={styles.retryText}>
                  다시 시도
                </ThemedText>
              </Pressable>
            </View>
          ) : null}

          {currentBook ? (
            <>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/book-detail')}
                style={({ pressed }) => [styles.hero, pressed && styles.pressed]}>
                <View style={styles.coverWrap}>
                  <View style={styles.coverShadow} />
                  <View style={styles.cover}>
                    <View style={styles.coverMark} />
                    <ThemedText style={styles.coverTitle}>{currentBook.title}</ThemedText>
                    <View style={styles.coverDivider} />
                    <ThemedText style={styles.coverAuthor}>{currentBook.author}</ThemedText>
                  </View>
                </View>

                <View style={styles.bookInfo}>
                  <View style={styles.statusPill}>
                    <View style={styles.statusDot} />
                    <ThemedText style={styles.statusText}>진행 중</ThemedText>
                  </View>

                  <ThemedText style={styles.title}>{currentBook.title}</ThemedText>
                  <ThemedText style={styles.author} themeColor="textSecondary">
                    {currentBook.author}
                  </ThemedText>
                  <ThemedText style={styles.description} themeColor="textSecondary">
                    {currentBook.description ?? '이번 달 책 소개가 아직 등록되지 않았습니다.'}
                  </ThemedText>
                </View>
              </Pressable>

              <View style={styles.summaryGrid}>
                <View style={[styles.summaryItem, { borderColor: theme.backgroundSelected }]}>
                  <ThemedText style={styles.summaryValue}>
                    {currentBook.meetingDateLabel ?? '미정'}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    다음 모임
                  </ThemedText>
                </View>

                <View style={[styles.summaryItem, { borderColor: theme.backgroundSelected }]}>
                  <ThemedText style={styles.summaryValue}>
                    {currentBook.answeredQuestions}/{currentBook.totalQuestions}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    내 답변
                  </ThemedText>
                </View>
              </View>

              <View style={[styles.progressPanel, { backgroundColor: theme.backgroundElement }]}>
                <View style={styles.progressHeader}>
                  <ThemedText type="smallBold">답변 진행률</ThemedText>
                  <ThemedText type="smallBold" style={styles.progressPercent}>
                    {Math.round(progress * 100)}%
                  </ThemedText>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
                </View>
              </View>

              <View style={styles.sectionHeader}>
                <View>
                  <ThemedText style={styles.sectionTitle}>질문</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    이번 달 질문 {currentBook.totalQuestions}개
                  </ThemedText>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/questions')}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <ThemedText type="smallBold" style={styles.sectionAction}>
                    모두 보기
                  </ThemedText>
                </Pressable>
              </View>

              <View style={styles.questionList}>
                {currentBook.questions.slice(0, 3).map((question) => (
                  <Pressable
                    accessibilityRole="button"
                    key={question.id}
                    onPress={() =>
                      router.push({
                        pathname: '/question-detail',
                        params: { questionId: question.id },
                      })
                    }
                    style={({ pressed }) => [
                      styles.questionItem,
                      { borderColor: theme.backgroundSelected },
                      pressed && styles.pressed,
                    ]}>
                    <View style={styles.questionNumber}>
                      <ThemedText style={styles.questionNumberText}>{question.order}</ThemedText>
                    </View>
                    <View style={styles.questionBody}>
                      <ThemedText style={styles.questionText}>{question.content}</ThemedText>
                      <ThemedText
                        type="smallBold"
                        style={question.answered ? styles.answeredText : styles.pendingText}>
                        {question.answered ? '답변 완료' : '답변 필요'}
                      </ThemedText>
                    </View>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getHomeErrorTitle(error: Error) {
  if (error instanceof ApiError && error.status === 404) {
    return '진행 중인 책이 없습니다';
  }

  return '책 정보를 불러오지 못했습니다';
}

function getHomeErrorDescription(error: Error) {
  if (error instanceof ApiError && error.status === 404) {
    return '관리자가 이번 달 책을 등록하면 이곳에 표시됩니다.';
  }

  return 'API 서버와 로그인 상태를 확인한 뒤 다시 시도해 주세요.';
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  brand: {
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: 0,
  },
  logoutButton: {
    minHeight: 38,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  logoutText: {
    color: Accent.greenDark,
  },
  statePanel: {
    borderRadius: 8,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  stateTitle: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: 800,
    letterSpacing: 0,
  },
  retryButton: {
    alignSelf: 'flex-start',
    minHeight: 38,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    backgroundColor: Accent.mint,
    marginTop: Spacing.two,
  },
  retryText: {
    color: Accent.greenDark,
  },
  hero: {
    gap: Spacing.four,
    paddingTop: Spacing.two,
  },
  coverWrap: {
    height: 214,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverShadow: {
    position: 'absolute',
    width: 164,
    height: 198,
    borderRadius: 8,
    backgroundColor: Accent.green,
    transform: [{ rotate: '-8deg' }, { translateX: -18 }],
    opacity: 0.18,
  },
  cover: {
    width: 168,
    height: 214,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Accent.border,
    backgroundColor: Accent.paper,
    padding: Spacing.three,
    justifyContent: 'space-between',
    shadowColor: Accent.ink,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 5,
  },
  coverMark: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: Accent.orange,
  },
  coverTitle: {
    color: Accent.ink,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: 800,
    letterSpacing: 0,
  },
  coverDivider: {
    height: 1,
    backgroundColor: Accent.paperLine,
  },
  coverAuthor: {
    color: Accent.ink,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: 700,
  },
  bookInfo: {
    gap: Spacing.two,
  },
  statusPill: {
    alignSelf: 'flex-start',
    minHeight: 28,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    backgroundColor: Accent.mint,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Accent.green,
  },
  statusText: {
    color: Accent.greenDark,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: 800,
  },
  title: {
    fontSize: 36,
    lineHeight: 44,
    fontWeight: 800,
    letterSpacing: 0,
  },
  author: {
    fontSize: 17,
    lineHeight: 24,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  summaryItem: {
    flex: 1,
    minHeight: 96,
    borderRadius: 8,
    borderWidth: 1,
    padding: Spacing.three,
    justifyContent: 'space-between',
  },
  summaryValue: {
    fontSize: 18,
    lineHeight: 25,
    fontWeight: 800,
    letterSpacing: 0,
  },
  progressPanel: {
    borderRadius: 8,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressPercent: {
    color: Accent.greenDark,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: Accent.white,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: Accent.green,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  sectionTitle: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: 800,
    letterSpacing: 0,
  },
  sectionAction: {
    color: Accent.greenDark,
  },
  questionList: {
    gap: Spacing.two,
  },
  questionItem: {
    minHeight: 88,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
  },
  questionNumber: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Accent.orangeSoft,
  },
  questionNumberText: {
    color: Accent.orange,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: 800,
  },
  questionBody: {
    flex: 1,
    gap: Spacing.one,
  },
  questionText: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: 700,
  },
  answeredText: {
    color: Accent.greenDark,
  },
  pendingText: {
    color: Accent.orange,
  },
  pressed: {
    opacity: 0.72,
  },
});
