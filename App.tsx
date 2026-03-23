import React, { useMemo, useState, ReactNode } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
  Alert,
  PressableStateCallbackType,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// ============================================================================
// TYPE DEFINITIONS & CONSTANTS
// ============================================================================

type Screen = 'welcome' | 'createAccount';
type FormFieldType = 'name' | 'email' | 'password';
type PasswordStrength = 'weak' | 'medium' | 'strong';
type SocialProvider = 'github' | 'google';

// Color Palette
const Colors = {
  // Welcome Screen
  welcomeBg: '#00796B' as const,
  welcomeButtonBg: '#00E5CC' as const,
  welcomeButtonText: '#00796B' as const,
  
  // Create Account Screen
  createBgTop: '#1A3A7A' as const,
  createBgBottom: '#0F1F3C' as const,
  primaryAccent: '#5E72E4' as const,
  primaryAccentLight: '#9DA5E8' as const,
  
  // Form Elements
  formCardBg: '#F8FBFF' as const,
  formCardBorder: '#E0E7FF' as const,
  inputBg: '#FAFBFF' as const,
  inputBorder: '#D8DFFF' as const,
  inputText: '#2A2F4A' as const,
  inputPlaceholder: '#b0a6c4' as const,
  inputIcon: '#B2B7C4' as const,
  
  // Social Buttons
  socialButtonBg: '#F5F8FF' as const,
  socialButtonBorder: '#5E72E4' as const,
  socialButtonText: '#5E72E4' as const,
  socialButtonShadow: '#5E72E4' as const,
  
  // Text Colors
  white: '#FFFFFF' as const,
  lightGray: '#AEB5C6' as const,
  mediumGray: '#A5AEC4' as const,
  darkGray: '#6A718B' as const,
  darkText: '#8E96AA' as const,
  
  // Password Strength
  passwordStrong: '#3ECF8E' as const,
  passwordMedium: '#F4B350' as const,
  passwordWeak: '#E67373' as const,
  
  // Status
  notificationBg: '#FF4B6E' as const,
  
  // Shadows
  shadowDefault: '#000000' as const,
  shadowCreate: '#1A3A7A' as const,
  
  // Logo
  logoColor: '#F3EEFF' as const,
  githubLogoBg: '#1F2740' as const,
  googleLogoColor: '#4285F4' as const,
  googleLogoBorder: '#DADCE5' as const,
};

// Spacing & Sizing Constants
const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

const Sizes = {
  iconSmall: 16,
  iconMedium: 20,
  iconLarge: 24,
  buttonHeight: 52,
  headerHeight: 56,
} as const;

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Validates email format with basic regex
 */
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates form field
 */
const validateField = (type: FormFieldType, value: string): boolean => {
  switch (type) {
    case 'name':
      return value.trim().length > 0;
    case 'email':
      return validateEmail(value);
    case 'password':
      return value.trim().length >= 5;
    default:
      return false;
  }
};

/**
 * Calculates password strength based on length
 */
const calculatePasswordStrength = (password: string): PasswordStrength => {
  if (password.length >= 8) return 'strong';
  if (password.length >= 5) return 'medium';
  return 'weak';
};

/**
 * Gets color for password strength indicator
 */
const getPasswordStrengthColor = (strength: PasswordStrength): string => {
  const colorMap: Record<PasswordStrength, string> = {
    strong: Colors.passwordStrong,
    medium: Colors.passwordMedium,
    weak: Colors.passwordWeak,
  };
  return colorMap[strength];
};

// ============================================================================
// CUSTOM COMPONENTS
// ============================================================================

/**
 * Argon Logo Mark - Hexagonal geometric logo
 */
function ArgonLogoMark(): ReactNode {
  return (
    <View style={styles.argonMarkWrap}>
      <View style={styles.argonHexCenter} />
      <View style={[styles.argonHexNode, styles.argonHexNodeTopLeft]} />
      <View style={[styles.argonHexNode, styles.argonHexNodeBottomLeft]} />
      <View style={[styles.argonHexNode, styles.argonHexNodeRight]} />
    </View>
  );
}

/**
 * Social Logo Badge for GitHub and Google
 */
