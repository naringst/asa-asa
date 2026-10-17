import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCover } from '@/components/book-cover';
import { ScreenMessage } from '@/components/screen-message';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useCurrentMonthlyBook } from '@/hooks/use-current-book';
import { useTheme } from '@/hooks/use-theme';
import { router } from 'expo-router';

const Accent = {
  ink: '#15181C',
  brand: '#172554',
  green: '#172554',
  greenDark: '#172554',
  paper: '#F7F1E8',
  paperLine: '#E3D9CA',
  orange: '#172554',
  orangeSoft: '#EEF2FF',
  border: '#D9DBDF',
  white: '#FFFFFF',
} as const;

export default function BookDetailScreen() {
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
            <ThemedText type="smallBold">책 상세</ThemedText>
            <View style={styles.topBarSpacer} />
          </View>

          {bookQuery.isLoading ? <ScreenMessage title="책 정보를 불러오는 중입니다" /> : null}

          {!bookQuery.isLoading && !currentBook ? (
            <ScreenMessage
              title="진행 중인 책이 없습니다"
              description="관리자가 이번 달 책을 등록하면 이곳에 표시됩니다."
            />
          ) : null}

          {currentBook ? (
            <>
              <View
                style={[
                  styles.hero,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.backgroundSelected,
                  },
                ]}>
                <View style={styles.coverWrap}>
                  <BookCover title={currentBook.title} imageUrl={currentBook.coverImageUrl} width={168} />
                </View>

                <View style={styles.bookInfo}>
                  <ThemedText type="smallBold" style={styles.monthLabel}>
                    {currentBook.monthLabel}
                  </ThemedText>
                  <ThemedText style={styles.title}>{currentBook.title}</ThemedText>
                  <ThemedText style={styles.author} themeColor="textSecondary">
                    {currentBook.author}
                  </ThemedText>
                  <ThemedText style={styles.description} themeColor="textSecondary">
                    {currentBook.description ?? '이번 달 책 소개가 아직 등록되지 않았습니다.'}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.metaGrid}>
                <View
                  style={[
                    styles.metaItem,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                    },
                  ]}>
                  <ThemedText style={styles.metaValue}>
                    {currentBook.meetingDateLabel ?? '미정'}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    모임 일정
                  </ThemedText>
                </View>
                <View
                  style={[
                    styles.metaItem,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                    },
                  ]}>
                  <ThemedText style={styles.metaValue}>{currentBook.totalQuestions}개</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    질문
                  </ThemedText>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/questions')}
                style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                <ThemedText style={styles.primaryButtonText}>질문 보러가기</ThemedText>
              </Pressable>

              <View
                style={[
                  styles.reflectionPanel,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.backgroundSelected,
                  },
                ]}>
                <View style={styles.reflectionHeader}>
                  <View style={styles.reflectionTitleWrap}>
                    <ThemedText style={styles.sectionTitle}>이번 달 책 감상</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      질문과 별개로 책 전체에 대한 생각을 남겨보세요
                    </ThemedText>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/my-book-reflection')}
                    style={({ pressed }) => [
                      styles.secondaryButton,
                      { borderColor: theme.backgroundSelected },
                      pressed && styles.pressed,
                    ]}>
                    <ThemedText type="smallBold" style={styles.secondaryButtonText}>
                      {currentBook.myReflection ? '수정' : '작성'}
                    </ThemedText>
                  </Pressable>
                </View>

                {currentBook.myReflection ? (
                  <View style={styles.reflectionPreview}>
                    <ThemedText style={styles.reflectionText}>{currentBook.myReflection}</ThemedText>
                    <ThemedText type="smallBold" style={styles.visibilityText}>
                      {currentBook.myReflectionVisibility === 'private' ? '비공개' : '공개'}
                    </ThemedText>
                  </View>
                ) : (
                  <ThemedText type="small" themeColor="textSecondary">
                    아직 전체 감상을 작성하지 않았어요.
                  </ThemedText>
                )}

                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/all-book-reflections')}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    styles.allReflectionsButton,
                    { borderColor: theme.backgroundSelected },
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText type="smallBold" style={styles.secondaryButtonText}>
                    모두의 감상 보기
                  </ThemedText>
                </Pressable>
              </View>

              <View style={styles.sectionHeader}>
                <ThemedText style={styles.sectionTitle}>질문 미리보기</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  답변할 질문을 선택하세요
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

              {currentBook.meetingNote || currentBook.canManageMeetingNote ? (
                <View
                  style={[
                    styles.reflectionPanel,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                    },
                  ]}>
                  <View style={styles.reflectionHeader}>
                    <View style={styles.reflectionTitleWrap}>
                      <ThemedText style={styles.sectionTitle}>이번 모임 정리</ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        모두가 함께 확인하는 모임 기록이에요
                      </ThemedText>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => router.push('/meeting-note')}
                      style={({ pressed }) => [
                        styles.secondaryButton,
                        { borderColor: theme.backgroundSelected },
                        pressed && styles.pressed,
                      ]}>
                      <ThemedText type="smallBold" style={styles.secondaryButtonText}>
                        보기
                      </ThemedText>
                    </Pressable>
                  </View>

                  {currentBook.meetingNote ? (
                    <ThemedText style={styles.reflectionText} numberOfLines={4}>
                      {currentBook.meetingNote}
                    </ThemedText>
                  ) : (
                    <ThemedText type="small" themeColor="textSecondary">
                      아직 정리된 모임 내용이 없어요.
                    </ThemedText>
                  )}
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
  hero: {
    gap: Spacing.four,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
  },
  coverWrap: {
    height: 274,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookInfo: {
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
  author: {
    fontSize: 17,
    lineHeight: 24,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  metaItem: {
    flex: 1,
    minHeight: 96,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    justifyContent: 'space-between',
  },
  metaValue: {
    fontSize: 18,
    lineHeight: 25,
    fontWeight: 800,
    letterSpacing: 0,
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
  reflectionPanel: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  reflectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  reflectionTitleWrap: {
    flex: 1,
    gap: Spacing.one,
  },
  secondaryButton: {
    minHeight: 38,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  secondaryButtonText: {
    color: Accent.brand,
  },
  allReflectionsButton: {
    alignSelf: 'stretch',
  },
  reflectionPreview: {
    gap: Spacing.two,
  },
  reflectionText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  visibilityText: {
    color: Accent.brand,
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
  questionList: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  questionItem: {
    minHeight: 88,
    borderBottomWidth: StyleSheet.hairlineWidth,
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
