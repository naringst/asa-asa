import { useQuery } from '@tanstack/react-query';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenMessage } from '@/components/screen-message';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { findQuestion, useCurrentMonthlyBook } from '@/hooks/use-current-book';
import { useTheme } from '@/hooks/use-theme';
import { getPublicAnswers } from '@/lib/api';
import { router, useLocalSearchParams } from 'expo-router';

const Accent = {
  ink: '#15181C',
  brand: '#172554',
  greenDark: '#172554',
  mint: '#E8EEF8',
  orange: '#172554',
  orangeSoft: '#EEF2FF',
  white: '#FFFFFF',
} as const;

export default function QuestionDetailScreen() {
  const theme = useTheme();
  const { questionId } = useLocalSearchParams<{ questionId?: string }>();
  const bookQuery = useCurrentMonthlyBook();
  const currentBook = bookQuery.data;
  const question = findQuestion(currentBook, questionId);

  const publicAnswersQuery = useQuery({
    queryKey: ['public-answers', question?.id],
    queryFn: () => getPublicAnswers(question!.id),
    enabled: Boolean(question?.id),
  });
  const publicAnswerCount = publicAnswersQuery.data?.length ?? 0;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.topBar}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.back()}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <ThemedText type="smallBold" style={styles.backText}>
                이전
              </ThemedText>
            </Pressable>
            <ThemedText type="smallBold">질문 상세</ThemedText>
            <View style={styles.topBarSpacer} />
          </View>

          {bookQuery.isLoading ? <ScreenMessage title="질문을 불러오는 중입니다" /> : null}

          {!bookQuery.isLoading && !question ? (
            <ScreenMessage
              title="질문을 찾을 수 없습니다"
              description="목록에서 다시 선택해 주세요."
            />
          ) : null}

          {currentBook && question ? (
            <>
              <View
                style={[
                  styles.questionPanel,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.backgroundSelected,
                  },
                ]}>
                <View style={styles.questionNumber}>
                  <ThemedText style={styles.questionNumberText}>{question.order}</ThemedText>
                </View>
                <ThemedText style={styles.questionText}>{question.content}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {currentBook.title} · {currentBook.author}
                </ThemedText>
              </View>

              <View style={styles.actionGroup}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({ pathname: '/my-answer', params: { questionId: question.id } })
                  }
                  style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                  <ThemedText style={styles.primaryButtonText}>
                    {question.answered ? '내 답변 수정' : '내 답변 쓰기'}
                  </ThemedText>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({ pathname: '/all-answers', params: { questionId: question.id } })
                  }
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    { borderColor: theme.backgroundSelected },
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText style={styles.secondaryButtonText}>
                    전체 답변 보기 · {publicAnswerCount}
                  </ThemedText>
                </Pressable>
              </View>

              <View style={styles.section}>
                <ThemedText style={styles.sectionTitle}>내 답변</ThemedText>
                {question.myAnswer ? (
                  <View
                    style={[
                      styles.answerPreview,
                      {
                        backgroundColor: theme.backgroundElement,
                        borderColor: theme.backgroundSelected,
                      },
                    ]}>
                    <ThemedText style={styles.answerText}>{question.myAnswer}</ThemedText>
                    <ThemedText type="smallBold" style={styles.visibilityText}>
                      {question.myAnswerVisibility === 'private' ? '비공개' : '공개'}
                    </ThemedText>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.emptyState,
                      {
                        backgroundColor: theme.backgroundElement,
                        borderColor: theme.backgroundSelected,
                      },
                    ]}>
                    <ThemedText style={styles.emptyTitle}>아직 답변하지 않았어요</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      짧게라도 먼저 적어두면 모임 전에 생각을 이어가기 좋아요.
                    </ThemedText>
                  </View>
                )}
              </View>
            </>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  topBar: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    minHeight: 38,
    justifyContent: 'center',
  },
  backText: {
    color: Accent.brand,
  },
  topBarSpacer: {
    width: 30,
  },
  questionPanel: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  questionNumber: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Accent.orangeSoft,
  },
  questionNumberText: {
    color: Accent.orange,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 800,
  },
  questionText: {
    fontSize: 25,
    lineHeight: 33,
    fontWeight: 800,
    letterSpacing: 0,
  },
  actionGroup: {
    gap: Spacing.two,
  },
  primaryButton: {
    minHeight: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Accent.brand,
  },
  primaryButtonText: {
    color: Accent.white,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 800,
  },
  secondaryButton: {
    minHeight: 54,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: Accent.brand,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 800,
  },
  section: {
    gap: Spacing.three,
  },
  sectionTitle: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: 800,
    letterSpacing: 0,
  },
  answerPreview: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  answerText: {
    fontSize: 16,
    lineHeight: 25,
  },
  visibilityText: {
    color: Accent.greenDark,
    alignSelf: 'flex-start',
    backgroundColor: Accent.mint,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: 6,
  },
  emptyState: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  emptyTitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: 800,
  },
  pressed: {
    opacity: 0.72,
  },
});