function SocialLogo({ type }: { readonly type: SocialProvider }): ReactNode {
  if (type === 'github') {
    return (
      <View style={styles.socialLogoGithub}>
        <Text style={styles.socialLogoGithubText}>GH</Text>
      </View>
    );
  }

  return (
    <View style={styles.socialLogoGoogle}>
      <Text style={styles.socialLogoGoogleBlue}>G</Text>
    </View>
  );
}

/**
 * Header Back Button with arrow icon
 */
function HeaderBackButton(): ReactNode {
  return (
    <View style={styles.headerBackIcon}>
      <Text style={styles.headerBackArrow}>‹</Text>
    </View>
  );
}

/**
 * Header Bell Icon with notification dot
 */
function HeaderBellIcon(): ReactNode {
  return (
    <View>
      <View style={styles.headerBellIcon}>
        <Text style={styles.headerBellShape}>🔔</Text>
      </View>
      <View style={styles.headerNotificationDot} />
    </View>
  );
}

/**
 * Header Calendar Icon
 */
function HeaderCalendarIcon(): ReactNode {
  return (
    <View style={styles.headerCalendarIcon}>
      <Text style={styles.headerCalendarShape}>📅</Text>
    </View>
  );
}

/**
 * Reusable form input field with icon
 */
interface FormInputProps {
  readonly placeholder: string;
  readonly iconName: string;
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly keyboardType?: 'email-address' | 'default';
  readonly secureTextEntry?: boolean;
  readonly autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

function FormInput({
  placeholder,
  iconName,
  value,
  onChangeText,
  keyboardType = 'default',
  secureTextEntry = false,
  autoCapitalize = 'sentences',
}: FormInputProps): ReactNode {
  return (
    <View style={styles.inputRow}>
      <Icon name={iconName} size={Sizes.iconSmall} color={Colors.inputIcon} />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={Colors.inputPlaceholder}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        style={styles.inputField}
      />
    </View>
  );
}


// ============================================================================
// MAIN APP & SCREEN COMPONENTS
// ============================================================================

/**
 * Main App component with navigation between screens
 */
function App(): React.JSX.Element {
  const [screen, setScreen] = useState<Screen>('welcome');
  const statusBarColor = screen === 'welcome' ? Colors.welcomeBg : Colors.createBgTop;

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={statusBarColor} />
      {screen === 'welcome' ? (
        <WelcomeScreen onGetStarted={() => setScreen('createAccount')} />
      ) : (
        <CreateAccountScreen onBack={() => setScreen('welcome')} />
      )}
    </>
  );
}

/**
 * Welcome/Get Started screen with logo and intro
 */
interface WelcomeScreenProps {
  readonly onGetStarted: () => void;
}

