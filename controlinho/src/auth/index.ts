import { GoogleSignin } from '@react-native-google-signin/google-signin';
import auth from '@react-native-firebase/auth';

GoogleSignin.configure({
  webClientId: '46642926898-01donrhaevmlbcgbcg6c3bln2fd9l1sl.apps.googleusercontent.com',
  scopes: ['profile', 'email'],
  offlineAccess: true,
});

export const signInWithGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    const userInfo = await GoogleSignin.signIn();

    const { idToken } = await GoogleSignin.getTokens();

    if (!idToken) {
      throw new Error("idToken não retornado do GoogleSignin.getTokens()");
    }

    const googleCredential = auth.GoogleAuthProvider.credential(idToken);

    const firebaseUserCredential = await auth().signInWithCredential(googleCredential);

    return {
      user: firebaseUserCredential.user,
      googleUser: userInfo
    };
  } catch (error: any) {
    console.error('Erro no login com Google:', error);
    throw error;
  }
};
