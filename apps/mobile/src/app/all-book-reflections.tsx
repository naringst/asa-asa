import { useQuery } from '@tanstack/react-query';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenMessage } from '@/components/screen-message';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useCurrentMonthlyBook } from '@/hooks/use-current-book';
import { useTheme } from '@/hooks/use-theme';
import { getPublicBookReflections } from '@/lib/api';
import { router } from 'expo-router';

const Accent = {
  brand: '#172554',
  greenDark: '#172554',
  mint: '#E8EEF8',
} as const;

export default function AllBookReflectionsScreen() {
  const theme = useTheme();
  const bookQuery = useCurrentMonthlyBook();
  const currentBook = bookQuery.data;

  const publicReflectionsQuery = useQuery({
    queryKey: ['public-book-reflections', currentBook?.id],
    queryFn: () => getPublicBookReflections(currentBook!.id),
    enabled: Boolean(currentBook?.id),
  });
  const publicReflections = publicReflectionsQuery.data ?? [];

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
            <ThemedText type="smallBold">모두의 감상</ThemedText>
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

              <View style={styles.sectionHeader}>
                <View>
                  <ThemedText style={styles.sectionTitle}>공개 감상</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {publicReflectionsQuery.isLoading
                      ? '공개 감상을 불러오는 중입니다'
                      : `멤버들이 공개한 감상 ${publicReflections.length}개`}
                  </ThemedText>
                </View>
              </View>

              {publicReflections.length > 0 ? (
                <View style={styles.reflectionList}>
                  {publicReflections.map((reflection) => (
                    <View
                      key={reflection.id}
                      style={[
                        styles.reflectionItem,
                        {
                          backgroundColor: theme.backgroundElement,
                          borderColor: theme.backgroundSelected,
                        },
                      ]}>
                      <View style={styles.reflectionHeader}>
                        <View style={styles.avatar}>
                          <ThemedText style={styles.avatarText}>
                            {reflection.nickname.slice(0, 1)}
                          </ThemedText>
                        </View>
                        <View style={styles.reflectionMeta}>
                          <ThemedText style={styles.nickname}>{reflection.nickname}</ThemedText>
                          <ThemedText type="small" themeColor="textSecondary">
                            {reflection.createdAtLabel}
                          </ThemedText>
                        </View>
                      </View>
                      <ThemedText style={styles.reflectionText}>{reflection.content}</ThemedText>
                    </View>
                  ))}
                </View>
              ) : !publicReflectionsQuery.isLoading ? (
                <View
                  style={[
                    styles.emptyState,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                    },
                  ]}>
                  <ThemedText style={styles.emptyTitle}>아직 공개 감상이 없어요</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    내가 먼저 감상을 공개하면 다른 멤버도 읽을 수 있어요.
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
  sectionHeader: {
    gap: Spacing.one,
  },
  sectionTitle: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: 800,
    letterSpacing: 0,
  },
  reflectionList: {
    gap: Spacing.three,
  },
  reflectionItem: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  reflectionHeader: {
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
  reflectionMeta: {
    flex: 1,
  },
  nickname: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 800,
  },
  reflectionText: {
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
