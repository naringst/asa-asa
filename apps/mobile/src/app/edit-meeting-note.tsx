import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ScreenMessage } from '@/components/screen-message';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { currentMonthlyBookQueryKey, useCurrentMonthlyBook } from '@/hooks/use-current-book';
import { useTheme } from '@/hooks/use-theme';
import { ApiError, saveMeetingNote } from '@/lib/api';
import { router } from 'expo-router';

const Accent = {
  brand: '#172554',
  red: '#B42318',
  white: '#FFFFFF',
} as const;

export default function EditMeetingNoteScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const bookQuery = useCurrentMonthlyBook();
  const currentBook = bookQuery.data;

  const [content, setContent] = useState('');
  const [hydratedId, setHydratedId] = useState<string | null>(null);

  if (currentBook && hydratedId !== currentBook.id) {
    setContent(currentBook.meetingNote ?? '');
    setHydratedId(currentBook.id);
  }

  const saveMutation = useMutation({
    mutationFn: () =>
      saveMeetingNote({
        monthlyBookId: currentBook!.id,
        content,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: currentMonthlyBookQueryKey });
      router.back();
    },
  });

  const canSave =
    content.trim().length > 0 &&
    Boolean(currentBook?.canManageMeetingNote) &&
    !saveMutation.isPending;

  function handleSave() {
    if (!canSave) return;
    saveMutation.mutate();
  }

  const errorMessage =
    saveMutation.error instanceof ApiError
      ? saveMutation.error.message
      : saveMutation.error
        ? '저장에 실패했습니다. 권한을 확인해 주세요.'
        : '';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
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
            <ThemedText type="smallBold">모임 정리 작성</ThemedText>
            <View style={styles.topBarSpacer} />
          </View>

          {bookQuery.isLoading ? <ScreenMessage title="모임 정보를 불러오는 중입니다" /> : null}

          {!bookQuery.isLoading && !currentBook ? (
            <ScreenMessage
              title="진행 중인 책이 없습니다"
              description="관리자가 이번 달 책을 등록하면 이곳에 표시됩니다."
            />
          ) : null}

          {currentBook && !currentBook.canManageMeetingNote ? (
            <ScreenMessage
              title="수정 권한이 없습니다"
              description="어드민이 권한을 부여한 멤버만 모임 정리를 작성할 수 있어요."
            />
          ) : null}

          {currentBook?.canManageMeetingNote ? (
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
                <ThemedText style={styles.bookTitle}>{currentBook.title}</ThemedText>
                <ThemedText style={styles.author} themeColor="textSecondary">
                  {currentBook.author}
                </ThemedText>
              </View>

              <View style={styles.field}>
                <View style={styles.fieldHeader}>
                  <ThemedText style={styles.sectionTitle}>모임 내용 정리</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {content.trim().length}자
                  </ThemedText>
                </View>
                <TextInput
                  multiline
                  onChangeText={setContent}
                  placeholder="이번 모임에서 나눈 이야기, 결정된 내용, 다음 모임까지 참고할 내용을 정리하세요."
                  placeholderTextColor={theme.textSecondary}
                  style={[
                    styles.editor,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                      color: theme.text,
                    },
                  ]}
                  textAlignVertical="top"
                  value={content}
                />
              </View>

              <View style={styles.actionRow}>
                {currentBook.canGrantMeetingNoteEditor ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/manage-meeting-note-editors')}
                    style={({ pressed }) => [
                      styles.secondaryButton,
                      { borderColor: theme.backgroundSelected },
                      pressed && styles.pressed,
                    ]}>
                    <ThemedText type="smallBold" style={styles.secondaryButtonText}>
                      편집 권한 부여
                    </ThemedText>
                  </Pressable>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  disabled={!canSave}
                  onPress={handleSave}
                  style={({ pressed }) => [
                    styles.saveButton,
                    !currentBook.canGrantMeetingNoteEditor && styles.saveButtonWide,
                    !canSave && styles.saveButtonDisabled,
                    pressed && canSave && styles.pressed,
                  ]}>
                  <ThemedText style={styles.saveButtonText}>
                    {saveMutation.isPending ? '저장 중...' : '저장'}
                  </ThemedText>
                </Pressable>
              </View>

              {errorMessage ? (
                <ThemedText type="small" style={styles.errorText}>
                  {errorMessage}
                </ThemedText>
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
  bookPanel: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  monthLabel: {
    color: Accent.brand,
  },
  bookTitle: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: 800,
    letterSpacing: 0,
  },
  author: {
    fontSize: 16,
    lineHeight: 24,
  },
  field: {
    gap: Spacing.three,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 22,
    lineHeight: 29,
    fontWeight: 800,
    letterSpacing: 0,
  },
  editor: {
    minHeight: 320,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 56,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  secondaryButtonText: {
    color: Accent.brand,
  },
  saveButton: {
    flex: 1,
    minHeight: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Accent.brand,
  },
  saveButtonWide: {
    flex: 1,
  },
  saveButtonDisabled: {
    opacity: 0.42,
  },
  saveButtonText: {
    color: Accent.white,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 800,
  },
  errorText: {
    color: Accent.red,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});
