import { View, Text, Image, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import Entypo from '@expo/vector-icons/Entypo';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { collection, doc, getDocs, query, setDoc, Timestamp, where } from 'firebase/firestore';
import { auth, db } from '~/firebase/firebase';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from 'types/Stack';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { signInWithEmailAndPassword } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

type LoginScreenProps = {
  setUser: (user: any) => void;
  setUserData: (data: any) => void;
};

type Navigation = NativeStackNavigationProp<RootStackParamList, 'Login'>;

const LoginScreen = ({ setUser, setUserData }: LoginScreenProps) => {
  const navigation = useNavigation<Navigation>();
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const signInGoogle = async () => {
  try {
    await GoogleSignin.hasPlayServices();
    const userInfo = await GoogleSignin.signIn();

    type GoogleUser = {
      id: string;
      name: string;
      email: string;
      photo?: string;
    };

    const user = userInfo.data?.user as GoogleUser | undefined;
    setUser(user);
    setUserData(userInfo);

    if (user) {
      await AsyncStorage.setItem('@user', JSON.stringify(user));

      const q = query(collection(db, 'users'), where('email', '==', user.email));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        await setDoc(doc(db, 'users', user.id), {
          id: user.id,
          name: user.name,
          email: user.email,
          photo: user.photo,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
          method: 'google',
        });
        console.log('Usuário novo salvo no Firestore');
      } else {
        await setDoc(
          doc(db, 'users', user.id),
          {
            name: user.name,
            photo: user.photo,
            updatedAt: Timestamp.now(),
          },
          { merge: true }
        );
        console.log('Bem-vindo de volta! Dados atualizados.');
      }
    }
  } catch (error: any) {
    console.error('Erro ao fazer login:', error);
    if (error.code) {
      switch (error.code) {
        case statusCodes.SIGN_IN_CANCELLED:
          console.warn('Login cancelado pelo usuário.');
          break;
        case statusCodes.IN_PROGRESS:
          console.warn('Login em andamento.');
          break;
        case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
          console.warn('Google Play Services não disponível.');
          break;
        case statusCodes.SIGN_IN_REQUIRED:
          console.warn('Login necessário.');
          break;
        default:
          console.warn('Erro desconhecido:', error.message);
      }
    }
  }
};

  const handleLogin = async () => {
    if (!email || !password) {
      console.warn('Por favor, preencha todos os campos.');
      return;
    }
    try {
      setLoading(true);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      setUser(user);
      await AsyncStorage.setItem('@user', JSON.stringify(user));
    } catch (error: any) {
      console.error('Erro ao fazer login:', error);
      if (error.code === 'auth/user-not-found') {
        console.warn('Usuário não encontrado. Verifique seu e-mail e senha.');
      } else if (error.code === 'auth/wrong-password') {
        console.warn('Senha incorreta. Tente novamente.');
      } else {
        console.error('Erro desconhecido ao fazer login:', error);
      }
    }
  };
  return (
    <View className="flex-1 items-start justify-between px-8 py-24">
      <View className="flex flex-row items-center gap-3">
        <Image
          source={require('../../../assets/logo-controlinho.png')}
          className="mb-4 h-12 w-12 rounded-3xl"
        />
        <Text className="mb-2 text-2xl font-black">Controlinho</Text>
      </View>
      <View className="max-w-sm">
        <Text className="text-6xl font-bold">Faça login com sua conta</Text>
        <Text className="mt-3 text-lg text-gray-500">
          Entre com seu email e senha para continuar
        </Text>
      </View>
      <View className="mt-10 flex w-full items-center gap-8">
        <View className="w-full">
          <Text className="mb-1 text-lg font-semibold text-black">Email</Text>
          <TextInput
            keyboardType="email-address"
            placeholderTextColor="#A1A1AA"
            placeholder="Digite seu e-mail...."
            className="w-full rounded-lg border border-gray-300 px-6 py-5 text-black"
            value={email}
            onChangeText={setEmail}
          />
        </View>
        <View className="w-full">
          <Text className="mb-1 text-lg font-semibold text-black">Senha</Text>
          <View>
            <TextInput
              placeholderTextColor="#A1A1AA"
              placeholder="********"
              secureTextEntry={visible}
              className="w-full rounded-lg border border-gray-300 px-6 py-5 text-black"
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity className="absolute right-4 top-5">
              <Entypo
                name={visible ? 'eye' : 'eye-with-line'}
                size={24}
                color="#000"
                onPress={() => setVisible(!visible)}
              />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity
          className="w-full rounded-lg bg-[#E6CB6A] px-6 py-5"
          onPress={handleLogin}>
          {loading ? (
            <ActivityIndicator size="small" color={'#fff'} />
          ) : (
            <Text className="text-center text-lg font-semibold text-white">Entrar</Text>
          )}
        </TouchableOpacity>
      </View>
      <View className="my-6 w-full flex-row items-center">
        <View className="h-px flex-1 bg-gray-400" />
        <Text className="mx-4 text-base text-gray-500">Ou</Text>
        <View className="h-px flex-1 bg-gray-400" />
      </View>
      <TouchableOpacity
        className="w-full flex-row items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-6 py-5"
        onPress={signInGoogle}>
        <Image
          source={require('../../../assets/google.png')}
          style={{ width: 20, height: 20 }}
          resizeMode="contain"
        />
        <Text className="text-lg font-semibold text-black">Entrar com Google</Text>
      </TouchableOpacity>
      <View className="mt-6 flex w-full flex-row items-center justify-center">
        <Text className="text-center text-base text-gray-500">Não possue uma conta?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text className="font-semibold text-[#E6CB6A]"> Crie uma agora!</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LoginScreen;
