import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ScreenMessage } from '@/components/screen-message';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { currentMonthlyBookQueryKey, useCurrentMonthlyBook } from '@/hooks/use-current-book';
import { useTheme } from '@/hooks/use-theme';
import { ApiError, saveBookReflection } from '@/lib/api';
import { router } from 'expo-router';

const Accent = {
  brand: '#172554',
  red: '#B42318',
  white: '#FFFFFF',
} as const;

type Visibility = 'public' | 'private';

export default function MyBookReflectionScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const bookQuery = useCurrentMonthlyBook();
  const currentBook = bookQuery.data;

  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('public');
  const [hydratedId, setHydratedId] = useState<string | null>(null);

  if (currentBook && hydratedId !== currentBook.id) {
    setContent(currentBook.myReflection ?? '');
    setVisibility(currentBook.myReflectionVisibility ?? 'public');
    setHydratedId(currentBook.id);
  }

  const saveMutation = useMutation({
    mutationFn: () =>
      saveBookReflection({
        monthlyBookId: currentBook!.id,
        content,
        visibility,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: currentMonthlyBookQueryKey });
      router.back();
    },
  });

  const canSave = content.trim().length > 0 && Boolean(currentBook) && !saveMutation.isPending;

  function handleSave() {
    if (!canSave) return;
    saveMutation.mutate();
  }

  const errorMessage =
    saveMutation.error instanceof ApiError
      ? saveMutation.error.message
      : saveMutation.error
        ? '저장에 실패했습니다. 다시 시도해 주세요.'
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
            <ThemedText type="smallBold">내 책 감상</ThemedText>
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
                  <ThemedText style={styles.sectionTitle}>전체 감상</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {content.trim().length}자
                  </ThemedText>
                </View>
                <TextInput
                  multiline
                  onChangeText={setContent}
                  placeholder="이번 달 책을 읽고 남기고 싶은 감상을 적어보세요."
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

              <View style={styles.field}>
                <ThemedText style={styles.sectionTitle}>공개 범위</ThemedText>
                <View style={styles.visibilityGroup}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: visibility === 'public' }}
                    onPress={() => setVisibility('public')}
                    style={[
                      styles.visibilityOption,
                      {
                        backgroundColor: theme.backgroundElement,
                        borderColor: theme.backgroundSelected,
                      },
                      visibility === 'public' && styles.visibilityActive,
                    ]}>
                    <ThemedText
                      style={[
                        styles.visibilityTitle,
                        visibility === 'public' && styles.visibilityTitleActive,
                      ]}>
                      공개
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      다른 멤버가 볼 수 있어요.
                    </ThemedText>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: visibility === 'private' }}
                    onPress={() => setVisibility('private')}
                    style={[
                      styles.visibilityOption,
                      {
                        backgroundColor: theme.backgroundElement,
                        borderColor: theme.backgroundSelected,
                      },
                      visibility === 'private' && styles.visibilityActive,
                    ]}>
                    <ThemedText
                      style={[
                        styles.visibilityTitle,
                        visibility === 'private' && styles.visibilityTitleActive,
                      ]}>
                      비공개
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      나와 관리자만 볼 수 있어요.
                    </ThemedText>
                  </Pressable>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                disabled={!canSave}
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.saveButton,
                  !canSave && styles.saveButtonDisabled,
                  pressed && canSave && styles.pressed,
                ]}>
                <ThemedText style={styles.saveButtonText}>
                  {saveMutation.isPending ? '저장 중...' : '저장'}
                </ThemedText>
              </Pressable>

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
    minHeight: 260,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  visibilityGroup: {
    gap: Spacing.two,
  },
  visibilityOption: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  visibilityActive: {
    borderColor: Accent.brand,
  },
  visibilityTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 800,
  },
  visibilityTitleActive: {
    color: Accent.brand,
  },
  saveButton: {
    minHeight: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Accent.brand,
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
