import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Constants from 'expo-constants';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import Svg, { Path } from 'react-native-svg';
import { useAuth } from '../../auth/AuthContext';
import { apiErrorMessage } from '../../api/client';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';
import { toast } from '../../utils/toast';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;
const GOOGLE_ANDROID_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ||
  '559339316097-18kq5kg0bn4d6ktjdrm42286gqkqntoa.apps.googleusercontent.com';
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

function getGoogleRedirectUri() {
  const slug = Constants.expoConfig?.slug || 'filepilot-mobile';
  const owner = Constants.expoConfig?.owner || 'anonymous';

  // Expo Go must use the Expo auth proxy URL with a Web OAuth client.
  if (Constants.appOwnership === 'expo') {
    return `https://auth.expo.io/@${owner}/${slug}`;
  }

  // Native builds: let the Google provider derive the redirect URI from the
  // Android/iOS client ID (reversed client ID scheme). A custom scheme here
  // makes Google reject the request with a 400 malformed error.
  return undefined;
}

function GoogleIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <Path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <Path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <Path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </Svg>
  );
}

function StyledButton({ onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, (disabled || pressed) && styles.buttonPressed]}
    >
      <GoogleIcon />
      <Text style={styles.buttonText}>Continue with Google</Text>
    </Pressable>
  );
}

function ConfiguredGoogleButton({ onSuccess }) {
  const { googleLogin } = useAuth();
  const [loading, setLoading] = useState(false);
  const redirectUri = useMemo(() => getGoogleRedirectUri(), []);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: GOOGLE_CLIENT_ID,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: GOOGLE_IOS_CLIENT_ID,
    redirectUri,
  });

  useEffect(() => {
    if (response?.type !== 'success') {
      if (response?.type === 'error') {
        toast.error('Google sign-in was cancelled');
      }
      return;
    }

    const idToken = response.params?.id_token;
    if (!idToken) {
      toast.error('Google sign-in failed');
      return;
    }

    setLoading(true);
    googleLogin(idToken)
      .then(() => onSuccess?.())
      .catch((err) => toast.error(apiErrorMessage(err, 'Google sign-in failed')))
      .finally(() => setLoading(false));
  }, [response, googleLogin, onSuccess]);

  return (
    <StyledButton
      disabled={!request || loading}
      onPress={() => promptAsync()}
    />
  );
}

export function GoogleButton({ onSuccess }) {
  if (!GOOGLE_CLIENT_ID) {
    return (
      <StyledButton onPress={() => toast.error('Google sign-in is not configured yet.')} />
    );
  }

  return <ConfiguredGoogleButton onSuccess={onSuccess} />;
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    paddingVertical: 10,
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'transparent',
  },
  buttonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurface,
  },
});
