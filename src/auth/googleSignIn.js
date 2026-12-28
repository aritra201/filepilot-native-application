import Constants from 'expo-constants';

export const GOOGLE_WEB_CLIENT_ID =
  '559339316097-4hpph6vd63p3qfgue3rt47tsgkoa00eo.apps.googleusercontent.com';
export const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

export function getGoogleSignin() {
  if (Constants.appOwnership === 'expo') return null;
  try {
    const { GoogleSignin } = require('@react-native-google-signin/google-signin');
    GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      iosClientId: GOOGLE_IOS_CLIENT_ID,
      scopes: ['profile', 'email'],
    });
    return GoogleSignin;
  } catch {
    return null;
  }
}

export async function signOutGoogle() {
  const GoogleSignin = getGoogleSignin();
  if (!GoogleSignin) return;
  try {
    await GoogleSignin.signOut();
  } catch {
    // Not signed in with Google (e.g. email login) — nothing to clear.
  }
}
