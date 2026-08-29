import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/lib/supabase';

const Accent = {
  brand: '#172554',
  green: '#172554',
  greenDark: '#172554',
  paper: '#F8FAFC',
  ink: '#1D1D1F',
  line: '#D1D1D6',
  white: '#FFFFFF',
} as const;

type AuthMode = 'login' | 'signup';

export default function LoginScreen() {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  const isSignup = authMode === 'signup';
  const canSubmit =
    email.trim().length > 0 &&
    password.length > 0 &&
    (!isSignup || nickname.trim().length > 0) &&
    !isSubmitting;

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted && data.session) {
        router.replace('/home');
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit() {
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password || isSubmitting) {
      return;
    }

    if (isSignup && password.length < 6) {
      setSuccessMessage('');
      setErrorMessage('비밀번호는 6자 이상으로 입력해 주세요.');
      return;
    }

    if (isSignup && nickname.trim().length < 2) {
      setSuccessMessage('');
      setErrorMessage('닉네임은 2자 이상으로 입력해 주세요.');
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              nickname: nickname.trim(),
            },
          },
        });

        if (error) {
          setErrorMessage(getAuthErrorMessage(error.message, authMode));
          return;
        }

        if (data.session) {
          router.replace('/home');
          return;
        }

        setSuccessMessage('가입 확인 메일을 보냈습니다. 이메일 인증 후 로그인해 주세요.');
        setAuthMode('login');
        setPassword('');
        setNickname('');
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMessage(getAuthErrorMessage(error.message, authMode));
        return;
      }

      router.replace('/home');
    } catch {
      setErrorMessage('로그인 설정을 확인해 주세요. 잠시 후 다시 시도해 주세요.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: 'padding', default: undefined })}
      style={[styles.keyboardView, { backgroundColor: theme.background }]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.content}>
            <View style={styles.header}>
              <ThemedText type="smallBold" style={styles.brand}>
                asa-asa
              </ThemedText>
              <ThemedText style={styles.eyebrow} themeColor="textSecondary">
                Private book club
              </ThemedText>
            </View>

            <View style={styles.hero}>
              <View style={styles.bookStack}>
                <View style={styles.backBook} />
                <View style={styles.bookCard}>
                  <View style={styles.bookTopLine} />
                  <ThemedText style={styles.bookLabel}>Monthly Book</ThemedText>
                  <View style={styles.bookDivider} />
                  <View style={styles.bookLines}>
                    <View style={[styles.bookLine, styles.bookLineLong]} />
                    <View style={[styles.bookLine, styles.bookLineMid]} />
                    <View style={[styles.bookLine, styles.bookLineShort]} />
                  </View>
                </View>
              </View>

              <View style={styles.titleGroup}>
                <ThemedText style={styles.title}>이번 달 책 이야기를 시작해요</ThemedText>
                <ThemedText style={styles.description} themeColor="textSecondary">
                  멤버 전용 공간에서 질문을 읽고, 내 답변을 정리하고, 함께 나눈 생각을
                  확인하세요.
                </ThemedText>
              </View>
            </View>

            <View style={styles.form}>
              <View style={styles.modeSwitch} accessibilityRole="tablist">
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: !isSignup }}
                  onPress={() => {
                    setAuthMode('login');
                    setErrorMessage('');
                    setSuccessMessage('');
                  }}
                  style={[styles.modeOption, !isSignup && styles.modeOptionActive]}>
                  <ThemedText style={[styles.modeText, !isSignup && styles.modeTextActive]}>
                    로그인
                  </ThemedText>
                </Pressable>
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isSignup }}
                  onPress={() => {
                    setAuthMode('signup');
                    setErrorMessage('');
                    setSuccessMessage('');
                  }}
                  style={[styles.modeOption, isSignup && styles.modeOptionActive]}>
                  <ThemedText style={[styles.modeText, isSignup && styles.modeTextActive]}>
                    회원가입
                  </ThemedText>
                </Pressable>
              </View>

              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={styles.label}>
                  이메일
                </ThemedText>
                <TextInput
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  inputMode="email"
                  keyboardType="email-address"
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={theme.textSecondary}
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                      color: theme.text,
                    },
                  ]}
                  textContentType="emailAddress"
                  value={email}
                />
              </View>

              {isSignup ? (
                <View style={styles.fieldGroup}>
                  <ThemedText type="smallBold" style={styles.label}>
                    닉네임
                  </ThemedText>
                  <TextInput
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={24}
                    onChangeText={setNickname}
                    placeholder="다른 멤버에게 보일 이름"
                    placeholderTextColor={theme.textSecondary}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.backgroundElement,
                        borderColor: theme.backgroundSelected,
                        color: theme.text,
                      },
                    ]}
                    textContentType="nickname"
                    value={nickname}
                  />
                </View>
              ) : null}

              <View style={styles.fieldGroup}>
                <ThemedText type="smallBold" style={styles.label}>
                  비밀번호
                </ThemedText>
                <TextInput
                  autoCapitalize="none"
                  onChangeText={setPassword}
                  placeholder="비밀번호를 입력하세요"
                  placeholderTextColor={theme.textSecondary}
                  secureTextEntry
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                      color: theme.text,
                    },
                  ]}
                  textContentType="password"
                  value={password}
                />
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !canSubmit, busy: isSubmitting }}
                disabled={!canSubmit}
                onPress={handleSubmit}
                style={({ pressed }) => [
                  styles.loginButton,
                  !canSubmit && styles.loginButtonDisabled,
                  pressed && canSubmit && styles.pressed,
                ]}>
                <ThemedText style={styles.loginButtonText}>
                  {getSubmitLabel(authMode, isSubmitting)}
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

              <Pressable accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
                <ThemedText type="smallBold" style={styles.helpLink}>
                  비밀번호를 잊으셨나요?
                </ThemedText>
              </Pressable>
            </View>

            <View style={styles.footer}>
              <ThemedText type="small" style={styles.footerText} themeColor="textSecondary">
                {isSignup
                  ? '가입 후 북클럽 멤버 권한이 필요할 수 있어요.'
                  : '초대받은 멤버만 이용할 수 있어요.'}
              </ThemedText>
            </View>
          </View>
        </SafeAreaView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function getSubmitLabel(authMode: AuthMode, isSubmitting: boolean) {
  if (isSubmitting) {
    return authMode === 'signup' ? '가입 중...' : '로그인 중...';
  }

  return authMode === 'signup' ? '회원가입' : '로그인';
}

