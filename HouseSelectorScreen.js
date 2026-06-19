// HouseSelectorScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  StatusBar, SafeAreaView, Modal, TextInput, Alert,
  Switch, Image, Animated, PanResponder, Dimensions, useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  signOut, updatePassword,
  reauthenticateWithCredential, EmailAuthProvider,
} from 'firebase/auth';
import { auth, db } from './firebaseConfig';
import {
  collection, addDoc, getDocs, deleteDoc,
  doc, query, where, updateDoc,
} from 'firebase/firestore';
import * as ImagePicker from 'expo-image-picker';

const { width: SW, height: SH } = Dimensions.get('window');
// Altura fixa de todos os bottom-sheets — igual ao HomeScreen
const SHEET_HEIGHT = SH * 0.9;

export default function HouseSelectorScreen({ user, navigation, sharedSettings, setSharedSettings }) {

  // ─── Casas ────────────────────────────────────────────────────────────────
  const [houses, setHouses]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [houseName, setHouseName]       = useState('');
  const [houseImageUri, setHouseImageUri] = useState(null);
  const [houseIcon, setHouseIcon]       = useState('🏠');
  const [directPickerHouse, setDirectPickerHouse] = useState(null);
  const [zoomImageUri, setZoomImageUri] = useState(null);

  // Visibilidade dos modais
  const [addVisible,  setAddVisible]  = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [imgVisible,  setImgVisible]  = useState(false);
  const [dirVisible,  setDirVisible]  = useState(false);
  const [zoomVisible, setZoomVisible] = useState(false);

  const houseIcons = ['🏠','🏡','🏘️','🏗️','🏢','🏬','🏣','🏤','🏥','🏦','🏨','🏩','🏪','🏫','🏭','🏰','🏯','⛪'];

  // ─── Definições — lidas/escritas do estado partilhado (App.js) ────────────
  const setSetting = (key, val) => setSharedSettings?.(p => ({ ...p, [key]: val }));
  const notificationsEnabled = sharedSettings?.notificationsEnabled ?? true;
  const selectedTheme        = sharedSettings?.selectedTheme ?? 'light';
  const username             = sharedSettings?.username || user?.displayName || 'Nome do Utilizador';
  const avatarType           = sharedSettings?.avatarType ?? 'icon';
  const selectedAvatar       = sharedSettings?.selectedAvatar ?? 'person-circle';
  const avatarImageUri       = sharedSettings?.avatarImageUri ?? null;

  // UI local das definições
  const [settingsPage, setSettingsPage]   = useState(false);
  const [editingUsername, setEditingUsername] = useState(false);
  const [tempUsername, setTempUsername]   = useState('');
  const [avaVisible, setAvaVisible]       = useState(false);
  const [pwdVisible, setPwdVisible]       = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword]     = useState('');
  const [confirmPwd, setConfirmPwd]       = useState('');
  const [showCurPwd, setShowCurPwd]       = useState(false);
  const [showNewPwd, setShowNewPwd]       = useState(false);
  const [showConPwd, setShowConPwd]       = useState(false);

  const avatarIcons  = ['person-circle','happy','heart-circle','star','rocket','game-controller','bicycle','football','musical-notes','camera','paw','leaf'];
  const avatarEmojis = ['😊','🎮','🚀','⭐','🎨','🎵','🏀','🎭','🌟','🔥','💎','🎯'];

  // ─── Tema ─────────────────────────────────────────────────────────────────
  const deviceColorScheme = useColorScheme() ?? 'light';

  const getTheme = () => {
    const isDark = selectedTheme === 'dark' ||
                  (selectedTheme === 'device' && deviceColorScheme === 'dark');
    if (isDark) return {
      bg: '#1a1a1a', card: '#2d2d2d', text: '#E8E8E8', sub: '#A0A0A0',
      border: '#404040', bar: 'light-content', btnBg: '#2d2d2d',
      btnBorder: '#555', btnText: '#FFFFFF', active: '#333', activeBorder: '#FFFFFF',
    };
    return {
      bg: '#e6e6e6', card: '#ffffff', text: '#000000', sub: '#666666',
      border: '#D0D0D0', bar: 'dark-content', btnBg: '#F5F5F5',
      btnBorder: '#00B4D8', btnText: '#00B4D8', active: '#00B4D8', activeBorder: '#00B4D8',
    };
  };
  const T = getTheme();

  // ─── Animated values (um par por modal) ───────────────────────────────────
  const addSlide  = useRef(new Animated.Value(1000)).current;
  const addBd     = useRef(new Animated.Value(0)).current;
  const editSlide = useRef(new Animated.Value(1000)).current;
  const editBd    = useRef(new Animated.Value(0)).current;
  const imgSlide  = useRef(new Animated.Value(1000)).current;
  const imgBd     = useRef(new Animated.Value(0)).current;
  const dirSlide  = useRef(new Animated.Value(1000)).current;
  const dirBd     = useRef(new Animated.Value(0)).current;
  const avaSlide  = useRef(new Animated.Value(1000)).current;
  const avaBd     = useRef(new Animated.Value(0)).current;
  const pwdSlide  = useRef(new Animated.Value(1000)).current;
  const pwdBd     = useRef(new Animated.Value(0)).current;

  // ─── open/close helpers ───────────────────────────────────────────────────
  const openSheet = (setVis, slide, bd) => {
    slide.setValue(1000); bd.setValue(0);
    setVis(true);
    Animated.parallel([
      Animated.timing(slide, { toValue: 0, duration: 250, useNativeDriver: true }),
      Animated.timing(bd,    { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start();
  };

  const closeSheet = (setVis, slide, bd, after) => {
    Animated.parallel([
      Animated.timing(slide, { toValue: 1000, duration: 250, useNativeDriver: true }),
      Animated.timing(bd,    { toValue: 0,    duration: 250, useNativeDriver: true }),
    ]).start(() => { setVis(false); after?.(); });
  };

  // ─── PanResponders — criados uma só vez com useRef ────────────────────────
  // Cada um usa a sua própria dupla slide/bd e o seu próprio setVisible.
  // Para evitar closures stale, referenciamos os Animated values (refs estáveis)
  // e as funções setVisible (setters React, estáveis).
  const makePan = (slide, bd, setVis, after) => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, g) => g.dy > 8,
    onPanResponderMove: (_, g) => {
      if (g.dy > 0) {
        slide.setValue(g.dy);
        bd.setValue(Math.max(0, 1 - g.dy / 400));
      }
    },
    onPanResponderRelease: (_, g) => {
      if (g.dy > 150 || g.vy > 0.8) {
        Animated.parallel([
          Animated.timing(slide, { toValue: 1000, duration: 200, useNativeDriver: true }),
          Animated.timing(bd,    { toValue: 0,    duration: 200, useNativeDriver: true }),
        ]).start(() => { setVis(false); after?.(); });
      } else {
        Animated.parallel([
          Animated.spring(slide, { toValue: 0, useNativeDriver: true, tension: 80, friction: 12 }),
          Animated.timing(bd,    { toValue: 1, duration: 150, useNativeDriver: true }),
        ]).start();
      }
    },
  });

  const addPan  = useRef(makePan(addSlide,  addBd,  setAddVisible,  () => setHouseName(''))).current;
  const editPan = useRef(makePan(editSlide, editBd, setEditVisible, () => { setHouseName(''); setSelectedHouse(null); })).current;
  const imgPan  = useRef(makePan(imgSlide,  imgBd,  setImgVisible)).current;
  const dirPan  = useRef(makePan(dirSlide,  dirBd,  setDirVisible,  () => setDirectPickerHouse(null))).current;
  const avaPan  = useRef(makePan(avaSlide,  avaBd,  setAvaVisible)).current;
  const pwdPan  = useRef(makePan(pwdSlide,  pwdBd,  setPwdVisible)).current;

  // ─── Firebase ─────────────────────────────────────────────────────────────
  useEffect(() => { loadHouses(); }, []);

  const loadHouses = async () => {
    try {
      const q = query(collection(db, 'houses'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      setHouses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const addHouse = async () => {
    if (!houseName.trim()) { Alert.alert('Erro', 'Insere um nome para a casa'); return; }
    try {
      const data = { name: houseName, userId: user.uid, icon: houseImageUri ? null : houseIcon, imageUri: houseImageUri || null, createdAt: new Date().toISOString() };
      const ref = await addDoc(collection(db, 'houses'), data);
      setHouses(p => [...p, { id: ref.id, ...data }]);
      closeSheet(setAddVisible, addSlide, addBd, () => { setHouseName(''); setHouseImageUri(null); setHouseIcon('🏠'); });
    } catch { Alert.alert('Erro', 'Não foi possível adicionar a casa'); }
  };

  const openEdit = (house) => {
    setSelectedHouse(house);
    setHouseName(house.name);
    setHouseIcon(house.icon || '🏠');
    setHouseImageUri(house.imageUri || null);
    openSheet(setEditVisible, editSlide, editBd);
  };

  const updateHouse = async () => {
    if (!houseName.trim()) { Alert.alert('Erro', 'Insere um nome'); return; }
    try {
      const data = { name: houseName, icon: houseImageUri ? null : houseIcon, imageUri: houseImageUri || null };
      await updateDoc(doc(db, 'houses', selectedHouse.id), data);
      setHouses(p => p.map(h => h.id === selectedHouse.id ? { ...h, ...data } : h));
      closeSheet(setEditVisible, editSlide, editBd, () => { setHouseName(''); setSelectedHouse(null); setHouseImageUri(null); setHouseIcon('🏠'); });
    } catch { Alert.alert('Erro', 'Não foi possível atualizar'); }
  };

  const deleteHouse = () => {
    Alert.alert('Apagar Casa', `Apagar "${selectedHouse.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: async () => {
        try {
          await deleteDoc(doc(db, 'houses', selectedHouse.id));
          setHouses(p => p.filter(h => h.id !== selectedHouse.id));
          closeSheet(setEditVisible, editSlide, editBd, () => setSelectedHouse(null));
        } catch { Alert.alert('Erro', 'Não foi possível apagar'); }
      }},
    ]);
  };

  // ─── Picker de imagem da casa ─────────────────────────────────────────────
  const openDirect = (house) => {
    setDirectPickerHouse(house);
    setHouseIcon(house.icon || '🏠');
    setHouseImageUri(house.imageUri || null);
    openSheet(setDirVisible, dirSlide, dirBd);
  };

  const saveDirectImg = async (uri, icon) => {
    if (!directPickerHouse) return;
    try {
      const data = { icon: uri ? null : icon, imageUri: uri || null };
      await updateDoc(doc(db, 'houses', directPickerHouse.id), data);
      setHouses(p => p.map(h => h.id === directPickerHouse.id ? { ...h, ...data } : h));
    } catch { Alert.alert('Erro', 'Não foi possível atualizar a imagem'); }
    closeSheet(setDirVisible, dirSlide, dirBd, () => setDirectPickerHouse(null));
  };

  const launchGallery = async (onUri) => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1,1], quality: 0.8 });
    if (!r.canceled) onUri(r.assets[0].uri);
  };
  const launchCamera = async (onUri) => {
    const r = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1,1], quality: 0.8 });
    if (!r.canceled) onUri(r.assets[0].uri);
  };

  // ─── Change password ──────────────────────────────────────────────────────
  const handleChangePwd = async () => {
    if (!currentPassword.trim() || !newPassword.trim() || !confirmPwd.trim()) { Alert.alert('Erro','Preenche todos os campos'); return; }
    if (newPassword.length < 6) { Alert.alert('Erro','Nova password deve ter pelo menos 6 caracteres'); return; }
    if (newPassword !== confirmPwd) { Alert.alert('Erro','As passwords não coincidem'); return; }
    if (currentPassword === newPassword) { Alert.alert('Erro','Nova password deve ser diferente da atual'); return; }
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword));
      await updatePassword(user, newPassword);
      Alert.alert('Sucesso','Password alterada com sucesso!');
      setCurrentPassword(''); setNewPassword(''); setConfirmPwd('');
      closeSheet(setPwdVisible, pwdSlide, pwdBd);
    } catch (e) {
      const map = { 'auth/wrong-password':'Password atual incorreta', 'auth/weak-password':'Nova password muito fraca', 'auth/requires-recent-login':'Por segurança, faz login novamente' };
      Alert.alert('Erro', map[e.code] || 'Erro ao alterar password');
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // PÁGINA DE DEFINIÇÕES
  // ═══════════════════════════════════════════════════════════════════════════
  if (settingsPage) {
    return (
      <View style={[s.outer, { backgroundColor: T.bg }]}>
        <StatusBar barStyle={T.bar} backgroundColor={T.bg} translucent />
        <SafeAreaView style={[s.container, { backgroundColor: T.bg }]}>

          <View style={[s.settingsHeader, { backgroundColor: T.bg }]}>
            <TouchableOpacity style={s.hdrBtn} onPress={() => setSettingsPage(false)}>
              <Ionicons name="arrow-back" size={24} color={T.text} />
            </TouchableOpacity>
            <Text style={[s.settingsTitle, { color: T.text }]}>Definições</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 50 }}>

            {/* Avatar */}
            <View style={s.profileSection}>
              <TouchableOpacity style={s.avatarWrap} onPress={() => openSheet(setAvaVisible, avaSlide, avaBd)}>
                {avatarType === 'icon'  && <Ionicons name={selectedAvatar} size={80} color="#00B4D8" />}
                {avatarType === 'emoji' && <Text style={s.avatarEmoji}>{selectedAvatar}</Text>}
                {avatarType === 'image' && avatarImageUri && <Image source={{ uri: avatarImageUri }} style={s.avatarImg} />}
                <View style={s.avatarBadge}><Ionicons name="camera" size={16} color="#fff" /></View>
              </TouchableOpacity>
              {editingUsername ? (
                <View style={{ width: '80%' }}>
                  <TextInput
                    style={[s.usernameInput, { backgroundColor: T.btnBg, color: T.text, borderColor: T.activeBorder }]}
                    value={tempUsername} onChangeText={setTempUsername}
                    placeholder="Nome do utilizador" placeholderTextColor={T.sub}
                    autoFocus
                    onBlur={() => { if (tempUsername.trim()) setSetting('username', tempUsername); setEditingUsername(false); }}
                  />
                </View>
              ) : (
                <TouchableOpacity style={[s.usernameRow, { backgroundColor: T.btnBg }]} onPress={() => { setTempUsername(username); setEditingUsername(true); }}>
                  <Text style={[s.usernameText, { color: T.text }]}>{username}</Text>
                  <Ionicons name="pencil" size={16} color={T.btnText} />
                </TouchableOpacity>
              )}
            </View>

            {/* Conta */}
            <View style={s.section}>
              <Text style={[s.sectionTitle, { color: '#00B4D8' }]}>Conta</Text>
              <View style={[s.emailRow, { backgroundColor: T.btnBg, borderColor: T.btnBorder }]}>
                <Ionicons name="mail-outline" size={20} color="#00B4D8" />
                <Text style={[s.emailText, { color: T.text }]} numberOfLines={1}>{user?.email}</Text>
              </View>
              <TouchableOpacity style={[s.pwdRow, { backgroundColor: T.btnBg, borderColor: T.btnBorder }]} onPress={() => openSheet(setPwdVisible, pwdSlide, pwdBd)}>
                <Ionicons name="lock-closed-outline" size={20} color={T.btnText} />
                <Text style={[s.rowText, { color: T.btnText }]}>Alterar Password</Text>
                <Ionicons name="chevron-forward" size={20} color={T.btnText} />
              </TouchableOpacity>
            </View>

            {/* Notificações */}
            <View style={s.section}>
              <View style={[s.switchRow, { backgroundColor: T.btnBg }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="notifications-outline" size={20} color="#00B4D8" style={{ marginRight: 8 }} />
                  <Text style={[s.sectionTitle, { color: '#00B4D8', marginBottom: 0 }]}>Notificações</Text>
                </View>
                <Switch value={notificationsEnabled} onValueChange={v => setSetting('notificationsEnabled', v)} trackColor={{ false: '#D1D1D1', true: '#00B4D8' }} thumbColor="#fff" />
              </View>
            </View>

            {/* Tema */}
            <View style={s.section}>
              <Text style={[s.sectionTitle, { color: '#00B4D8' }]}>Tema da Aplicação</Text>
              <View style={s.themeRow}>
                {[{ k:'light', l:'Claro', i:'sunny' }, { k:'dark', l:'Escuro', i:'moon' }].map(t => (
                  <TouchableOpacity key={t.k}
                    style={[s.themeBtn, { backgroundColor: selectedTheme === t.k ? T.active : T.btnBg, borderColor: selectedTheme === t.k ? T.activeBorder : T.btnBorder }]}
                    onPress={() => setSetting('selectedTheme', t.k)}>
                    <Ionicons name={t.i} size={20} color={selectedTheme === t.k ? '#fff' : T.btnText} />
                    <Text style={[s.themeTxt, { color: selectedTheme === t.k ? '#fff' : T.btnText }]}>{t.l}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Logout */}
            <TouchableOpacity style={s.logoutBtn} onPress={async () => { try { await signOut(auth); } catch { Alert.alert('Erro','Não foi possível sair'); } }}>
              <Ionicons name="log-out-outline" size={20} color="#EF5350" />
              <Text style={s.logoutTxt}>Sair da conta</Text>
            </TouchableOpacity>

          </ScrollView>
        </SafeAreaView>

        {/* ── Modal alterar password ── */}
        <Modal animationType="none" transparent visible={pwdVisible} onRequestClose={() => closeSheet(setPwdVisible, pwdSlide, pwdBd)} statusBarTranslucent>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: pwdBd, backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => closeSheet(setPwdVisible, pwdSlide, pwdBd)} />
          </Animated.View>
          <Animated.View style={[s.sheet, { transform: [{ translateY: pwdSlide }] }]}>
            <View style={[s.sheetWrap, { backgroundColor: T.bg }]}>
              <View {...pwdPan.panHandlers} style={s.handleArea}>
                <View style={s.handle} />
              </View>
              <Text style={[s.sheetTitle, { color: T.text }]}>Alterar Password</Text>
              <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
                <View style={s.sheetContent}>
                  {[
                    { label:'Password Atual', val:currentPassword, set:setCurrentPassword, show:showCurPwd, setShow:setShowCurPwd, icon:'lock-closed-outline' },
                    { label:'Nova Password', val:newPassword, set:setNewPassword, show:showNewPwd, setShow:setShowNewPwd, icon:'key-outline' },
                    { label:'Confirmar Nova Password', val:confirmPwd, set:setConfirmPwd, show:showConPwd, setShow:setShowConPwd, icon:'key-outline' },
                  ].map((f, i) => (
                    <View key={i}>
                      <Text style={[s.label, { color: T.text }]}>{f.label}</Text>
                      <View style={[s.pwdInputWrap, { backgroundColor: T.card, borderColor: T.border }]}>
                        <Ionicons name={f.icon} size={20} color="#00B4D8" style={{ marginRight: 12 }} />
                        <TextInput style={[s.pwdInput, { color: T.text }]} value={f.val} onChangeText={f.set} secureTextEntry={!f.show} autoCapitalize="none" placeholderTextColor={T.sub} />
                        <TouchableOpacity onPress={() => f.setShow(!f.show)}>
                          <Ionicons name={f.show ? 'eye-outline' : 'eye-off-outline'} size={20} color={T.sub} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                  <View style={s.btns}>
                    <TouchableOpacity style={[s.btn, s.btnCancel]} onPress={() => { setCurrentPassword(''); setNewPassword(''); setConfirmPwd(''); closeSheet(setPwdVisible, pwdSlide, pwdBd); }}>
                      <Text style={s.btnCancelTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[s.btn, s.btnConfirm]} onPress={handleChangePwd}>
                      <Text style={s.btnConfirmTxt}>Confirmar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </View>
          </Animated.View>
        </Modal>

        {/* ── Modal avatar ── */}
        <Modal animationType="none" transparent visible={avaVisible} onRequestClose={() => closeSheet(setAvaVisible, avaSlide, avaBd)} statusBarTranslucent>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: avaBd, backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => closeSheet(setAvaVisible, avaSlide, avaBd)} />
          </Animated.View>
          <Animated.View style={[s.sheet, { transform: [{ translateY: avaSlide }] }]}>
            <View style={[s.sheetWrap, { backgroundColor: T.bg }]}>
              <View {...avaPan.panHandlers} style={s.handleArea}>
                <View style={s.handle} />
              </View>
              <Text style={[s.sheetTitle, { color: T.text }]}>Escolher Avatar</Text>
              <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
                <View style={s.sheetContent}>
                  <Text style={[s.subTitle, { color: T.sub }]}>Foto</Text>
                  <View style={s.photoRow}>
                    <TouchableOpacity style={[s.photoBtn, { borderColor: T.btnBorder, backgroundColor: T.btnBg }]} onPress={() => launchCamera(uri => { setSetting('avatarType','image'); setSetting('avatarImageUri',uri); closeSheet(setAvaVisible,avaSlide,avaBd); })}>
                      <Ionicons name="camera" size={32} color="#00B4D8" /><Text style={s.photoBtnTxt}>Câmara</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[s.photoBtn, { borderColor: T.btnBorder, backgroundColor: T.btnBg }]} onPress={() => launchGallery(uri => { setSetting('avatarType','image'); setSetting('avatarImageUri',uri); closeSheet(setAvaVisible,avaSlide,avaBd); })}>
                      <Ionicons name="images" size={32} color="#00B4D8" /><Text style={s.photoBtnTxt}>Galeria</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={[s.subTitle, { color: T.sub }]}>Ícones</Text>
                  <View style={s.grid}>
                    {avatarIcons.map(icon => (
                      <TouchableOpacity key={icon} style={[s.gridItem, avatarType==='icon'&&selectedAvatar===icon&&s.gridItemActive]} onPress={() => { setSetting('avatarType','icon'); setSetting('selectedAvatar',icon); closeSheet(setAvaVisible,avaSlide,avaBd); }}>
                        <Ionicons name={icon} size={30} color="#00B4D8" />
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={[s.subTitle, { color: T.sub }]}>Emojis</Text>
                  <View style={s.grid}>
                    {avatarEmojis.map(emoji => (
                      <TouchableOpacity key={emoji} style={[s.gridItem, avatarType==='emoji'&&selectedAvatar===emoji&&s.gridItemActive]} onPress={() => { setSetting('avatarType','emoji'); setSetting('selectedAvatar',emoji); closeSheet(setAvaVisible,avaSlide,avaBd); }}>
                        <Text style={s.gridEmoji}>{emoji}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity style={s.closeBtn} onPress={() => closeSheet(setAvaVisible,avaSlide,avaBd)}>
                    <Text style={s.closeBtnTxt}>Fechar</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </Animated.View>
        </Modal>
      </View>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ECRÃ PRINCIPAL
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <View style={[s.outer, { backgroundColor: T.bg }]}>
      <StatusBar barStyle={T.bar} backgroundColor={T.bg} translucent />
      <SafeAreaView style={[s.container, { backgroundColor: T.bg }]}>

        <View style={[s.header, { backgroundColor: T.bg }]}>
          <View style={s.logo}>
            <Ionicons name="home" size={20} color="#00B4D8" />
            <Text style={s.logoTxt}>Domotic Core</Text>
          </View>
          <TouchableOpacity style={s.profileBtn} onPress={() => setSettingsPage(true)}>
            <Ionicons name="person-circle-outline" size={32} color={T.text} />
          </TouchableOpacity>
        </View>

        <Text style={[s.pageTitle, { color: T.text }]}>Casas</Text>

        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
          {loading ? (
            <View style={s.center}><Text style={{ color: T.sub, fontSize: 16 }}>A carregar casas...</Text></View>
          ) : houses.length === 0 ? (
            <View style={s.center}>
              <Ionicons name="home-outline" size={80} color="#CCC" />
              <Text style={[s.emptyTitle, { color: T.sub }]}>Nenhuma casa</Text>
              <Text style={{ color: T.sub, fontSize: 14, marginTop: 8 }}>Adiciona a tua primeira casa!</Text>
            </View>
          ) : houses.map(house => (
            <View key={house.id} style={s.houseRow}>
              <TouchableOpacity
                style={s.houseIconWrap}
                onPress={() => { if (house.imageUri) { setZoomImageUri(house.imageUri); setZoomVisible(true); } }}
                onLongPress={() => openDirect(house)}
                delayLongPress={400}
                activeOpacity={house.imageUri ? 0.7 : 1}
              >
                {house.imageUri
                  ? <Image source={{ uri: house.imageUri }} style={s.houseImg} />
                  : <Text style={s.houseIconEmoji}>{house.icon || '🏠'}</Text>
                }
                <View style={s.houseEditBadge}><Ionicons name="pencil" size={8} color="#fff" /></View>
              </TouchableOpacity>
              <TouchableOpacity style={[s.houseCard, { backgroundColor: T.card }]} onPress={() => navigation.navigate('Home', { houseName: house.name, houseId: house.id })} onLongPress={() => openEdit(house)} delayLongPress={500} activeOpacity={0.7}>
                <Text style={[s.houseName, { color: T.text }]}>{house.name}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>

        <TouchableOpacity style={s.addFab} onPress={() => { setHouseImageUri(null); setHouseIcon('🏠'); setHouseName(''); openSheet(setAddVisible, addSlide, addBd); }}>
          <Ionicons name="add" size={28} color="#00B4D8" />
          <Text style={s.addFabTxt}>Adicionar</Text>
        </TouchableOpacity>

        {/* ── MODAL ADICIONAR CASA ── */}
        <Modal animationType="none" transparent visible={addVisible} onRequestClose={() => closeSheet(setAddVisible, addSlide, addBd, () => setHouseName(''))} statusBarTranslucent>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: addBd, backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => closeSheet(setAddVisible, addSlide, addBd, () => setHouseName(''))} />
          </Animated.View>
          <Animated.View style={[s.sheet, { transform: [{ translateY: addSlide }] }]}>
            <View style={[s.sheetWrap, { backgroundColor: T.bg }]}>
              <View {...addPan.panHandlers} style={s.handleArea}>
                <View style={s.handle} />
              </View>
              <Text style={[s.sheetTitle, { color: T.text }]}>Adicionar Casa</Text>
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ flex: 1 }}>
                <View style={s.sheetContent}>
                  {/* Imagem */}
                  <Text style={[s.label, { color: T.text }]}>Imagem da Casa</Text>
                  <TouchableOpacity style={[s.imgPickerRow, { backgroundColor: T.btnBg, borderColor: T.border }]} onPress={() => openSheet(setImgVisible, imgSlide, imgBd)}>
                    {houseImageUri
                      ? <Image source={{ uri: houseImageUri }} style={s.imgPreview} />
                      : <View style={s.imgPlaceholder}><Text style={{ fontSize: 28 }}>{houseIcon}</Text><View style={s.imgPlusOverlay}><Ionicons name="camera" size={14} color="#fff" /></View></View>
                    }
                    <Text style={[s.imgPickerTxt, { color: T.btnText }]}>{houseImageUri ? 'Alterar imagem' : 'Adicionar imagem'}</Text>
                  </TouchableOpacity>
                  {/* Nome */}
                  <Text style={[s.label, { color: T.text, marginTop: 16 }]}>Nome da Casa</Text>
                  <TextInput style={[s.input, { backgroundColor: T.btnBg, color: T.text, borderColor: T.border }]} placeholder="Ex: Casa do Zé" value={houseName} onChangeText={setHouseName} placeholderTextColor={T.sub} autoFocus />
                  <View style={s.btns}>
                    <TouchableOpacity style={[s.btn, s.btnCancel]} onPress={() => closeSheet(setAddVisible, addSlide, addBd, () => setHouseName(''))}>
                      <Text style={s.btnCancelTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[s.btn, s.btnConfirm]} onPress={addHouse}>
                      <Text style={s.btnConfirmTxt}>Adicionar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </View>
          </Animated.View>
        </Modal>

        {/* ── MODAL DEFINIÇÕES DA CASA ── */}
        <Modal animationType="none" transparent visible={editVisible} onRequestClose={() => closeSheet(setEditVisible, editSlide, editBd, () => { setHouseName(''); setSelectedHouse(null); })} statusBarTranslucent>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: editBd, backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => closeSheet(setEditVisible, editSlide, editBd, () => { setHouseName(''); setSelectedHouse(null); })} />
          </Animated.View>
          <Animated.View style={[s.sheet, { transform: [{ translateY: editSlide }] }]}>
            <View style={[s.sheetWrap, { backgroundColor: T.bg }]}>
              <View {...editPan.panHandlers} style={s.handleArea}>
                <View style={s.handle} />
              </View>
              <Text style={[s.sheetTitle, { color: T.text }]}>Definições da Casa</Text>
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ flex: 1 }}>
                <View style={s.sheetContent}>
                  <Text style={[s.label, { color: T.text }]}>Imagem da Casa</Text>
                  <TouchableOpacity style={[s.imgPickerRow, { backgroundColor: T.btnBg, borderColor: T.border }]} onPress={() => openSheet(setImgVisible, imgSlide, imgBd)}>
                    {houseImageUri
                      ? <Image source={{ uri: houseImageUri }} style={s.imgPreview} />
                      : <View style={s.imgPlaceholder}><Text style={{ fontSize: 28 }}>{houseIcon}</Text><View style={s.imgPlusOverlay}><Ionicons name="camera" size={14} color="#fff" /></View></View>
                    }
                    <Text style={[s.imgPickerTxt, { color: T.btnText }]}>{houseImageUri ? 'Alterar imagem' : 'Adicionar imagem'}</Text>
                  </TouchableOpacity>
                  <Text style={[s.label, { color: T.text, marginTop: 16 }]}>Nome da Casa</Text>
                  <TextInput style={[s.input, { backgroundColor: T.btnBg, color: T.text, borderColor: T.border }]} placeholder="Ex: Casa do Zé" value={houseName} onChangeText={setHouseName} placeholderTextColor={T.sub} />
                  <View style={s.btns}>
                    <TouchableOpacity style={[s.btn, s.btnCancel]} onPress={() => closeSheet(setEditVisible, editSlide, editBd, () => { setHouseName(''); setSelectedHouse(null); })}>
                      <Text style={s.btnCancelTxt}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[s.btn, s.btnConfirm]} onPress={updateHouse}>
                      <Text style={s.btnConfirmTxt}>Atualizar</Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity style={s.deleteBtn} onPress={deleteHouse}>
                    <Ionicons name="trash-outline" size={20} color="#F44336" />
                    <Text style={s.deleteTxt}>Apagar Casa</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </Animated.View>
        </Modal>

        {/* ── MODAL IMAGEM DA CASA (dentro de add/edit) ── */}
        <Modal animationType="none" transparent visible={imgVisible} onRequestClose={() => closeSheet(setImgVisible, imgSlide, imgBd)} statusBarTranslucent>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: imgBd, backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => closeSheet(setImgVisible, imgSlide, imgBd)} />
          </Animated.View>
          <Animated.View style={[s.sheet, { transform: [{ translateY: imgSlide }] }]}>
            <View style={[s.sheetWrap, { backgroundColor: T.bg }]}>
              <View {...imgPan.panHandlers} style={s.handleArea}>
                <View style={s.handle} />
              </View>
              <Text style={[s.sheetTitle, { color: T.text }]}>Imagem da Casa</Text>
              <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
                <View style={s.sheetContent}>
                  <Text style={[s.subTitle, { color: T.sub }]}>Foto</Text>
                  <View style={s.photoRow}>
                    <TouchableOpacity style={[s.photoBtn, { borderColor: T.btnBorder, backgroundColor: T.btnBg }]} onPress={() => launchCamera(uri => { setHouseImageUri(uri); closeSheet(setImgVisible,imgSlide,imgBd); })}>
                      <Ionicons name="camera" size={32} color="#00B4D8" /><Text style={s.photoBtnTxt}>Câmara</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[s.photoBtn, { borderColor: T.btnBorder, backgroundColor: T.btnBg }]} onPress={() => launchGallery(uri => { setHouseImageUri(uri); closeSheet(setImgVisible,imgSlide,imgBd); })}>
                      <Ionicons name="images" size={32} color="#00B4D8" /><Text style={s.photoBtnTxt}>Galeria</Text>
                    </TouchableOpacity>
                  </View>
                  {houseImageUri && (
                    <TouchableOpacity style={s.removeImg} onPress={() => { setHouseImageUri(null); closeSheet(setImgVisible,imgSlide,imgBd); }}>
                      <Ionicons name="trash-outline" size={18} color="#F44336" />
                      <Text style={{ color: '#F44336', fontSize: 14, fontWeight: '500' }}>Remover foto</Text>
                    </TouchableOpacity>
                  )}
                  <Text style={[s.subTitle, { color: T.sub }]}>Ícone</Text>
                  <View style={s.grid}>
                    {houseIcons.map(icon => (
                      <TouchableOpacity key={icon} style={[s.gridItem, !houseImageUri&&houseIcon===icon&&s.gridItemActive]} onPress={() => { setHouseIcon(icon); setHouseImageUri(null); closeSheet(setImgVisible,imgSlide,imgBd); }}>
                        <Text style={s.gridEmoji}>{icon}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity style={s.closeBtn} onPress={() => closeSheet(setImgVisible,imgSlide,imgBd)}>
                    <Text style={s.closeBtnTxt}>Fechar</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </Animated.View>
        </Modal>

      </SafeAreaView>

      {/* ── ZOOM DE IMAGEM ── */}
      <Modal animationType="fade" transparent visible={zoomVisible} onRequestClose={() => setZoomVisible(false)} statusBarTranslucent>
        <TouchableOpacity style={s.zoomOverlay} activeOpacity={1} onPress={() => setZoomVisible(false)}>
          {zoomImageUri && <Image source={{ uri: zoomImageUri }} style={s.zoomImg} resizeMode="contain" />}
          <TouchableOpacity style={s.zoomClose} onPress={() => setZoomVisible(false)}>
            <Ionicons name="close-circle" size={36} color="#fff" />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* ── PICKER DIRETO (long press no ícone do card) ── */}
      <Modal animationType="none" transparent visible={dirVisible} onRequestClose={() => closeSheet(setDirVisible, dirSlide, dirBd, () => setDirectPickerHouse(null))} statusBarTranslucent>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: dirBd, backgroundColor: 'rgba(0,0,0,0.7)' }]}>
          <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => closeSheet(setDirVisible, dirSlide, dirBd, () => setDirectPickerHouse(null))} />
        </Animated.View>
        <Animated.View style={[s.sheet, { transform: [{ translateY: dirSlide }] }]}>
          <View style={[s.sheetWrap, { backgroundColor: T.bg }]}>
            <View {...dirPan.panHandlers} style={s.handleArea}>
              <View style={s.handle} />
            </View>
            <Text style={[s.sheetTitle, { color: T.text }]}>Alterar Imagem</Text>
            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              <View style={s.sheetContent}>
                <Text style={[s.subTitle, { color: T.sub }]}>Foto</Text>
                <View style={s.photoRow}>
                  <TouchableOpacity style={[s.photoBtn, { borderColor: T.btnBorder, backgroundColor: T.btnBg }]} onPress={() => launchCamera(uri => saveDirectImg(uri, null))}>
                    <Ionicons name="camera" size={32} color="#00B4D8" /><Text style={s.photoBtnTxt}>Câmara</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[s.photoBtn, { borderColor: T.btnBorder, backgroundColor: T.btnBg }]} onPress={() => launchGallery(uri => saveDirectImg(uri, null))}>
                    <Ionicons name="images" size={32} color="#00B4D8" /><Text style={s.photoBtnTxt}>Galeria</Text>
                  </TouchableOpacity>
                </View>
                {directPickerHouse?.imageUri && (
                  <TouchableOpacity style={s.removeImg} onPress={() => saveDirectImg(null, directPickerHouse?.icon || '🏠')}>
                    <Ionicons name="trash-outline" size={18} color="#F44336" />
                    <Text style={{ color: '#F44336', fontSize: 14, fontWeight: '500' }}>Remover foto</Text>
                  </TouchableOpacity>
                )}
                <Text style={[s.subTitle, { color: T.sub }]}>Ícone</Text>
                <View style={s.grid}>
                  {houseIcons.map(icon => (
                    <TouchableOpacity key={icon} style={[s.gridItem, !directPickerHouse?.imageUri&&(directPickerHouse?.icon||'🏠')===icon&&s.gridItemActive]} onPress={() => saveDirectImg(null, icon)}>
                      <Text style={s.gridEmoji}>{icon}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity style={s.closeBtn} onPress={() => closeSheet(setDirVisible,dirSlide,dirBd,() => setDirectPickerHouse(null))}>
                  <Text style={s.closeBtnTxt}>Fechar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  outer: { flex: 1 },
  container: { flex: 1 },

  // Header
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 8, paddingTop: 55 },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoTxt: { fontSize: 16, fontWeight: '700', color: '#00B4D8' },
  profileBtn: { padding: 4 },
  pageTitle: { fontSize: 32, fontWeight: '700', paddingHorizontal: 20, marginTop: 6, marginBottom: 4 },

  // Lista de casas
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 120 },
  center: { alignItems: 'center', paddingTop: 80 },
  emptyTitle: { fontSize: 20, fontWeight: '600', marginTop: 20 },
  houseRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  houseIconWrap: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginRight: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3, position: 'relative' },
  houseIconEmoji: { fontSize: 28 },
  houseImg: { width: 56, height: 56, borderRadius: 28 },
  houseEditBadge: { position: 'absolute', bottom: -2, right: -2, width: 18, height: 18, borderRadius: 9, backgroundColor: '#00B4D8', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#e6e6e6' },
  houseCard: { flex: 1, borderRadius: 16, padding: 20, justifyContent: 'center', minHeight: 70, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  houseName: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  addFab: { position: 'absolute', bottom: 40, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 6 },
  addFabTxt: { fontSize: 16, fontWeight: '600', color: '#00B4D8' },

  // Bottom sheet — altura FIXA = 90% do ecrã, igual ao HomeScreen
  sheet: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  sheetWrap: {
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    height: SHEET_HEIGHT,      // altura fixa garante que chega sempre ao fundo
    paddingBottom: 20,
  },
  handleArea: { paddingVertical: 12, alignItems: 'center' },
  handle: { width: 40, height: 5, backgroundColor: '#DDD', borderRadius: 3 },
  sheetTitle: { fontSize: 22, fontWeight: '700', marginBottom: 16, textAlign: 'center', paddingHorizontal: 24 },
  sheetContent: { paddingHorizontal: 24, paddingBottom: 40 },

  // Inputs / labels dentro dos sheets
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 4 },
  input: { borderWidth: 1, borderRadius: 12, padding: 16, fontSize: 16, marginBottom: 24 },
  btns: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  btn: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center' },
  btnCancel: { backgroundColor: '#F5F5F5' },
  btnCancelTxt: { fontSize: 16, fontWeight: '600', color: '#666' },
  btnConfirm: { backgroundColor: '#00B4D8' },
  btnConfirmTxt: { fontSize: 16, fontWeight: '600', color: '#fff' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderRadius: 12, backgroundColor: '#FFEBEE', borderWidth: 1, borderColor: '#F44336', marginTop: 8 },
  deleteTxt: { fontSize: 15, fontWeight: '600', color: '#F44336' },

  // Picker de imagem da casa
  imgPickerRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 12, padding: 12, borderWidth: 1, marginBottom: 8 },
  imgPreview: { width: 60, height: 60, borderRadius: 12 },
  imgPlaceholder: { width: 60, height: 60, borderRadius: 12, backgroundColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  imgPlusOverlay: { position: 'absolute', bottom: -4, right: -4, width: 22, height: 22, borderRadius: 11, backgroundColor: '#00B4D8', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  imgPickerTxt: { fontSize: 15, fontWeight: '600' },
  removeImg: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, marginBottom: 8 },

  // Zoom
  zoomOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', justifyContent: 'center', alignItems: 'center' },
  zoomImg: { width: '90%', height: '70%', borderRadius: 16 },
  zoomClose: { position: 'absolute', top: 60, right: 20 },

  // Password inputs
  pwdInputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 16 },
  pwdInput: { flex: 1, fontSize: 16, paddingVertical: 4 },

  // Grids de avatares / ícones
  subTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12, marginTop: 16 },
  photoRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  photoBtn: { flex: 1, borderRadius: 12, padding: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 2, gap: 8 },
  photoBtnTxt: { fontSize: 14, fontWeight: '600', color: '#00B4D8' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 8 },
  gridItem: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#E0E0E0' },
  gridItemActive: { borderColor: '#00B4D8', backgroundColor: '#E3F2FD' },
  gridEmoji: { fontSize: 26 },
  closeBtn: { backgroundColor: '#00B4D8', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 20, marginBottom: 8 },
  closeBtnTxt: { fontSize: 16, fontWeight: '600', color: '#fff' },

  // Definições
  settingsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, paddingTop: 55 },
  settingsTitle: { fontSize: 18, fontWeight: '700' },
  hdrBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  profileSection: { alignItems: 'center', paddingTop: 20, marginBottom: 24 },
  avatarWrap: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center', marginBottom: 16, position: 'relative', borderWidth: 3, borderColor: '#00B4D8' },
  avatarEmoji: { fontSize: 60 },
  avatarImg: { width: 114, height: 114, borderRadius: 57 },
  avatarBadge: { position: 'absolute', bottom: 0, right: 0, width: 36, height: 36, borderRadius: 18, backgroundColor: '#00B4D8', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },
  usernameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  usernameText: { fontSize: 20, fontWeight: '600' },
  usernameInput: { fontSize: 20, fontWeight: '600', textAlign: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 2 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  emailRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, padding: 16, borderWidth: 2, marginBottom: 12 },
  emailText: { fontSize: 15, fontWeight: '500', flex: 1 },
  pwdRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderRadius: 12, padding: 16, borderWidth: 2 },
  rowText: { fontSize: 14, fontWeight: '600', flex: 1 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 12 },
  themeRow: { flexDirection: 'row', gap: 10 },
  themeBtn: { flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, padding: 16, borderWidth: 2 },
  themeTxt: { fontSize: 13, fontWeight: '600' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FFEBEE', borderRadius: 12, padding: 16, marginTop: 8, borderWidth: 2, borderColor: '#EF5350' },
  logoutTxt: { fontSize: 16, fontWeight: '600', color: '#EF5350' },
});