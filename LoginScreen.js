// LoginScreen.js
import React, { useState } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  StatusBar, SafeAreaView, Alert, ActivityIndicator, KeyboardAvoidingView,
  Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signInWithEmailAndPassword } from 'firebase/auth';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from './firebaseConfig';

// Necessário para fechar o browser após o OAuth
WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen({ navigation }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // ─── Google OAuth ─────────────────────────────────────────────────────────
  const redirectUri = makeRedirectUri({ useProxy: true });

  const [request, response, promptAsync] = Google.useAuthRequest({
    expoClientId:    '813331861679-6vh1vtlaispga2cnht7mffn86janrqfe.apps.googleusercontent.com',
    androidClientId: '813331861679-6vh1vtlaispga2cnht7mffn86janrqfe.apps.googleusercontent.com',
    iosClientId:     '813331861679-6vh1vtlaispga2cnht7mffn86janrqfe.apps.googleusercontent.com',
    webClientId:     '813331861679-6vh1vtlaispga2cnht7mffn86janrqfe.apps.googleusercontent.com',
    redirectUri,
  });

  React.useEffect(() => {
    if (response?.type === 'success') {
      handleGoogleResponse(response);
    }
  }, [response]);

  const handleGoogleResponse = async (res) => {
    setGoogleLoading(true);
    try {
      const { id_token } = res.params;
      const credential   = GoogleAuthProvider.credential(id_token);
      await signInWithCredential(auth, credential);
      // onAuthStateChanged no App.js trata do resto
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível entrar com o Google. Tenta novamente.');
    } finally {
      setGoogleLoading(false);
    }
  };

  // ─── Email / Password ─────────────────────────────────────────────────────
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Erro', 'Preenche o email e a password');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) {
      const msgs = {
        'auth/user-not-found':  'Conta não encontrada.',
        'auth/wrong-password':  'Password incorreta.',
        'auth/invalid-email':   'Email inválido.',
        'auth/too-many-requests': 'Demasiadas tentativas. Espera um pouco.',
      };
      Alert.alert('Erro', msgs[e.code] || 'Não foi possível entrar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.outer}>
      <StatusBar barStyle="dark-content" backgroundColor="#e6e6e6" translucent />
      <SafeAreaView style={s.safe}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={s.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo */}
            <View style={s.logoSection}>
              <View style={s.logoCircle}>
                <Ionicons name="home" size={40} color="#00B4D8" />
              </View>
              <Text style={s.appName}>Domotic Core</Text>
              <Text style={s.appTagline}>O teu lar, no teu telemóvel</Text>
            </View>

            {/* Card */}
            <View style={s.card}>
              <Text style={s.cardTitle}>Entrar</Text>

              {/* Email */}
              <Text style={s.label}>Email</Text>
              <View style={s.inputWrap}>
                <Ionicons name="mail-outline" size={20} color="#00B4D8" style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  placeholder="o.teu@email.com"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>

              {/* Password */}
              <Text style={s.label}>Password</Text>
              <View style={s.inputWrap}>
                <Ionicons name="lock-closed-outline" size={20} color="#00B4D8" style={s.inputIcon} />
                <TextInput
                  style={[s.input, { flex: 1 }]}
                  placeholder="A tua password"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPwd}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowPwd(!showPwd)} style={s.eyeBtn}>
                  <Ionicons name={showPwd ? 'eye-outline' : 'eye-off-outline'} size={20} color="#999" />
                </TouchableOpacity>
              </View>

              {/* Botão Entrar */}
              <TouchableOpacity
                style={[s.btnPrimary, loading && s.btnDisabled]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={s.btnPrimaryTxt}>Entrar</Text>
                }
              </TouchableOpacity>

              {/* Divisor */}
              <View style={s.divider}>
                <View style={s.dividerLine} />
                <Text style={s.dividerTxt}>ou</Text>
                <View style={s.dividerLine} />
              </View>

              {/* Google */}
              <TouchableOpacity
                style={[s.btnSocial, googleLoading && s.btnDisabled]}
                onPress={() => promptAsync()}
                disabled={!request || googleLoading}
                activeOpacity={0.8}
              >
                {googleLoading ? (
                  <ActivityIndicator color="#444" />
                ) : (
                  <>
                    {/* Logo G em SVG inline substituído por texto colorido */}
                    <View style={s.googleIcon}>
                      <Text style={s.googleG}>G</Text>
                    </View>
                    <Text style={s.btnSocialTxt}>Entrar com Google</Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Telefone */}
              <TouchableOpacity
                style={s.btnSocial}
                onPress={() => navigation.navigate('PhoneLogin')}
                activeOpacity={0.8}
              >
                <Ionicons name="phone-portrait-outline" size={22} color="#00B4D8" style={{ marginRight: 10 }} />
                <Text style={s.btnSocialTxt}>Entrar com número de telefone</Text>
              </TouchableOpacity>
            </View>

            {/* Registar */}
            <View style={s.footer}>
              <Text style={s.footerTxt}>Ainda não tens conta?  </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={s.footerLink}>Registar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  outer: { flex: 1, backgroundColor: '#e6e6e6' },
  safe:  { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },

  logoSection: { alignItems: 'center', marginBottom: 32 },
  logoCircle:  {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },
  appName:    { fontSize: 26, fontWeight: '800', color: '#00B4D8' },
  appTagline: { fontSize: 13, color: '#888', marginTop: 4 },

  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  cardTitle: { fontSize: 22, fontWeight: '700', color: '#000', marginBottom: 20, textAlign: 'center' },

  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6, marginTop: 12 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F5F5F5', borderRadius: 12,
    borderWidth: 1.5, borderColor: '#E0E0E0',
    paddingHorizontal: 14, marginBottom: 4, height: 52,
  },
  inputIcon: { marginRight: 10 },
  input:     { flex: 1, fontSize: 15, color: '#000' },
  eyeBtn:    { padding: 4 },

  btnPrimary: {
    backgroundColor: '#00B4D8', borderRadius: 12,
    height: 52, justifyContent: 'center', alignItems: 'center', marginTop: 20,
  },
  btnDisabled:   { opacity: 0.6 },
  btnPrimaryTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E0E0E0' },
  dividerTxt:  { marginHorizontal: 12, color: '#999', fontSize: 13, fontWeight: '500' },

  btnSocial: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#F5F5F5', borderRadius: 12, height: 52,
    borderWidth: 1.5, borderColor: '#E0E0E0', marginBottom: 12, paddingHorizontal: 16,
  },
  btnSocialTxt: { fontSize: 15, fontWeight: '600', color: '#333' },
  googleIcon: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center',
    marginRight: 10, borderWidth: 1, borderColor: '#E0E0E0',
  },
  googleG: { fontSize: 16, fontWeight: '900', color: '#4285F4' },

  footer:    { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  footerTxt: { fontSize: 14, color: '#666' },
  footerLink: { fontSize: 14, color: '#00B4D8', fontWeight: '700' },
});