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
  white: '#FFFFFF',
} as const;

export default function MeetingNoteScreen() {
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
            <ThemedText type="smallBold">이번 모임 정리</ThemedText>
            <View style={styles.topBarSpacer} />
          </View>

          {bookQuery.isLoading ? <ScreenMessage title="모임 정리를 불러오는 중입니다" /> : null}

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
                  styles.bookPanel,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.backgroundSelected,
                  },
                ]}>
                <ThemedText type="smallBold" style={styles.monthLabel}>
                  {currentBook.monthLabel}
                </ThemedText>
                <ThemedText style={styles.title}>{currentBook.title}</ThemedText>
                <ThemedText style={styles.author} themeColor="textSecondary">
                  {currentBook.author}
                </ThemedText>
              </View>

              <View
                style={[
                  styles.notePanel,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.backgroundSelected,
                  },
                ]}>
                <View style={styles.noteHeader}>
                  <View style={styles.noteTitleWrap}>
                    <ThemedText style={styles.sectionTitle}>모임 내용 정리</ThemedText>
                    {currentBook.meetingNoteUpdatedAtLabel ? (
                      <ThemedText type="small" themeColor="textSecondary">
                        마지막 수정 {currentBook.meetingNoteUpdatedAtLabel}
                      </ThemedText>
                    ) : null}
                  </View>

                  {currentBook.canManageMeetingNote ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => router.push('/edit-meeting-note')}
                      style={({ pressed }) => [
                        styles.editButton,
                        currentBook.meetingNote ? styles.editButtonOutline : styles.editButtonFilled,
                        pressed && styles.pressed,
                      ]}>
                      <ThemedText
                        type="smallBold"
                        style={
                          currentBook.meetingNote
                            ? styles.editButtonOutlineText
                            : styles.editButtonFilledText
                        }>
                        {currentBook.meetingNote ? '수정' : '작성'}
                      </ThemedText>
                    </Pressable>
                  ) : null}
                </View>

                {currentBook.meetingNote ? (
                  <ThemedText style={styles.noteText}>{currentBook.meetingNote}</ThemedText>
                ) : (
                  <View style={styles.emptyWrap}>
                    <ThemedText style={styles.emptyTitle}>아직 정리된 내용이 없어요</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      어드민이 이번 모임 내용을 정리하면 모든 멤버가 볼 수 있어요.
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
  bookPanel: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  monthLabel: {
    color: Accent.brand,
  },
  title: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: 800,
    letterSpacing: 0,
  },
  author: {
    fontSize: 16,
    lineHeight: 24,
  },
  notePanel: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.four,
    gap: Spacing.four,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  noteTitleWrap: {
    flex: 1,
    gap: Spacing.one,
  },
  sectionTitle: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: 800,
    letterSpacing: 0,
  },
  editButton: {
    minHeight: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  editButtonFilled: {
    backgroundColor: Accent.brand,
  },
  editButtonOutline: {
    borderWidth: 1,
    borderColor: Accent.brand,
  },
  editButtonFilledText: {
    color: Accent.white,
  },
  editButtonOutlineText: {
    color: Accent.brand,
  },
  noteText: {
    fontSize: 16,
    lineHeight: 25,
    fontWeight: 500,
  },
  emptyWrap: {
    gap: Spacing.one,
  },
  emptyTitle: {
    fontSize: 18,
    lineHeight: 25,
    fontWeight: 800,
    letterSpacing: 0,
  },
  pressed: {
    opacity: 0.72,
  },
});
