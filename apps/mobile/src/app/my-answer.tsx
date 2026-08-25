import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { getQuestionById } from '@/data/current-book';
import { useTheme } from '@/hooks/use-theme';
import { router, useLocalSearchParams } from 'expo-router';

const Accent = {
  ink: '#15181C',
  brand: '#172554',
  green: '#172554',
  greenDark: '#172554',
  orange: '#172554',
  white: '#FFFFFF',
} as const;

type Visibility = 'public' | 'private';

export default function MyAnswerScreen() {
  const theme = useTheme();
  const { questionId } = useLocalSearchParams<{ questionId?: string }>();
  const question = getQuestionById(questionId);
  const [content, setContent] = useState(question.myAnswer ?? '');
  const [visibility, setVisibility] = useState<Visibility>('public');
  const [savedMessage, setSavedMessage] = useState('');
  const canSave = content.trim().length > 0;

  function handleSave() {
    if (!canSave) return;
    setSavedMessage('저장되었습니다. API 연결 전이라 현재 화면에서만 유지됩니다.');
  }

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

          <View
            style={[
              styles.questionPanel,
              { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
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
              onChangeText={(value) => {
                setContent(value);
                setSavedMessage('');
              }}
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
                  { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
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
                  { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected },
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
            <ThemedText style={styles.saveButtonText}>저장</ThemedText>
          </Pressable>

          {savedMessage ? (
            <ThemedText type="small" style={styles.savedText}>
              {savedMessage}
            </ThemedText>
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
  savedText: {
    color: Accent.greenDark,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});
