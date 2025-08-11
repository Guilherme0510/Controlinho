import { useState } from 'react';
import { StyleSheet, TextInput, Text, View, TouchableOpacity, Modal, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { TextInputMask } from 'react-native-masked-text';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';
import { parse, isValid } from 'date-fns';
import Entypo from '@expo/vector-icons/Entypo';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '~/firebase/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from 'types/Stack';
type Navigation = NativeStackNavigationProp<RootStackParamList>;
const RegisterScreen = () => {
  const navigation = useNavigation<Navigation>();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [visible, setVisible] = useState(false);
  const [erro, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const isValidDate = (dateString: string) => {
    const parsedDate = parse(dateString, 'dd/MM/yyyy', new Date());
    return isValid(parsedDate) && dateString.length === 10;
  };

  const RegisterSubmit = async () => {
    setError('');

    if (!isValidDate(birthDate)) {
      setError('Data de nascimento inválida. Use o formato DD/MM/YYYY.');
      return;
    }

    if (phone.length < 14) {
      setError('Telefone inválido. Use o formato (99) 99999-9999.');
      return;
    }

    if (!email || !password || !name) {
      setError('Preencha todos os campos obrigatórios.');
      return;
    }

    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name,
        email,
        phone,
        birthDate,
        createdAt: new Date(),
        updatedAt: new Date(),
        method: 'email',
      });
      setShowModal(true);
      setLoading(false);
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        setError('Este e-mail já está em uso.');
      } else if (error.code === 'auth/invalid-email') {
        setError('E-mail inválido.');
      } else if (error.code === 'auth/weak-password') {
        setError('A senha precisa ter pelo menos 6 caracteres.');
      } else {
        console.error('Erro desconhecido ao criar conta:', error);
        setError('Erro ao criar conta. Tente novamente.');
      }
    }
  };
  if (showModal) {
    return (
      <Modal visible={true} transparent>
        <View className="flex-1 items-center justify-center bg-black/50">
          <View className="w-4/5 rounded-xl bg-white p-5">
            <Text className="mb-3 text-lg font-bold text-zinc-800">Conta criada com sucesso!</Text>
            <Text className="mb-5 text-sm text-zinc-700">
              Agora faça login com seu e-mail e senha.
            </Text>
            <TouchableOpacity
              className="rounded-md bg-green-600 px-4 py-2"
              onPress={() => {
                setShowModal(false);
                navigation.navigate('Login');
              }}>
              <Text className="text-center font-semibold text-white">Ir para Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  return (
  <KeyboardAvoidingView
    className="flex-1 bg-white"
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled">
        
        <View className="flex-1 items-start justify-between px-10 py-20">
          <View className="flex gap-8">
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <AntDesign name="leftcircleo" size={38} color="black" />
            </TouchableOpacity>
            <View className="flex gap-3">
              <Text className="text-5xl font-bold">Criar Conta</Text>
              <Text className="text-xl text-gray-500">Crie uma conta para continuar!</Text>
            </View>
          </View>

          <View className="w-full flex-1 items-center justify-center gap-7 bg-white">
            <View className="w-full">
              <Text className="text-md mb-1 text-gray-600">Nome</Text>
              <TextInput
                style={styles.input}
                placeholderTextColor="#A1A1AA"
                placeholder="Digite seu nome..."
                value={name}
                onChangeText={setName}
              />
            </View>

            <View className="w-full">
              <Text className="text-md mb-1 text-gray-600">E-mail</Text>
              <TextInput
                style={styles.input}
                placeholderTextColor="#A1A1AA"
                placeholder="Digite seu E-mail..."
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View className="w-full">
              <Text className="text-md mb-1 text-gray-600">Data de nascimento</Text>
              <TextInputMask
                type={'datetime'}
                options={{ format: 'DD/MM/YYYY' }}
                value={birthDate}
                onChangeText={setBirthDate}
                placeholder="DD/MM/YYYY"
                placeholderTextColor="#A1A1AA"
                style={styles.input}
              />
            </View>

            <View className="w-full">
              <Text className="text-md mb-1 text-gray-600">Telefone</Text>
              <TextInputMask
                type={'cel-phone'}
                options={{
                  maskType: 'BRL',
                  withDDD: true,
                  dddMask: '(99) ',
                }}
                value={phone}
                onChangeText={setPhone}
                placeholder="(99) 99999-9999"
                placeholderTextColor="#A1A1AA"
                style={styles.input}
                keyboardType="phone-pad"
              />
            </View>

            <View className="w-full">
              <Text className="text-md mb-1 text-gray-600">Senha</Text>
              <View>
                <TextInput
                  placeholderTextColor="#A1A1AA"
                  placeholder="********"
                  secureTextEntry={visible}
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity className="absolute right-4 top-3">
                  <Entypo
                    name={visible ? 'eye' : 'eye-with-line'}
                    size={24}
                    color="#000"
                    onPress={() => setVisible(!visible)}
                  />
                </TouchableOpacity>
              </View>
              <Text className="mt-1 text-sm text-red-500">{erro}</Text>
            </View>

            <TouchableOpacity
              className="w-full rounded-lg bg-[#E6CB6A] px-6 py-5"
              onPress={RegisterSubmit}>
              
              {loading ? (
                <ActivityIndicator size='small' color={"#fff"} />
              ): 
              <Text className="text-center text-lg font-semibold text-white">Criar Conta</Text>}
            </TouchableOpacity>

            <View className="my-6 w-full flex-row items-center justify-center">
              <Text className="text-center text-base text-gray-500">Já possui uma conta?</Text>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text className="font-semibold text-[#E6CB6A]"> Faça login!</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

      </ScrollView>
  </KeyboardAvoidingView>
);
};

const styles = StyleSheet.create({
  input: {
    width: '100%',
    borderColor: '#D1D5DB',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#000',
  },
});

export default RegisterScreen;
