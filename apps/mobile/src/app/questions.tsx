import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenMessage } from '@/components/screen-message';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useCurrentMonthlyBook } from '@/hooks/use-current-book';
import { useTheme } from '@/hooks/use-theme';
import { router } from 'expo-router';

const Accent = {
  brand: '#172554',
  greenDark: '#172554',
  orange: '#172554',
  orangeSoft: '#EEF2FF',
} as const;

export default function QuestionsScreen() {
  const theme = useTheme();
  const bookQuery = useCurrentMonthlyBook();
  const currentBook = bookQuery.data;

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
            <ThemedText type="smallBold">질문 목록</ThemedText>
            <View style={styles.topBarSpacer} />
          </View>

          {bookQuery.isLoading ? <ScreenMessage title="질문을 불러오는 중입니다" /> : null}

          {!bookQuery.isLoading && !currentBook ? (
            <ScreenMessage
              title="진행 중인 책이 없습니다"
              description="관리자가 이번 달 책을 등록하면 질문이 표시됩니다."
            />
          ) : null}

          {currentBook ? (
            <>
              <View style={styles.header}>
                <ThemedText type="smallBold" style={styles.monthLabel}>
                  {currentBook.monthLabel}
                </ThemedText>
                <ThemedText style={styles.title}>이번 달 질문</ThemedText>
                <ThemedText style={styles.description} themeColor="textSecondary">
                  질문을 선택해서 내 답변을 작성하거나 다른 멤버들의 공개 답변을 볼 수 있어요.
                </ThemedText>
              </View>

              <View
                style={[
                  styles.questionList,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.backgroundSelected,
                  },
                ]}>
                {currentBook.questions.map((question) => (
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
  header: {
    gap: Spacing.two,
  },
  monthLabel: {
    color: Accent.brand,
  },
  title: {
    fontSize: 31,
    lineHeight: 38,
    fontWeight: 800,
    letterSpacing: 0,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  questionList: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  questionItem: {
    minHeight: 96,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
  },
  questionNumber: {
    width: 36,
    height: 36,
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
