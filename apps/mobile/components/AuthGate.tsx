import { emailLoginEnabled } from '../lib/testLogin';
import { TestEmailLogin } from './TestEmailLogin';
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const useOptionalSafeAreaInsets =
  typeof useSafeAreaInsets === 'function'
    ? useSafeAreaInsets
    : () => ({ top: 0, right: 0, bottom: 0, left: 0 });
import { useAuthContext } from './AuthProvider';
import { isRequestCanceled } from '../lib/authProviders';
import { openSafeHttpsUrl } from '../lib/openExternalUrl';
import { WEB_BASE_URL } from '../constants/api';
import {
  colors,
  borderRadius,
  shadows,
  fontFamilies,
  fontWeightForPlatform,
} from '../constants/theme';
import { useReduceMotion } from '../hooks/useReduceMotion';

type AuthGateTrigger = 'save' | 'book' | 'share' | 'access' | 'general' | 'generate';

interface AuthGateProps {
  visible: boolean;
  trigger?: AuthGateTrigger;
  tripPreview?: {
    destination: string;
    coverImage: string;
  };
  onAuthenticated?: () => void;
  onDismiss?: () => void;
  onClose: () => void;
}

const triggerContent: Record<AuthGateTrigger, { title: string; subtitle: string }> = {
  save: {
    title: 'Save Your Trip',
    subtitle: 'Sign in to keep this itinerary in your account',
  },
  book: {
    title: 'Keep your trip organized',
    subtitle: 'Save your itinerary while you review booking options with providers',
  },
  share: {
    title: 'Share with Friends',
    subtitle: 'Create an account to save this trip before sharing',
  },
  access: {
    title: 'Welcome Back!',
    subtitle: 'Sign in to access your saved trips',
  },
  general: {
    title: 'Join Faroway',
    subtitle: 'Keep your saved trips together in one account',
  },
  generate: {
    title: 'Sign in to generate your trip',
    subtitle: 'Faroway plans trips for signed-in users so your itinerary is saved to your account.',
  },
};

const benefits = [
  { icon: 'cloud-upload-outline', text: 'Save trips to your account' },
  { icon: 'notifications-outline', text: 'Choose your notification preferences' },
  { icon: 'people-outline', text: 'Share itinerary links' },
];

