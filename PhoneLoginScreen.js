// PhoneLoginScreen.js
import React, { useState, useRef } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  StatusBar, SafeAreaView, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FirebaseRecaptchaVerifierModal } from 'expo-firebase-recaptcha';
import { PhoneAuthProvider, signInWithCredential, signInWithPhoneNumber } from 'firebase/auth';
import { auth } from './firebaseConfig';
import app from './firebaseConfig';

export default function PhoneLoginScreen({ navigation }) {
  const recaptchaVerifier = useRef(null);

  const [phone, setPhone]             = useState('');
  const [countryCode, setCountryCode] = useState('+351');
  const [sendingCode, setSendingCode] = useState(false);
  const [verificationId, setVerificationId] = useState(null);
  const [code, setCode]               = useState('');
  const [verifying, setVerifying]     = useState(false);
  const [showCountryCodes, setShowCountryCodes] = useState(false);

  const countryCodes = [
    { label: '🇵🇹 +351', value: '+351' },
    { label: '🇧🇷 +55',  value: '+55'  },
    { label: '🇺🇸 +1',   value: '+1'   },
    { label: '🇬🇧 +44',  value: '+44'  },
    { label: '🇪🇸 +34',  value: '+34'  },
    { label: '🇫🇷 +33',  value: '+33'  },
    { label: '🇩🇪 +49',  value: '+49'  },
  ];

  const [confirmacao, setConfirmacao] = useState(null);

  const sendCode = async () => {
    const fullNumber = `${countryCode}${phone.replace(/\s/g, '')}`;
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      Alert.alert('Erro', 'Introduz um número de telefone válido.');
      return;
    }
    setSendingCode(true);
    try {
      const resultado = await signInWithPhoneNumber(auth, fullNumber, recaptchaVerifier.current);
      setConfirmacao(resultado);
      setVerificationId(true); // apenas para mostrar a fase 2
    } catch (e) {
      console.log('SMS error:', e.code, e.message);
      const msgs = {
        'auth/invalid-phone-number':  'Número de telefone inválido.',
        'auth/too-many-requests':     'Demasiadas tentativas. Aguarda uns minutos.',
        'auth/quota-exceeded':        'Limite de SMS atingido. Tenta mais tarde.',
        'auth/billing-not-enabled':   'Serviço SMS não disponível.',
      };
      Alert.alert('Erro', msgs[e.code] || e.message);
    } finally {
      setSendingCode(false);
    }
  };

  const verifyCode = async () => {
    if (!code.trim() || code.length < 4) {
      Alert.alert('Erro', 'Introduz o código que recebeste por SMS.');
      return;
    }
    setVerifying(true);
    try {
      await confirmacao.confirm(code.trim());
    } catch (e) {
      const msgs = {
        'auth/invalid-verification-code': 'Código incorreto.',
        'auth/code-expired':              'Código expirado. Pede um novo.',
      };
      Alert.alert('Erro', msgs[e.code] || 'Código inválido.');
      setVerifying(false);
    }
  };

  const resetToPhone = () => { setVerificationId(null); setConfirmacao(null); setCode(''); };
  const fullNumber = `${countryCode}${phone.replace(/\s/g, '')}`;

  return (
    <View style={s.outer}>
      <StatusBar barStyle="dark-content" backgroundColor="#e6e6e6" translucent />

      <FirebaseRecaptchaVerifierModal
        ref={recaptchaVerifier}
        firebaseConfig={app.options}
        attemptInvisibleVerification={true}
      />

      <SafeAreaView style={s.safe}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

            <View style={s.header}>
              <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} color="#000" />
              </TouchableOpacity>
            </View>

            <View style={s.logoSection}>
              <View style={s.logoCircle}>
                <Ionicons name="phone-portrait" size={40} color="#00B4D8" />
              </View>
              <Text style={s.appName}>Domotic Core</Text>
              <Text style={s.appTagline}>{verificationId ? 'Verifica o teu número' : 'Entrar com telemóvel'}</Text>
            </View>

            {!verificationId && (
              <View style={s.card}>
                <Text style={s.cardTitle}>Número de telefone</Text>
                <Text style={s.cardSub}>Vamos enviar-te um código por SMS para confirmar o teu número.</Text>

                <Text style={s.label}>Indicativo do país</Text>
                <TouchableOpacity style={s.countryPicker} onPress={() => setShowCountryCodes(!showCountryCodes)}>
                  <Text style={s.countryPickerTxt}>{countryCodes.find(c => c.value === countryCode)?.label ?? countryCode}</Text>
                  <Ionicons name={showCountryCodes ? 'chevron-up' : 'chevron-down'} size={18} color="#999" />
                </TouchableOpacity>

                {showCountryCodes && (
                  <View style={s.dropdownBox}>
                    {countryCodes.map(c => (
                      <TouchableOpacity key={c.value} style={[s.dropdownItem, countryCode === c.value && s.dropdownItemActive]} onPress={() => { setCountryCode(c.value); setShowCountryCodes(false); }}>
                        <Text style={[s.dropdownItemTxt, countryCode === c.value && { color: '#00B4D8', fontWeight: '700' }]}>{c.label}</Text>
                        {countryCode === c.value && <Ionicons name="checkmark" size={18} color="#00B4D8" />}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                <Text style={s.label}>Número de telefone</Text>
                <View style={s.inputWrap}>
                  <Text style={s.inputPrefix}>{countryCode}</Text>
                  <View style={s.inputDivider} />
                  <TextInput style={s.input} placeholder="912 345 678" placeholderTextColor="#999" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={15} />
                </View>

                <TouchableOpacity style={[s.btnPrimary, (sendingCode || !phone.trim()) && s.btnDisabled]} onPress={sendCode} disabled={sendingCode || !phone.trim()} activeOpacity={0.8}>
                  {sendingCode ? <ActivityIndicator color="#fff" /> : (
                    <View style={s.btnRow}>
                      <Ionicons name="paper-plane-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
                      <Text style={s.btnPrimaryTxt}>Enviar código SMS</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {verificationId && (
              <View style={s.card}>
                <Text style={s.cardTitle}>Código de verificação</Text>
                <Text style={s.cardSub}>Enviámos um código SMS para{'\n'}<Text style={{ fontWeight: '700', color: '#00B4D8' }}>{fullNumber}</Text></Text>

                <Text style={s.label}>Código SMS</Text>
                <View style={s.codeInputWrap}>
                  <Ionicons name="keypad-outline" size={22} color="#00B4D8" style={{ marginRight: 12 }} />
                  <TextInput style={s.codeInput} placeholder="000000" placeholderTextColor="#CCC" value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} autoFocus textAlign="center" />
                </View>

                <TouchableOpacity style={[s.btnPrimary, (verifying || code.length < 4) && s.btnDisabled]} onPress={verifyCode} disabled={verifying || code.length < 4} activeOpacity={0.8}>
                  {verifying ? <ActivityIndicator color="#fff" /> : (
                    <View style={s.btnRow}>
                      <Ionicons name="checkmark-circle-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
                      <Text style={s.btnPrimaryTxt}>Confirmar código</Text>
                    </View>
                  )}
                </TouchableOpacity>

                <View style={s.resendRow}>
                  <TouchableOpacity onPress={resetToPhone} style={s.resendBtn}>
                    <Ionicons name="arrow-back-outline" size={16} color="#00B4D8" />
                    <Text style={s.resendTxt}>Trocar número</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={sendCode} disabled={sendingCode} style={s.resendBtn}>
                    {sendingCode ? <ActivityIndicator size="small" color="#00B4D8" /> : (
                      <>
                        <Ionicons name="refresh-outline" size={16} color="#00B4D8" />
                        <Text style={s.resendTxt}>Reenviar SMS</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View style={s.footer}>
              <Text style={s.footerTxt}>Preferes usar email?  </Text>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={s.footerLink}>Voltar ao login</Text>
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
  scroll: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  logoSection: { alignItems: 'center', marginBottom: 28 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  appName: { fontSize: 26, fontWeight: '800', color: '#00B4D8' },
  appTagline: { fontSize: 13, color: '#888', marginTop: 4 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  cardTitle: { fontSize: 22, fontWeight: '700', color: '#000', marginBottom: 8, textAlign: 'center' },
  cardSub: { fontSize: 14, color: '#777', textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 8, marginTop: 12 },
  countryPicker: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F5F5F5', borderRadius: 12, borderWidth: 1.5, borderColor: '#E0E0E0', paddingHorizontal: 16, height: 52, marginBottom: 4 },
  countryPickerTxt: { fontSize: 15, color: '#000', fontWeight: '500' },
  dropdownBox: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1.5, borderColor: '#E0E0E0', marginBottom: 8, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  dropdownItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  dropdownItemActive: { backgroundColor: '#F0FBFF' },
  dropdownItemTxt: { fontSize: 15, color: '#333' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', borderRadius: 12, borderWidth: 1.5, borderColor: '#E0E0E0', paddingHorizontal: 16, height: 52, marginBottom: 4 },
  inputPrefix: { fontSize: 15, fontWeight: '600', color: '#00B4D8' },
  inputDivider: { width: 1, height: 24, backgroundColor: '#DDD', marginHorizontal: 12 },
  input: { flex: 1, fontSize: 15, color: '#000' },
  codeInputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', borderRadius: 12, borderWidth: 1.5, borderColor: '#00B4D8', paddingHorizontal: 16, height: 68, marginBottom: 4 },
  codeInput: { flex: 1, color: '#000', fontWeight: '700', fontSize: 24, letterSpacing: 8 },
  btnPrimary: { backgroundColor: '#00B4D8', borderRadius: 12, height: 52, justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  btnDisabled: { opacity: 0.5 },
  btnPrimaryTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  btnRow: { flexDirection: 'row', alignItems: 'center' },
  resendRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  resendBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8 },
  resendTxt: { fontSize: 13, color: '#00B4D8', fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  footerTxt: { fontSize: 14, color: '#666' },
  footerLink: { fontSize: 14, color: '#00B4D8', fontWeight: '700' },
});