function WelcomeScreen({ onGetStarted }: WelcomeScreenProps): React.JSX.Element {
  return (
    <SafeAreaView style={styles.welcomeRoot}>
      {/* Background glow effects */}
      <View style={styles.glowTopLeft} />
      <View style={styles.glowLarge} />
      <View style={styles.glowSmall} />
      <View style={styles.glowMedium} />
      <View style={styles.glowBottom} />

      {/* Content */}
      <View style={styles.welcomeContent}>
        {/* Logo Section */}
        <View style={styles.logoContainer}>
          <ArgonLogoMark />
          <Text style={styles.logo}>argon</Text>
        </View>

        {/* Title Section */}
        <View style={styles.welcomeTitleBlock}>
          <Text style={styles.welcomeTitle}>Design</Text>
          <Text style={styles.welcomeTitle}>System</Text>
          <Text style={styles.welcomeSubtitle}>
            Fully coded React Native components.
          </Text>
        </View>

        {/* Call-to-action Button */}
        <Pressable
          onPress={onGetStarted}
          style={({ pressed }) => [
            styles.getStartedButton,
            pressed && styles.getStartedButtonPressed,
          ]}
        >
          <Text style={styles.getStartedText}>Get Started</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

/**
 * Create Account screen with sign-up form
 */
interface CreateAccountScreenProps {
  readonly onBack: () => void;
}

function CreateAccountScreen({ onBack }: CreateAccountScreenProps): React.JSX.Element {
  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agree, setAgree] = useState(false);

  // Password strength calculation
  const passwordStrength = useMemo(
    () => calculatePasswordStrength(password),
    [password]
  );

  const strengthColor = useMemo(
    () => getPasswordStrengthColor(passwordStrength),
    [passwordStrength]
  );

  // Form validation
  const isFormValid = useMemo(
    () =>
      validateField('name', name) &&
      validateField('email', email) &&
      validateField('password', password) &&
      agree,
    [name, email, password, agree]
  );

  /**
   * Handles account creation with validation
   */
  const handleCreateAccount = (): void => {
    if (!validateField('name', name)) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    if (!validateField('email', email)) {
      Alert.alert('Error', 'Please enter a valid email');
      return;
    }
    if (!validateField('password', password)) {
      Alert.alert('Error', 'Please enter a password (minimum 5 characters)');
      return;
    }
    if (!agree) {
      Alert.alert('Error', 'Please agree to the Privacy Policy');
      return;
    }

    Alert.alert(
      'Success! 🎉',
      `Welcome ${name}!\n\nYour account has been created successfully.\n\nEmail: ${email}\nPassword Strength: ${passwordStrength}`,
      [{ text: 'OK', onPress: () => console.log('Account created') }]
    );
  };

  /**
   * Handles social provider callback
   */
  const handleSocialSignUp = (provider: SocialProvider): void => {
    const providerLabel = provider === 'github' ? 'GitHub' : 'Google';
    Alert.alert(
      'Coming Soon',
      `${providerLabel} sign-up will be available soon.`
    );
  };

  return (
    <SafeAreaView style={styles.createRoot}>
      {/* Background glow effects */}
      <View style={styles.createBgTop} />
      <View style={styles.createBgBottom} />
      <View style={styles.createGlowLeftTop} />
      <View style={styles.createGlowRightTop} />
      <View style={styles.createGlowRightMid} />
      <View style={styles.createGlowCenterBottom} />

      {/* Header */}
      <View style={styles.createHeader}>
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [
            styles.backButtonContainer,
            pressed && styles.backButtonPressed,
          ]}
        >
          <HeaderBackButton />
        </Pressable>

        <Text style={styles.createHeaderTitle}>Create Account</Text>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() =>
              Alert.alert(
                'Notifications',
                'No new notifications yet.',
                [{ text: 'OK' }]
              )
            }
            style={({ pressed }) => [
              styles.headerIconButton,
              pressed && styles.headerIconPressed,
            ]}
          >
            <HeaderBellIcon />
          </Pressable>

          <Pressable
            onPress={() =>
              Alert.alert(
                'Calendar',
                'Calendar feature coming soon.',
                [{ text: 'OK' }]
              )
            }
            style={({ pressed }) => [
              styles.headerIconButton,
              pressed && styles.headerIconPressed,
            ]}
          >
            <HeaderCalendarIcon />
          </Pressable>
        </View>
      </View>

      {/* Form */}
      <ScrollView
        contentContainerStyle={styles.formScrollContent}
        keyboardShouldPersistTaps="always"
      >
        <View style={styles.formCard}>
          {/* Social Sign-up Section */}
          <Text style={styles.socialTitle}>Sign up with</Text>

          <View style={styles.socialRow}>
            <Pressable
              onPress={() => handleSocialSignUp('github')}
              style={({ pressed }) => [
                styles.socialButton,
                pressed && styles.socialButtonPressed,
              ]}
            >
              <SocialLogo type="github" />
              <Text style={styles.socialButtonText}>GITHUB</Text>
            </Pressable>

            <Pressable
              onPress={() => handleSocialSignUp('google')}
              style={({ pressed }) => [
                styles.socialButton,
                pressed && styles.socialButtonPressed,
              ]}
            >
              <SocialLogo type="google" />
              <Text style={styles.socialButtonText}>GOOGLE</Text>
            </Pressable>
          </View>

          {/* Separator */}
          <View style={styles.separatorRow}>
            <View style={styles.separatorLine} />
            <Text style={styles.separatorText}>Or sign up with credentials</Text>
            <View style={styles.separatorLine} />
          </View>

          {/* Form Fields */}
          <FormInput
            placeholder="Name"
            iconName="school-outline"
            value={name}
            onChangeText={setName}
          />

          <FormInput
            placeholder="Email"
            iconName="email-outline"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <FormInput
            placeholder="Password"
            iconName="lock-outline"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {/* Password Strength Indicator */}
          <Text style={styles.strengthText}>
            password strength:{' '}
            <Text style={[styles.strengthValue, { color: strengthColor }]}>
              {passwordStrength}
            </Text>
          </Text>

          {/* Privacy Policy Agreement */}
          <Pressable
            style={({ pressed }) => [
              styles.checkboxRow,
              pressed && styles.checkboxRowPressed,
            ]}
            onPress={() => setAgree(!agree)}
          >
            <View style={[styles.checkbox, agree && styles.checkboxChecked]}>
              {agree && <Icon name="check" size={16} color={Colors.white} />}
            </View>
            <Text style={styles.checkboxText}>
              I agree with the{' '}
              <Text style={styles.policyText}>Privacy Policy</Text>
            </Text>
          </Pressable>

          {/* Submit Button */}
          <Pressable
            style={({ pressed }) => [
              styles.createAccountButton,
              !isFormValid && styles.createAccountButtonDisabled,
              pressed && isFormValid && styles.createAccountButtonPressed,
            ]}
            onPress={handleCreateAccount}
            disabled={!isFormValid}
          >
            <Text style={styles.createAccountButtonText}>CREATE ACCOUNT</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


// ============================================================================
// STYLESHEET
// ============================================================================

const styles = StyleSheet.create({
  // ========== WELCOME SCREEN ==========
  welcomeRoot: {
    flex: 1,
    backgroundColor: Colors.welcomeBg,
  },

  // Background glow effects
  glowTopLeft: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    top: -80,
    left: -70,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  glowLarge: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    top: -30,
    right: -90,
    backgroundColor: 'rgba(0, 255, 200, 0.18)',
  },
  glowSmall: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    top: 220,
    left: -40,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  glowMedium: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    bottom: 140,
    right: -40,
    backgroundColor: 'rgba(0, 255, 200, 0.14)',
  },
  glowBottom: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    bottom: -20,
    left: 90,
    backgroundColor: 'rgba(255,255,255,0.11)',
  },

  // Welcome content
  welcomeContent: {
    flex: 1,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.xl,
    justifyContent: 'space-between',
  },

  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },

  // Logo mark
  argonMarkWrap: {
    width: 34,
    height: 34,
    position: 'relative',
  },
  argonHexCenter: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: Colors.logoColor,
    left: 11,
    top: 11,
    transform: [{ rotate: '30deg' }],
  },
  argonHexNode: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: Colors.logoColor,
    transform: [{ rotate: '30deg' }],
  },
  argonHexNodeTopLeft: {
    left: 2,
    top: 5,
  },
  argonHexNodeBottomLeft: {
    left: 2,
    top: 17,
  },
  argonHexNodeRight: {
    left: 21,
    top: 11,
  },

  // Logo text
  logo: {
    color: Colors.white,
    fontSize: 42,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // Welcome title section
  welcomeTitleBlock: {
    marginTop: -72,
  },
  welcomeTitle: {
    color: Colors.white,
    fontSize: 60,
    lineHeight: 65,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  welcomeSubtitle: {
    marginTop: Spacing.lg,
    color: 'rgba(255,255,255,0.95)',
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 280,
    fontWeight: '300',
  },

  // Get started button
  getStartedButton: {
    backgroundColor: Colors.welcomeButtonBg,
    borderRadius: 8,
    minHeight: Sizes.buttonHeight,
    paddingHorizontal: Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    shadowColor: Colors.shadowDefault,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 5,
  },
  getStartedButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  getStartedText: {
    color: Colors.welcomeButtonText,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // ========== CREATE ACCOUNT SCREEN ==========
  createRoot: {
    flex: 1,
    backgroundColor: Colors.createBgTop,
  },

  // Background layers
  createBgTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '58%',
    backgroundColor: Colors.createBgTop,
  },
  createBgBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '42%',
    backgroundColor: Colors.createBgBottom,
  },

  // Glow effects
  createGlowLeftTop: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    top: 5,
    left: -40,
    backgroundColor: 'rgba(94, 114, 228, 0.15)',
  },
  createGlowRightTop: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    top: 20,
    right: -50,
    backgroundColor: 'rgba(94, 114, 228, 0.2)',
  },
  createGlowRightMid: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    right: -50,
    top: 230,
    backgroundColor: 'rgba(94, 114, 228, 0.12)',
  },
  createGlowCenterBottom: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    bottom: 20,
    left: '32%',
    backgroundColor: 'rgba(94, 114, 228, 0.18)',
  },

  // Header
  createHeader: {
    minHeight: Sizes.headerHeight,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: 'transparent',
    zIndex: 100,
  },
  backButtonContainer: {
    padding: Spacing.md,
    marginHorizontal: -Spacing.md,
    borderRadius: 8,
  },
  backButtonPressed: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  createHeaderTitle: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 0.2,
    flex: 1,
    marginLeft: 2,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconPressed: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },

  // Header icons
  headerBackIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBackArrow: {
    fontSize: 28,
    color: Colors.white,
    fontWeight: '300',
  },
  headerBellIcon: {
    width: Sizes.iconLarge,
    height: Sizes.iconLarge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBellShape: {
    fontSize: Sizes.iconMedium,
  },
  headerNotificationDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.notificationBg,
    top: 2,
    right: 0,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  headerCalendarIcon: {
    width: Sizes.iconLarge,
    height: Sizes.iconLarge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCalendarShape: {
    fontSize: Sizes.iconMedium,
  },

  // Form container
  formScrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  formCard: {
    backgroundColor: Colors.formCardBg,
    borderRadius: 12,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.formCardBorder,
    shadowColor: Colors.shadowCreate,
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },

  // Social section
  socialTitle: {
    color: Colors.lightGray,
    textAlign: 'center',
    fontSize: 12,
    marginBottom: Spacing.md,
    fontWeight: '600',
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  socialButton: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.socialButtonBorder,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: Sizes.buttonHeight,
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: Colors.socialButtonBg,
    shadowColor: Colors.socialButtonShadow,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  socialButtonPressed: {
    opacity: 0.92,
  },
  socialButtonText: {
    color: Colors.socialButtonText,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },

  // Social logos
  socialLogoGithub: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.githubLogoBg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  socialLogoGithubText: {
    color: Colors.white,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  socialLogoGoogle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.googleLogoBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialLogoGoogleBlue: {
    color: Colors.googleLogoColor,
    fontSize: 13,
    fontWeight: '800',
  },

  // Separator
  separatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.formCardBorder,
  },
  separatorText: {
    color: Colors.mediumGray,
    fontSize: 12,
    fontWeight: '500',
  },

  // Form inputs
  inputRow: {
    minHeight: 50,
    borderWidth: 1.5,
    borderColor: Colors.inputBorder,
    borderRadius: 8,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    backgroundColor: Colors.inputBg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  inputField: {
    flex: 1,
    color: Colors.inputText,
    fontSize: 14,
    paddingVertical: 0,
  },

  // Password strength
  strengthText: {
    marginTop: Spacing.md,
    color: Colors.darkText,
    fontSize: 12,
    fontWeight: '500',
  },
  strengthValue: {
    fontWeight: '700',
    textTransform: 'lowercase',
  },

  // Checkbox
  checkboxRow: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxRowPressed: {
    opacity: 0.9,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: Colors.primaryAccent,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  checkboxChecked: {
    backgroundColor: Colors.primaryAccent,
    borderColor: Colors.primaryAccent,
  },
  checkboxText: {
    marginLeft: Spacing.sm,
    color: Colors.darkGray,
    fontSize: 13,
  },
  policyText: {
    color: Colors.primaryAccent,
    fontWeight: '600',
  },

  // Submit button
  createAccountButton: {
    marginTop: Spacing.xxl,
    alignSelf: 'center',
    minWidth: 190,
    minHeight: 50,
    borderRadius: 10,
    backgroundColor: Colors.primaryAccent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    shadowColor: Colors.primaryAccent,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  createAccountButtonDisabled: {
    backgroundColor: Colors.primaryAccentLight,
    shadowOpacity: 0.25,
    elevation: 4,
  },
  createAccountButtonPressed: {
    transform: [{ scale: 0.985 }],
  },
  createAccountButtonText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },
});

export default App;
