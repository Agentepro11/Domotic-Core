// App.js
import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebaseConfig';

import LoginScreen from './LoginScreen';
import RegisterScreen from './RegisterScreen';
import PhoneLoginScreen from './PhoneLoginScreen';
import HouseSelectorScreen from './HouseSelectorScreen';
import HomeScreen from './HomeScreen';
import SecurityScreen from './SecurityScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ─── Estado partilhado — UMA fonte de verdade para ambos os ecrãs ─────────
  const [sharedSettings, setSharedSettings] = useState({
    notificationsEnabled: true,
    selectedTheme: 'light',
    username: '',
    avatarType: 'icon',
    selectedAvatar: 'person-circle',
    avatarImageUri: null,
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u?.displayName) {
        setSharedSettings(p => ({ ...p, username: u.displayName }));
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#00B4D8" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="HouseSelector">
              {(props) => (
                <HouseSelectorScreen
                  {...props}
                  user={user}
                  sharedSettings={sharedSettings}
                  setSharedSettings={setSharedSettings}
                />
              )}
            </Stack.Screen>
            <Stack.Screen name="Home">
              {(props) => (
                <HomeScreen
                  {...props}
                  user={user}
                  sharedSettings={sharedSettings}
                  setSharedSettings={setSharedSettings}
                />
              )}
            </Stack.Screen>
            <Stack.Screen name="Security">
              {(props) => (
                <SecurityScreen
                  {...props}
                  user={user}
                  sharedSettings={sharedSettings}
                  setSharedSettings={setSharedSettings}
                />
              )}
            </Stack.Screen>
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="PhoneLogin" component={PhoneLoginScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#e6e6e6' },
});