function getAuthErrorMessage(message: string, authMode: AuthMode) {
  const normalizedMessage = message.toLowerCase();

  if (
    normalizedMessage.includes('invalid login credentials') ||
    normalizedMessage.includes('invalid credentials')
  ) {
    return '이메일 또는 비밀번호가 올바르지 않습니다.';
  }

  if (normalizedMessage.includes('email not confirmed')) {
    return '이메일 인증을 먼저 완료해 주세요.';
  }

  if (normalizedMessage.includes('rate limit') || normalizedMessage.includes('too many')) {
    return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.';
  }

  if (authMode === 'signup') {
    if (normalizedMessage.includes('already registered') || normalizedMessage.includes('already')) {
      return '이미 가입된 이메일입니다. 로그인해 주세요.';
    }

    if (normalizedMessage.includes('password')) {
      return '비밀번호 조건을 확인해 주세요.';
    }

    return '회원가입에 실패했습니다. 입력한 정보를 확인해 주세요.';
  }

  return '로그인에 실패했습니다. 입력한 정보를 확인해 주세요.';
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  content: {
    width: '100%',
    maxWidth: 430,
    flexGrow: 1,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.five,
  },
  header: {
    gap: Spacing.one,
    paddingHorizontal: Spacing.one,
  },
  brand: {
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: 0,
  },
  eyebrow: {
    fontSize: 13,
    lineHeight: 18,
  },
  hero: {
    flex: 1,
    minHeight: 326,
    justifyContent: 'center',
    gap: Spacing.four,
    paddingVertical: Spacing.four,
  },
  bookStack: {
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBook: {
    position: 'absolute',
    width: 154,
    height: 186,
    borderRadius: 8,
    backgroundColor: Accent.green,
    transform: [{ rotate: '-7deg' }, { translateX: -16 }],
    opacity: 0.18,
  },
  bookCard: {
    width: 156,
    height: 190,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Accent.line,
    backgroundColor: Accent.paper,
    padding: Spacing.three,
    justifyContent: 'space-between',
    shadowColor: Accent.ink,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 5,
  },
  bookTopLine: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: Accent.green,
  },
  bookLabel: {
    color: Accent.ink,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: 700,
  },
  bookDivider: {
    height: 1,
    backgroundColor: '#D8DEE9',
  },
  bookLines: {
    gap: Spacing.two,
  },
  bookLine: {
    height: 7,
    borderRadius: 4,
    backgroundColor: '#D8DEE9',
  },
  bookLineLong: {
    width: '86%',
  },
  bookLineMid: {
    width: '68%',
  },
  bookLineShort: {
    width: '48%',
  },
  titleGroup: {
    gap: Spacing.three,
  },
  title: {
    fontSize: 32,
    lineHeight: 39,
    fontWeight: 800,
    letterSpacing: 0,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  form: {
    gap: Spacing.three,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Accent.line,
    backgroundColor: Accent.white,
    padding: Spacing.three,
  },
  modeSwitch: {
    flexDirection: 'row',
    gap: Spacing.one,
    borderRadius: 8,
    padding: Spacing.one,
    backgroundColor: '#E9E9ED',
  },
  modeOption: {
    flex: 1,
    minHeight: 42,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeOptionActive: {
    backgroundColor: Accent.white,
  },
  modeText: {
    color: '#68707A',
    fontSize: 15,
    lineHeight: 21,
    fontWeight: 700,
  },
  modeTextActive: {
    color: Accent.ink,
  },
  fieldGroup: {
    gap: Spacing.two,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
  },
  input: {
    minHeight: 52,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
    fontWeight: 500,
  },
  loginButton: {
    minHeight: 52,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Accent.brand,
    marginTop: Spacing.one,
  },
  loginButtonDisabled: {
    opacity: 0.42,
  },
  loginButtonText: {
    color: Accent.white,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 700,
  },
  errorText: {
    color: '#C2410C',
    textAlign: 'center',
  },
  successText: {
    color: Accent.greenDark,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
  helpLink: {
    alignSelf: 'center',
    color: Accent.brand,
    paddingVertical: Spacing.one,
  },
  footer: {
    alignItems: 'center',
    paddingTop: Spacing.five,
  },
  footerText: {
    textAlign: 'center',
  },
});
