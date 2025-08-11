import { useEffect, useCallback, useState } from 'react';
import { View, Text } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'; // Importe o Tab Navigator
import './global.css';
import Home from '~/app/Home';
import LoginScreen from '~/app/screens/LoginScreen';
import { GoogleSignin, User } from '@react-native-google-signin/google-signin';
import RegisterScreen from '~/app/screens/RegisterScreen';
import { RootStackParamList } from 'types/Stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import Transations from '~/app/screens/Transations';
import Categories from '~/app/screens/Categories';
import Profile from '~/app/screens/Profile';
SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator(); 

function AuthenticatedTabs({ user, userData, setUser, setUserData }: any) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false, 
        tabBarIcon: ({ focused, color, size }) => {
      let iconName = '';

      switch (route.name) {
        case 'Home':
          iconName = focused ? 'home' : 'home-outline';
          break;
        case 'Transations':
          iconName = focused ? 'swap-horizontal' : 'swap-horizontal-outline';
          break;
        case 'Categories':
          iconName = focused ? 'list' : 'list-outline';
          break;
        case 'Profile':
          iconName = focused ? 'person' : 'person-outline';
          break;
      }

      return <Ionicons name={iconName as keyof typeof Ionicons.glyphMap} size={size} color={color} />;
    },
        tabBarActiveTintColor: 'black',
        tabBarInactiveTintColor: '#E6CB6A', 
      })}
    >
      <Tab.Screen name="Home" options={{ title: 'Início' }}>
        {(props: any) => (
          <Home {...props} user={user} userData={userData} setUser={setUser} />
        )}
      </Tab.Screen>
      <Tab.Screen name="Transations" options={{ title: 'Transações' }}>
        {(props: any) => (
          <Transations {...props} user={user} userData={userData} setUser={setUser} />
        )}
      </Tab.Screen>
      <Tab.Screen name="Categories" options={{ title: 'Categorias' }}>
        {(props: any) => (
          <Categories {...props} user={user} userData={userData} setUser={setUser} />
        )}
      </Tab.Screen>
      <Tab.Screen name="Profile" options={{ title: 'Perfil' }}>
        {(props: any) => (
          <Profile {...props} user={user} userData={userData} setUser={setUser} />
        )}
      </Tab.Screen>
      
    </Tab.Navigator>
  );
}

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);
  const [user, setUser] = useState<null | User>(null);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: '46642926898-01donrhaevmlbcgbcg6c3bln2fd9l1sl.apps.googleusercontent.com',
      offlineAccess: true,
      forceCodeForRefreshToken: true,
    });

    async function prepareApp() {
      try {
        await SplashScreen.preventAutoHideAsync();
        await new Promise(resolve => setTimeout(resolve, 1000));

        const userJson = await AsyncStorage.getItem('@user');
        if (userJson) {
          const userStored = JSON.parse(userJson);
          setUser(userStored);
        } else {
          const currentUser = await GoogleSignin.getCurrentUser();
          if (currentUser) {
            setUser(currentUser);
            await AsyncStorage.setItem('@user', JSON.stringify(currentUser));
          }
        }
      } catch (e) {
        console.warn('Erro ao preparar o app:', e);
      } finally {
        setAppIsReady(true);
      }
    }

    prepareApp();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {user ? (
              // Se o usuário está logado, renderiza o Tab Navigator (AuthenticatedTabs)
              <Stack.Screen name="AuthenticatedFlow">
                {(props: any) => (
                  <AuthenticatedTabs
                    {...props}
                    user={user}
                    userData={userData}
                    setUser={setUser}
                    setUserData={setUserData}
                  />
                )}
              </Stack.Screen>
            ) : (
              // Se não, renderiza a tela de Login
              <Stack.Screen name="Login">
                {(props: any) => (
                  <LoginScreen
                    {...props}
                    user={user}
                    userData={userData}
                    setUser={setUser}
                    setUserData={setUserData}
                  />
                )}
              </Stack.Screen>
            )}
            {/* A tela de Registro pode ser acessada tanto do fluxo de login quanto por outras partes se necessário */}
            <Stack.Screen name="Register" component={RegisterScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </View>
    </SafeAreaProvider>
  );
}