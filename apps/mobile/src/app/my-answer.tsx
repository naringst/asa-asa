import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ScreenMessage } from '@/components/screen-message';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import {
  currentMonthlyBookQueryKey,
  findQuestion,
  useCurrentMonthlyBook,
} from '@/hooks/use-current-book';
import { useTheme } from '@/hooks/use-theme';
import { ApiError, saveAnswer } from '@/lib/api';
import { router, useLocalSearchParams } from 'expo-router';

const Accent = {
  ink: '#15181C',
  brand: '#172554',
  green: '#172554',
  greenDark: '#172554',
  orange: '#172554',
  red: '#B42318',
  white: '#FFFFFF',
} as const;

type Visibility = 'public' | 'private';

export default function MyAnswerScreen() {
  const theme = useTheme();
  const { questionId } = useLocalSearchParams<{ questionId?: string }>();
  const queryClient = useQueryClient();
  const bookQuery = useCurrentMonthlyBook();
  const question = findQuestion(bookQuery.data, questionId);

  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('public');
  const [hydratedId, setHydratedId] = useState<string | null>(null);

  // Seed the form from the loaded answer once, adjusting state during render
  // (React's recommended alternative to a setState-in-effect).
  if (question && hydratedId !== question.id) {
    setContent(question.myAnswer ?? '');
    setVisibility(question.myAnswerVisibility ?? 'public');
    setHydratedId(question.id);
  }

  const saveMutation = useMutation({
    mutationFn: () =>
      saveAnswer({ questionId: question!.id, content, visibility }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: currentMonthlyBookQueryKey });
      if (question) {
        await queryClient.invalidateQueries({ queryKey: ['public-answers', question.id] });
      }
      router.back();
    },
  });

  const canSave = content.trim().length > 0 && Boolean(question) && !saveMutation.isPending;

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
            <ThemedText type="smallBold">내 답변</ThemedText>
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

              <View style={styles.field}>
                <View style={styles.fieldHeader}>
                  <ThemedText style={styles.sectionTitle}>답변</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {content.trim().length}자
                  </ThemedText>
                </View>
                <TextInput
                  multiline
                  onChangeText={setContent}
                  placeholder="이 질문에 대한 생각을 적어보세요."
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
                  {saveMutation.isPending ? '저장 중…' : '저장'}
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
    minHeight: 220,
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
