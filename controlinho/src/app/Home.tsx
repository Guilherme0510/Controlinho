import { useState } from 'react';
import {
  Text,
  Image,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  View,
  Button,
} from 'react-native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import CategoriaChart from '~/components/CategoriaChart';
import CalendarHome from '~/components/Calendar';
import AsyncStorage from '@react-native-async-storage/async-storage';

type UserInfo = {
  id: string;
  email: string;
  name: string;
  photo: string;
  givenName: string;
  familyName: string;
};

type HomeProps = {
  user: UserInfo;
  userData: any;
  setUser: (user: UserInfo | null) => void;
};

type Gasto = {
  categoria: string;
  valor: number;
  cor: string;
};

type GastosPorDia = {
  [key: string]: Gasto[];
};

const Home = ({ user, userData, setUser }: HomeProps) => {
  const [refreshing, setRefreshing] = useState(false);
  const [saldoAtual, setSaldoAtual] = useState(0);
  const [valorizacaoMes, setValorizacaoMes] = useState(0);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const actuallyMonth = format(new Date(), 'MMMM', { locale: ptBR });
  const actuallyYear = format(new Date(), 'yyyy', { locale: ptBR });

  const gastosPorDia: GastosPorDia = {
    '2025-08-01': [
      { categoria: 'Alimentação', valor: 80, cor: '#FF9F68' },
      { categoria: 'Transporte', valor: 40, cor: '#FF9F68' },
      { categoria: 'Saúde', valor: 100, cor: '#FF0000' },
      { categoria: 'Lazer', valor: 30, cor: '#6AC6D4' },
    ],
    '2025-08-02': [{ categoria: 'Lazer', valor: 120, cor: '#6AC6D4' }],
    '2025-08-03': [{ categoria: 'Mercado', valor: 150, cor: '#E6CB6A' }],
  };

  const todosGastosComData = Object.entries(gastosPorDia).flatMap(([data, gastos]) =>
    gastos.map((gasto) => ({ ...gasto, data }))
  );
  todosGastosComData.sort((a, b) => b.data.localeCompare(a.data));
  const ultimasTresTransacoes = todosGastosComData.slice(0, 3);

  const signOutGoogle = async () => {
  try {
    await GoogleSignin.signOut();
    setUser(null);
    await AsyncStorage.removeItem('@user');
  } catch (error) {
    console.error('Erro ao deslogar:', error);
  }
};

  return (
    <ScrollView
      contentContainerStyle={{
        flexGrow: 1,
        paddingVertical: 40,
        backgroundColor: '#ffffff',
      }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <View className="relative mb-16 flex flex-col items-center gap-3 border-b border-gray-300 pb-4">
        <Text className="text-xl">{user ? `Bem vindo, ${user.name}` : 'Please sign in'}</Text>
        <Text className="text-xl">
          Visão Geral do mês <Text className="font-bold capitalize">{actuallyMonth} </Text>
          <Text className="font-bold">de {actuallyYear}</Text>
        </Text>
        {user && (
          <TouchableOpacity
            className="absolute -top-2 right-4"
            onPress={signOutGoogle}>
            <Image
              source={{ uri: user.photo }}
              className="h-14 w-14 rounded-full border border-gray-300"
            />
          </TouchableOpacity>
        )}
      </View>
      <View className="flex px-10">
        <View className="flex-col gap-10">
          <View className="flex">
            <Text className="text-2xl font-semibold">Saldo Atual</Text>
            <Text className="text-3xl font-semibold">R$ {saldoAtual}</Text>
          </View>
          <View className="flex-row justify-between gap-5">
            <View className="flex flex-1 items-center justify-center rounded-lg border border-green-300 p-4">
              <Text className="text-lg font-semibold color-green-500">Entradas</Text>
              <Text className="text-2xl font-bold color-green-500">R$ 0,00</Text>
            </View>
            <View className="flex flex-1 items-center justify-center rounded-lg border border-red-300 p-4">
              <Text className="text-lg font-semibold color-red-500">Saídas</Text>
              <Text className="text-2xl font-bold color-red-500">R$ 0,00</Text>
            </View>
          </View>
        </View>
      </View>
      <View className="mt-16 flex px-10">
        <View className="mb-6 flex flex-col gap-2">
          <Text className="text-2xl font-semibold">Gastos por categoria</Text>
          <Text className="text-lg">
            Este mês{' '}
            <Text className={valorizacaoMes >= 0 ? 'text-green-500' : 'text-red-500'}>
              R$ {valorizacaoMes}
            </Text>
          </Text>
        </View>
        <CategoriaChart />
      </View>
      <View className="mt-12 flex px-10">
        <Text className="mb-4 text-2xl font-semibold">Transações</Text>
        <CalendarHome />
        <View className="mt-4 w-full">
          {ultimasTresTransacoes.map(({ categoria, valor, cor, data }, index) => {
            const dataFormatada = format(parseISO(data), "dd 'de' MMMM 'de' yyyy", {
              locale: ptBR,
            });

            return (
              <View
                key={index}
                className="mb-3 flex flex-row items-center justify-between rounded-lg border border-gray-300 p-4">
                <View className="flex-row items-center gap-3">
                  <View style={{ width: 20, height: 20, backgroundColor: cor, borderRadius: 4 }} />
                  <Text className="text-base font-semibold">{categoria}</Text>
                </View>
                <View className="flex flex-col items-end">
                  <Text className="text-base font-semibold">R$ {valor.toFixed(2)}</Text>
                  <Text className="text-sm text-gray-500">{dataFormatada}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
};

export default Home;
