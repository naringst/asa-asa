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
  brand: '#172554',
  greenDark: '#172554',
  mint: '#E8EEF8',
  orange: '#172554',
} as const;

export default function AllAnswersScreen() {
  const theme = useTheme();
  const { questionId } = useLocalSearchParams<{ questionId?: string }>();
  const bookQuery = useCurrentMonthlyBook();
  const question = findQuestion(bookQuery.data, questionId);

  const publicAnswersQuery = useQuery({
    queryKey: ['public-answers', question?.id],
    queryFn: () => getPublicAnswers(question!.id),
    enabled: Boolean(question?.id),
  });
  const publicAnswers = publicAnswersQuery.data ?? [];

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
            <ThemedText type="smallBold">전체 답변</ThemedText>
            <View style={styles.topBarSpacer} />
          </View>

          {bookQuery.isLoading ? <ScreenMessage title="질문을 불러오는 중입니다" /> : null}

          {!bookQuery.isLoading && !question ? (
            <ScreenMessage
              title="질문을 찾을 수 없습니다"
              description="목록에서 다시 선택해 주세요."
            />
          ) : null}

          {question ? (
            <>
              <View
                style={[
                  styles.questionPanel,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.backgroundSelected,
                  },
                ]}>
                <ThemedText type="smallBold" style={styles.questionIndex}>
                  질문 {question.order}
                </ThemedText>
                <ThemedText style={styles.questionText}>{question.content}</ThemedText>
              </View>

              <View style={styles.sectionHeader}>
                <View>
                  <ThemedText style={styles.sectionTitle}>공개 답변</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {publicAnswersQuery.isLoading
                      ? '공개 답변을 불러오는 중입니다'
                      : `멤버들이 공개한 답변 ${publicAnswers.length}개`}
                  </ThemedText>
                </View>
              </View>

              {publicAnswers.length > 0 ? (
                <View style={styles.answerList}>
                  {publicAnswers.map((answer) => (
                    <View
                      key={answer.id}
                      style={[
                        styles.answerItem,
                        {
                          backgroundColor: theme.backgroundElement,
                          borderColor: theme.backgroundSelected,
                        },
                      ]}>
                      <View style={styles.answerHeader}>
                        <View style={styles.avatar}>
                          <ThemedText style={styles.avatarText}>
                            {answer.nickname.slice(0, 1)}
                          </ThemedText>
                        </View>
                        <View style={styles.answerMeta}>
                          <ThemedText style={styles.nickname}>{answer.nickname}</ThemedText>
                          <ThemedText type="small" themeColor="textSecondary">
                            {answer.createdAtLabel}
                          </ThemedText>
                        </View>
                      </View>
                      <ThemedText style={styles.answerText}>{answer.content}</ThemedText>
                    </View>
                  ))}
                </View>
              ) : !publicAnswersQuery.isLoading ? (
                <View
                  style={[
                    styles.emptyState,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                    },
                  ]}>
                  <ThemedText style={styles.emptyTitle}>아직 공개 답변이 없어요</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    내가 먼저 답변을 공개하면 다른 멤버도 읽을 수 있어요.
                  </ThemedText>
                </View>
              ) : null}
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
    gap: Spacing.two,
  },
  questionIndex: {
    color: Accent.orange,
  },
  questionText: {
    fontSize: 23,
    lineHeight: 31,
    fontWeight: 800,
    letterSpacing: 0,
  },
  sectionHeader: {
    gap: Spacing.one,
  },
  sectionTitle: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: 800,
    letterSpacing: 0,
  },
  answerList: {
    gap: Spacing.three,
  },
  answerItem: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  answerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Accent.mint,
  },
  avatarText: {
    color: Accent.greenDark,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 800,
  },
  answerMeta: {
    flex: 1,
  },
  nickname: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 800,
  },
  answerText: {
    fontSize: 16,
    lineHeight: 25,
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