export function AuthGate({
  visible,
  trigger = 'general',
  tripPreview,
  onAuthenticated,
  onDismiss,
  onClose,
}: AuthGateProps) {
  const { signInWithGoogle, signInWithApple } = useAuthContext();
  const [loading, setLoading] = useState(false);
  const content = triggerContent[trigger];
  const localTest = emailLoginEnabled();
  const Overlay = localTest ? KeyboardAvoidingView : View;
  const pending = useRef(false);
  const attempt = useRef<symbol | null>(null);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      attempt.current = null;
    };
  }, []);
  useEffect(() => {
    attempt.current = null;
  }, [visible, trigger, tripPreview?.destination]);
  const dismiss = () => {
    attempt.current = null;
    onDismiss?.();
    onClose();
  };
  const begin = () => {
    if (!visible || pending.current) return null;
    pending.current = true;
    const token = Symbol('native-auth');
    attempt.current = token;
    setLoading(true);
    return token;
  };
  const current = (token: symbol) => mounted.current && attempt.current === token;
  const finish = () => {
    pending.current = false;
    if (mounted.current) setLoading(false);
  };
  const reduceMotion = useReduceMotion();
  const insets = useOptionalSafeAreaInsets();

  const handleGoogle = async () => {
    const token = begin();
    if (!token) return;
    try {
      await signInWithGoogle(
        trigger === 'generate'
          ? { redirectTo: '/create/generating', preserveTripDraft: true }
          : undefined
      );
      if (!current(token)) return;
      onAuthenticated?.();
      onClose();
    } catch (err: unknown) {
      if (!current(token)) return;
      if (!isRequestCanceled(err)) {
        const msg = err instanceof Error ? err.message : 'Please try again';
        Alert.alert('Sign In Failed', msg);
      }
    } finally {
      finish();
    }
  };

  const handleApple = async () => {
    const token = begin();
    if (!token) return;
    try {
      await signInWithApple();
      if (!current(token)) return;
      onAuthenticated?.();
      onClose();
    } catch (err: unknown) {
      if (!current(token)) return;
      const e = err as { code?: string; message?: string };
      if (e.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert('Sign In Failed', e.message || 'Please try again');
      }
    } finally {
      finish();
    }
  };

  const handleMaybeLater = dismiss;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'none' : 'slide'}
      statusBarTranslucent
      onRequestClose={dismiss}
    >
      <Overlay
        style={styles.overlay}
        {...(localTest
          ? { behavior: Platform.OS === 'ios' ? ('padding' as const) : ('height' as const) }
          : {})}
      >
        {/* Blurred background with trip preview */}
        {tripPreview && (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: tripPreview.coverImage }}
              style={styles.previewImage}
              blurRadius={3}
              accessible={false}
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.8)']}
              style={styles.previewGradient}
            />
          </View>
        )}

        {/* Bottom Sheet */}
        <View
          style={[styles.bottomSheet, { paddingBottom: Math.max(insets.bottom, 20) }]}
          accessibilityViewIsModal
        >
          {/* Handle */}
          <View style={styles.handle} />

          {/* Content */}
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Emoji/Icon */}
            <View style={styles.iconContainer}>
              <Ionicons name="map-outline" size={30} color="#143D46" />
            </View>

            {/* Title & Subtitle */}
            <Text style={styles.title} accessibilityRole="header">
              {content.title}
            </Text>
            <Text style={styles.subtitle}>{content.subtitle}</Text>

            {/* Benefits */}
            {!localTest && (
              <View style={styles.benefits}>
                {benefits.map((benefit, index) => (
                  <View key={index} style={styles.benefitRow}>
                    <Ionicons
                      name={benefit.icon as React.ComponentProps<typeof Ionicons>['name']}
                      size={20}
                      color={colors.action.primary}
                    />
                    <Text style={styles.benefitText}>{benefit.text}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Auth Buttons */}
            {loading ? (
              <ActivityIndicator
                size="large"
                color={colors.primary[500]}
                style={{ marginVertical: 24 }}
              />
            ) : (
              <View style={styles.authButtons}>
                <TestEmailLogin
                  key={`${visible}-${trigger}-${tripPreview?.destination}`}
                  active={visible}
                  onAuthenticated={() => {
                    onAuthenticated?.();
                    onClose();
                  }}
                />
                {!localTest && (
                  <>
                    <TouchableOpacity
                      style={styles.googleButton}
                      onPress={handleGoogle}
                      activeOpacity={0.9}
                      accessibilityRole="button"
                      accessibilityLabel="Continue with Google"
                    >
                      <Ionicons name="logo-google" size={18} color="#DB4437" />
                      <Text style={styles.googleButtonText}>Continue with Google</Text>
                    </TouchableOpacity>

                    {Platform.OS === 'ios' && (
                      <TouchableOpacity
                        style={styles.appleButton}
                        onPress={handleApple}
                        activeOpacity={0.9}
                        accessibilityRole="button"
                        accessibilityLabel="Continue with Apple"
                      >
                        <Ionicons name="logo-apple" size={20} color="#fff" />
                        <Text style={styles.appleButtonText}>Continue with Apple</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>
            )}

            {/* Maybe Later */}
            <TouchableOpacity
              style={styles.maybeLaterButton}
              accessibilityLabel={trigger === 'generate' ? 'Keep editing your trip' : 'Maybe later'}
              onPress={handleMaybeLater}
              accessibilityRole="button"
            >
              <Text style={styles.maybeLaterText}>
                {trigger === 'generate' ? 'Keep editing' : 'Maybe Later'}
              </Text>
            </TouchableOpacity>

            {/* Terms */}
            <Text style={styles.terms}>
              By continuing, you agree to our{' '}
              <Text
                style={styles.termsLink}
                onPress={() => void openSafeHttpsUrl(`${WEB_BASE_URL}/terms`)}
                accessibilityRole="link"
              >
                Terms
              </Text>{' '}
              and{' '}
              <Text
                style={styles.termsLink}
                onPress={() => void openSafeHttpsUrl(`${WEB_BASE_URL}/privacy`)}
                accessibilityRole="link"
              >
                Privacy Policy
              </Text>
            </Text>
          </ScrollView>
        </View>
      </Overlay>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  previewContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    maxHeight: '90%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: 40,
    ...shadows.lg,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.surface[600],
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  content: {
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EFF5F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: fontFamilies.display,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: fontWeightForPlatform('700'),
    color: '#182B31',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.surface[600],
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  benefits: {
    width: '100%',
    backgroundColor: '#EFF5F3',
    borderRadius: borderRadius.lg,
    padding: 16,
    marginBottom: 24,
    gap: 12,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  benefitText: {
    fontSize: 15,
    color: colors.surface[600],
    fontWeight: '500',
  },
  authButtons: {
    width: '100%',
    gap: 12,
    marginBottom: 16,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#EFF5F3',
    paddingVertical: 16,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#182B31',
  },
  appleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#000',
    paddingVertical: 16,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  appleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  maybeLaterButton: {
    paddingVertical: 12,
    marginBottom: 16,
  },
  maybeLaterText: {
    fontSize: 15,
    color: colors.surface[600],
    fontWeight: '600',
  },
  terms: {
    fontSize: 12,
    color: colors.surface[600],
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: colors.action.primary,
    fontWeight: '600',
  },
});
