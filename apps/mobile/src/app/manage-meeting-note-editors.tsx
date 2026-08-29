import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ScreenMessage } from '@/components/screen-message';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { currentMonthlyBookQueryKey, useCurrentMonthlyBook } from '@/hooks/use-current-book';
import { useTheme } from '@/hooks/use-theme';
import { ApiError, grantMeetingNoteEditor } from '@/lib/api';
import { router } from 'expo-router';

const Accent = {
  brand: '#172554',
  green: '#166534',
  red: '#B42318',
  white: '#FFFFFF',
} as const;

export default function ManageMeetingNoteEditorsScreen() {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const bookQuery = useCurrentMonthlyBook();
  const currentBook = bookQuery.data;
  const [email, setEmail] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const grantMutation = useMutation({
    mutationFn: () =>
      grantMeetingNoteEditor({
        monthlyBookId: currentBook!.id,
        email,
      }),
    onSuccess: async (profile) => {
      setSuccessMessage(`${profile.nickname}님에게 편집 권한을 부여했습니다.`);
      setEmail('');
      await queryClient.invalidateQueries({ queryKey: currentMonthlyBookQueryKey });
    },
  });

  const canGrant =
    email.trim().length > 0 &&
    Boolean(currentBook?.canGrantMeetingNoteEditor) &&
    !grantMutation.isPending;

  function handleGrant() {
    if (!canGrant) return;
    setSuccessMessage('');
    grantMutation.mutate();
  }

  const errorMessage =
    grantMutation.error instanceof ApiError
      ? grantMutation.error.message
      : grantMutation.error
        ? '권한 부여에 실패했습니다. 이메일과 어드민 권한을 확인해 주세요.'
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
            <ThemedText type="smallBold">편집 권한</ThemedText>
            <View style={styles.topBarSpacer} />
          </View>

          {bookQuery.isLoading ? <ScreenMessage title="권한 정보를 불러오는 중입니다" /> : null}

          {currentBook && !currentBook.canGrantMeetingNoteEditor ? (
            <ScreenMessage
              title="어드민 권한이 필요합니다"
              description="모임 정리 편집 권한은 어드민만 부여할 수 있어요."
            />
          ) : null}

          {currentBook?.canGrantMeetingNoteEditor ? (
            <>
              <View
                style={[
                  styles.panel,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.backgroundSelected,
                  },
                ]}>
                <ThemedText type="smallBold" style={styles.monthLabel}>
                  {currentBook.monthLabel}
                </ThemedText>
                <ThemedText style={styles.title}>모임 정리 편집 권한 부여</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  멤버 이메일을 입력하면 해당 멤버도 이번 모임 정리를 수정할 수 있어요.
                </ThemedText>
              </View>

              <View style={styles.field}>
                <ThemedText style={styles.sectionTitle}>멤버 이메일</ThemedText>
                <TextInput
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  inputMode="email"
                  onChangeText={setEmail}
                  placeholder="member@example.com"
                  placeholderTextColor={theme.textSecondary}
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                      color: theme.text,
                    },
                  ]}
                  value={email}
                />
              </View>

              <Pressable
                accessibilityRole="button"
                disabled={!canGrant}
                onPress={handleGrant}
                style={({ pressed }) => [
                  styles.grantButton,
                  !canGrant && styles.grantButtonDisabled,
                  pressed && canGrant && styles.pressed,
                ]}>
                <ThemedText style={styles.grantButtonText}>
                  {grantMutation.isPending ? '부여 중...' : '권한 부여'}
                </ThemedText>
              </Pressable>

              {successMessage ? (
                <ThemedText type="small" style={styles.successText}>
                  {successMessage}
                </ThemedText>
              ) : null}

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
  panel: {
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
  field: {
    gap: Spacing.three,
  },
  sectionTitle: {
    fontSize: 22,
    lineHeight: 29,
    fontWeight: 800,
    letterSpacing: 0,
  },
  input: {
    minHeight: 52,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 500,
  },
  grantButton: {
    minHeight: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Accent.brand,
  },
  grantButtonDisabled: {
    opacity: 0.42,
  },
  grantButtonText: {
    color: Accent.white,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 800,
  },
  successText: {
    color: Accent.green,
    textAlign: 'center',
  },
  errorText: {
    color: Accent.red,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});
