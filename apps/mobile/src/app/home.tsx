import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { BookCover } from '@/components/book-cover';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { setSelectedMonthlyBookId } from '@/hooks/use-current-book';
import { ApiError, listMonthlyBooks, type MonthlyBookSummary } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';

const Accent = {
  brand: '#172554',
  greenDark: '#172554',
  mint: '#E8EEF8',
} as const;

export default function HomeScreen() {
  const theme = useTheme();
  const bookListQuery = useQuery({
    queryKey: ['monthly-books'],
    queryFn: listMonthlyBooks,
    retry: false,
  });
  const books = bookListQuery.data;

  useEffect(() => {
    if (bookListQuery.error instanceof ApiError && bookListQuery.error.status === 401) {
      router.replace('/');
    }
  }, [bookListQuery.error]);

  function handleOpenBook(book: MonthlyBookSummary) {
    setSelectedMonthlyBookId(book.isActive ? null : book.id);
    router.push('/book-detail');
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/');
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <View style={styles.topBar}>
            <ThemedText type="smallBold" style={styles.brand}>
              asa-asa
            </ThemedText>

            <Pressable
              accessibilityRole="button"
              onPress={handleLogout}
              style={({ pressed }) => [
                styles.logoutButton,
                { borderColor: theme.backgroundSelected },
                pressed && styles.pressed,
              ]}>
              <ThemedText type="smallBold" style={styles.logoutText}>
                로그아웃
              </ThemedText>
            </Pressable>
          </View>

          {bookListQuery.isLoading ? (
            <View style={[styles.statePanel, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText style={styles.stateTitle}>책 정보를 불러오는 중입니다</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                잠시만 기다려 주세요.
              </ThemedText>
            </View>
          ) : null}

          {bookListQuery.error && !bookListQuery.isLoading ? (
            <View style={[styles.statePanel, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText style={styles.stateTitle}>
                {getHomeErrorTitle(bookListQuery.error)}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {getHomeErrorDescription(bookListQuery.error)}
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => bookListQuery.refetch()}
                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
                <ThemedText type="smallBold" style={styles.retryText}>
                  다시 시도
                </ThemedText>
              </Pressable>
            </View>
          ) : null}

          {books && books.length > 0 ? (
            <>
              <View style={styles.sectionHeader}>
                <ThemedText style={styles.sectionTitle}>전체 책 목록</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  책을 누르면 질문, 감상, 모임 정리를 볼 수 있어요.
                </ThemedText>
              </View>

              <View style={styles.bookList}>
                {books.map((book) => (
                  <Pressable
                    accessibilityRole="button"
                    key={book.id}
                    onPress={() => handleOpenBook(book)}
                    style={({ pressed }) => [
                      styles.bookItem,
                      {
                        backgroundColor: theme.backgroundElement,
                        borderColor: theme.backgroundSelected,
                      },
                      pressed && styles.pressed,
                    ]}>
                    <BookCover title={book.title} imageUrl={book.coverImageUrl} width={96} />
                    <View style={styles.bookItemBody}>
                      <ThemedText type="smallBold" style={styles.monthLabel}>
                        {book.monthLabel}
                        {book.isActive ? ' · 진행 중' : ''}
                      </ThemedText>
                      <ThemedText style={styles.bookTitle}>{book.title}</ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        {book.author}
                      </ThemedText>
                    </View>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}

          {books && books.length === 0 ? (
            <View style={[styles.statePanel, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText style={styles.stateTitle}>등록된 책이 없습니다</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                관리자가 이번 달 책을 등록하면 이곳에 표시됩니다.
              </ThemedText>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getHomeErrorTitle(error: Error) {
  if (error instanceof ApiError && error.status === 404) {
    return '진행 중인 책이 없습니다';
  }

  return '책 정보를 불러오지 못했습니다';
}

function getHomeErrorDescription(error: Error) {
  if (error instanceof ApiError && error.status === 404) {
    return '관리자가 이번 달 책을 등록하면 이곳에 표시됩니다.';
  }

  return 'API 서버와 로그인 상태를 확인한 뒤 다시 시도해 주세요.';
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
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
    gap: Spacing.three,
  },
  brand: {
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: 0,
  },
  logoutButton: {
    minHeight: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  logoutText: {
    color: Accent.greenDark,
  },
  statePanel: {
    borderRadius: 8,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  stateTitle: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: 800,
    letterSpacing: 0,
  },
  retryButton: {
    alignSelf: 'flex-start',
    minHeight: 38,
    borderRadius: 8,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    backgroundColor: Accent.mint,
    marginTop: Spacing.two,
  },
  retryText: {
    color: Accent.greenDark,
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
  bookList: {
    gap: Spacing.three,
  },
  bookItem: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
  },
  bookItemBody: {
    flex: 1,
    gap: Spacing.one,
  },
  monthLabel: {
    color: Accent.brand,
  },
  bookTitle: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: 800,
    letterSpacing: 0,
  },
  pressed: {
    opacity: 0.72,
  },
});
