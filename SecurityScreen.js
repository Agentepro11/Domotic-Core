// SecurityScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, ScrollView,
  StatusBar, SafeAreaView, ActivityIndicator, Alert,
  Animated, RefreshControl, Dimensions, Modal, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { ref, onValue, set } from 'firebase/database';
import { rtdb } from './firebaseConfig';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CORES = {
  DESARMADO: { bg: '#E8F5E9', text: '#2E7D32', icon: 'shield-checkmark', iconColor: '#43A047' },
  ARMADO:    { bg: '#FFF8E1', text: '#F57F17', icon: 'shield',            iconColor: '#FB8C00' },
  INTRUSO:   { bg: '#FFEBEE', text: '#C62828', icon: 'warning',           iconColor: '#E53935' },
};

export default function SecurityScreen({ navigation, user, sharedSettings }) {
  const db = rtdb;
  const themeColors = sharedSettings?.selectedTheme === 'dark'
    ? { background: '#1a1a1a', card: '#2a2a2a', text: '#fff', subtext: '#aaa', border: '#333' }
    : { background: '#e6e6e6', card: '#fff',    text: '#000', subtext: '#666', border: '#E0E0E0' };

  const [estado, setEstado]           = useState('DESARMADO');
  const [armado, setArmado]           = useState(false);
  const [alarme, setAlarme]           = useState(false);
  const [logs, setLogs]               = useState([]);
  const [loading, setLoading]         = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [refreshing, setRefreshing]   = useState(false);

  // Câmera
  const [cameraOnline, setCameraOnline]       = useState(false);
  const [streamUrl, setStreamUrl]             = useState(null);
  const [cameraExpandida, setCameraExpandida] = useState(false);
  const [cameraKey, setCameraKey]             = useState(0);

  // IPs
  const [ipsModalVisible, setIpsModalVisible] = useState(false);
  const [abaAtiva, setAbaAtiva]               = useState('ips'); // 'ips' ou 'cameras'
  const [ips, setIps] = useState([
    { id: '1', nome: 'ESP32 Principal', ip: '' },
  ]);
  const [cameras, setCameras] = useState([]);
  const [editandoIp, setEditandoIp]       = useState(null);
  const [editandoCam, setEditandoCam]     = useState(null);
  const [novoNome, setNovoNome]           = useState('');
  const [novoIp, setNovoIp]               = useState('');
  const [adicionandoIp, setAdicionandoIp]   = useState(false);
  const [adicionandoCam, setAdicionandoCam] = useState(false);
  const [cameraAtiva, setCameraAtiva]       = useState(null); // câmera selecionada para ver

  const pulseAnim = useRef(new Animated.Value(1)).current;

  // ── Carrega IPs do Firebase ────────────────────────────────────────────────
  useEffect(() => {
    const ipsRef = ref(db, '/seguranca/ips');
    const unsub = onValue(ipsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const lista = Object.entries(data).map(([id, val]) => ({ id, ...val }));
        setIps(lista);
      }
    });
    return () => unsub();
  }, []);

  // ── Carrega câmeras do Firebase ────────────────────────────────────────────
  useEffect(() => {
    const camRef = ref(db, '/seguranca/cameras');
    const unsub = onValue(camRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const lista = Object.entries(data).map(([id, val]) => ({ id, ...val }));
        setCameras(lista);
        if (!cameraAtiva && lista.length > 0) setCameraAtiva(lista[0]);
      }
    });
    return () => unsub();
  }, []);

  const guardarIp = async (id, nome, ip) => {
    await set(ref(db, `/seguranca/ips/${id}`), { nome, ip });
  };

  const adicionarIp = async () => {
    if (!novoNome.trim() || !novoIp.trim()) { Alert.alert('Erro', 'Preenche o nome e o IP'); return; }
    const id = Date.now().toString();
    await set(ref(db, `/seguranca/ips/${id}`), { nome: novoNome.trim(), ip: novoIp.trim() });
    setNovoNome(''); setNovoIp(''); setAdicionandoIp(false);
  };

  const apagarIp = (id) => {
    Alert.alert('Apagar', 'Tens a certeza?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: () => set(ref(db, `/seguranca/ips/${id}`), null) },
    ]);
  };

  const guardarEdicao = async () => {
    if (!novoNome.trim() || !novoIp.trim()) return;
    await guardarIp(editandoIp.id, novoNome.trim(), novoIp.trim());
    setEditandoIp(null); setNovoNome(''); setNovoIp('');
  };

  // ── Gestão de câmeras ──────────────────────────────────────────────────────
  const adicionarCamera = async () => {
    if (!novoNome.trim() || !novoIp.trim()) { Alert.alert('Erro', 'Preenche o nome e o IP'); return; }
    const id = Date.now().toString();
    const nova = {
      nome: novoNome.trim(),
      ip: novoIp.trim(),
      streamUrl: `http://${novoIp.trim()}/stream`,
      snapshotUrl: `http://${novoIp.trim()}/snapshot`,
      online: false,
    };
    await set(ref(db, `/seguranca/cameras/${id}`), nova);
    setNovoNome(''); setNovoIp(''); setAdicionandoCam(false);
  };

  const apagarCamera = (id) => {
    Alert.alert('Apagar câmera', 'Tens a certeza?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: () => {
        set(ref(db, `/seguranca/cameras/${id}`), null);
        if (cameraAtiva?.id === id) setCameraAtiva(null);
      }},
    ]);
  };

  const guardarEdicaoCamera = async () => {
    if (!novoNome.trim() || !novoIp.trim()) return;
    const updated = {
      ...editandoCam,
      nome: novoNome.trim(),
      ip: novoIp.trim(),
      streamUrl: `http://${novoIp.trim()}/stream`,
      snapshotUrl: `http://${novoIp.trim()}/snapshot`,
    };
    await set(ref(db, `/seguranca/cameras/${editandoCam.id}`), updated);
    setEditandoCam(null); setNovoNome(''); setNovoIp('');
  };

  // ── Pulse quando há intruso ────────────────────────────────────────────────
  useEffect(() => {
    if (alarme) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 400, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,    duration: 400, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [alarme]);

  // ── Firebase — estado segurança ────────────────────────────────────────────
  useEffect(() => {
    // Timeout de 5 segundos — mostra o ecrã mesmo sem sistema ligado
    const timeout = setTimeout(() => setLoading(false), 5000);

    const segRef = ref(db, '/seguranca');
    const unsub = onValue(segRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setEstado(data.estado || 'DESARMADO');
        setArmado(data.armado || false);
        setAlarme(data.alarme || false);
      }
      setLoading(false);
      clearTimeout(timeout);
    }, () => {
      setLoading(false);
      clearTimeout(timeout);
    });

    return () => { unsub(); clearTimeout(timeout); };
  }, []);

  // ── Firebase — logs ────────────────────────────────────────────────────────
  useEffect(() => {
    const logsRef = ref(db, '/seguranca/logs');
    const unsub = onValue(logsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const lista = Object.entries(data)
          .map(([id, val]) => ({ id, ...val }))
          .sort((a, b) => b.uptime_ms - a.uptime_ms)
          .slice(0, 50);
        setLogs(lista);
      } else {
        setLogs([]);
      }
    });
    return () => unsub();
  }, []);

  // ── Firebase — câmera ──────────────────────────────────────────────────────
  useEffect(() => {
    const camRef = ref(db, '/camera');
    const unsub = onValue(camRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCameraOnline(data.online || false);
        setStreamUrl(data.streamUrl || null);
      }
    });
    return () => unsub();
  }, []);

  // ── Armar / Desarmar ───────────────────────────────────────────────────────
  const toggleSistema = async () => {
    if (atualizando) return;
    Alert.alert(
      armado ? 'Desarmar Sistema' : 'Armar Sistema',
      armado ? 'Tens a certeza que queres desarmar?' : 'Tens a certeza que queres armar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: armado ? 'Desarmar' : 'Armar',
          style: armado ? 'destructive' : 'default',
          onPress: async () => {
            setAtualizando(true);
            try {
              if (armado) await set(ref(db, '/seguranca/desarmarApp'), true);
              else        await set(ref(db, '/seguranca/armarApp'),    true);
            } catch (e) {
              Alert.alert('Erro', 'Não foi possível comunicar com o sistema.');
            }
            setTimeout(() => setAtualizando(false), 3000);
          },
        },
      ]
    );
  };

  const limparLogs = () => {
    Alert.alert('Limpar Histórico', 'Apagar todo o histórico?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar', style: 'destructive', onPress: () => set(ref(db, '/seguranca/logs'), null) },
    ]);
  };

  const onRefresh = () => {
    setRefreshing(true);
    setCameraKey(k => k + 1); // recarrega o WebView
    setTimeout(() => setRefreshing(false), 1000);
  };

  const infoLog = (tipo) => {
    switch (tipo) {
      case 'ARMADO':    return { icon: 'shield',             color: '#FB8C00' };
      case 'DESARMADO': return { icon: 'shield-checkmark',   color: '#43A047' };
      case 'INTRUSO':   return { icon: 'warning',            color: '#E53935' };
      case 'AVISO':     return { icon: 'alert-circle',       color: '#7B1FA2' };
      case 'SISTEMA':   return { icon: 'information-circle', color: '#00B4D8' };
      default:          return { icon: 'ellipse',            color: '#999'    };
    }
  };

  const cores = CORES[estado] || CORES.DESARMADO;

  const camUrl = cameraAtiva?.streamUrl || streamUrl;

  // HTML para o WebView mostrar o stream MJPEG
  const streamHTML = camUrl ? `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; background: #000; }
        body { display: flex; justify-content: center; align-items: center; height: 100vh; }
        img { width: 100%; height: 100%; object-fit: contain; }
      </style>
    </head>
    <body>
      <img src="${camUrl}" onerror="this.src=''" />
    </body>
    </html>
  ` : '';

  if (loading) {
    return (
      <View style={[s.centered, { backgroundColor: themeColors.background }]}>
        <ActivityIndicator size="large" color="#00B4D8" />
        <Text style={[s.loadingTxt, { color: themeColors.subtext }]}>A ligar ao sistema...</Text>
      </View>
    );
  }

  return (
    <View style={[s.outer, { backgroundColor: themeColors.background }]}>
      <StatusBar barStyle={sharedSettings?.selectedTheme === 'dark' ? 'light-content' : 'dark-content'} />
      <SafeAreaView style={s.safe}>

        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={themeColors.text} />
          </TouchableOpacity>
          <Text style={[s.headerTitle, { color: themeColors.text }]}>Sistema de Segurança</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity style={s.backBtn} onPress={() => setIpsModalVisible(true)}>
              <Ionicons name="wifi-outline" size={22} color="#00B4D8" />
            </TouchableOpacity>
            <TouchableOpacity style={s.backBtn} onPress={limparLogs}>
              <Ionicons name="trash-outline" size={22} color="#EF5350" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Modal de IPs e Câmeras */}
        <Modal
          visible={ipsModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => { setIpsModalVisible(false); setAbaAtiva('ips'); }}
        >
          <View style={s.modalOverlay}>
            <TouchableOpacity style={s.modalBackdrop} onPress={() => { setIpsModalVisible(false); setAbaAtiva('ips'); }} />
            <View style={[s.modalContent, { backgroundColor: themeColors.card }]}>
              <View style={s.modalHeader}>
                <Text style={[s.modalTitle, { color: themeColors.text }]}>Configurações</Text>
                <TouchableOpacity onPress={() => { setIpsModalVisible(false); setAbaAtiva('ips'); }}>
                  <Ionicons name="close" size={24} color={themeColors.text} />
                </TouchableOpacity>
              </View>

              {/* Abas */}
              <View style={[s.abas, { borderBottomColor: themeColors.border }]}>
                <TouchableOpacity
                  style={[s.aba, abaAtiva === 'ips' && s.abaAtiva]}
                  onPress={() => setAbaAtiva('ips')}
                >
                  <Ionicons name="hardware-chip-outline" size={16} color={abaAtiva === 'ips' ? '#00B4D8' : themeColors.subtext} />
                  <Text style={[s.abaTxt, { color: abaAtiva === 'ips' ? '#00B4D8' : themeColors.subtext }]}>Dispositivos</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.aba, abaAtiva === 'cameras' && s.abaAtiva]}
                  onPress={() => setAbaAtiva('cameras')}
                >
                  <Ionicons name="videocam-outline" size={16} color={abaAtiva === 'cameras' ? '#00B4D8' : themeColors.subtext} />
                  <Text style={[s.abaTxt, { color: abaAtiva === 'cameras' ? '#00B4D8' : themeColors.subtext }]}>Câmeras</Text>
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* ── Aba Dispositivos ── */}
                {abaAtiva === 'ips' && (
                  <>
                    {ips.map(item => (
                      <View key={item.id} style={[s.ipItem, { borderBottomColor: themeColors.border }]}>
                        {editandoIp?.id === item.id ? (
                          <View style={s.ipEditRow}>
                            <TextInput style={[s.ipInput, { color: themeColors.text, borderColor: themeColors.border }]} value={novoNome} onChangeText={setNovoNome} placeholder="Nome" placeholderTextColor={themeColors.subtext} />
                            <TextInput style={[s.ipInput, { color: themeColors.text, borderColor: themeColors.border }]} value={novoIp} onChangeText={setNovoIp} placeholder="192.168.1.x" placeholderTextColor={themeColors.subtext} keyboardType="numeric" />
                            <View style={{ flexDirection: 'row', gap: 8 }}>
                              <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#00B4D8' }]} onPress={guardarEdicao}><Ionicons name="checkmark" size={18} color="#fff" /></TouchableOpacity>
                              <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#EF5350' }]} onPress={() => { setEditandoIp(null); setNovoNome(''); setNovoIp(''); }}><Ionicons name="close" size={18} color="#fff" /></TouchableOpacity>
                            </View>
                          </View>
                        ) : (
                          <View style={s.ipRow}>
                            <View style={s.ipInfo}>
                              <Text style={[s.ipNome, { color: themeColors.text }]}>{item.nome}</Text>
                              <Text style={[s.ipAddr, { color: item.ip ? '#00B4D8' : themeColors.subtext }]}>{item.ip || 'Sem IP definido'}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', gap: 8 }}>
                              <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#E3F2FD' }]} onPress={() => { setEditandoIp(item); setNovoNome(item.nome); setNovoIp(item.ip); }}><Ionicons name="pencil-outline" size={16} color="#00B4D8" /></TouchableOpacity>
                              <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#FFEBEE' }]} onPress={() => apagarIp(item.id)}><Ionicons name="trash-outline" size={16} color="#EF5350" /></TouchableOpacity>
                            </View>
                          </View>
                        )}
                      </View>
                    ))}
                    {adicionandoIp ? (
                      <View style={s.ipEditRow}>
                        <TextInput style={[s.ipInput, { color: themeColors.text, borderColor: themeColors.border }]} value={novoNome} onChangeText={setNovoNome} placeholder="Nome do dispositivo" placeholderTextColor={themeColors.subtext} autoFocus />
                        <TextInput style={[s.ipInput, { color: themeColors.text, borderColor: themeColors.border }]} value={novoIp} onChangeText={setNovoIp} placeholder="192.168.1.x" placeholderTextColor={themeColors.subtext} keyboardType="numeric" />
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#00B4D8' }]} onPress={adicionarIp}><Ionicons name="checkmark" size={18} color="#fff" /></TouchableOpacity>
                          <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#EF5350' }]} onPress={() => { setAdicionandoIp(false); setNovoNome(''); setNovoIp(''); }}><Ionicons name="close" size={18} color="#fff" /></TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <TouchableOpacity style={[s.addIpBtn, { borderColor: '#00B4D8' }]} onPress={() => setAdicionandoIp(true)}>
                        <Ionicons name="add-circle-outline" size={20} color="#00B4D8" />
                        <Text style={[s.addIpTxt, { color: '#00B4D8' }]}>Adicionar dispositivo</Text>
                      </TouchableOpacity>
                    )}
                  </>
                )}

                {/* ── Aba Câmeras ── */}
                {abaAtiva === 'cameras' && (
                  <>
                    {cameras.map(cam => (
                      <View key={cam.id} style={[s.ipItem, { borderBottomColor: themeColors.border }]}>
                        {editandoCam?.id === cam.id ? (
                          <View style={s.ipEditRow}>
                            <TextInput style={[s.ipInput, { color: themeColors.text, borderColor: themeColors.border }]} value={novoNome} onChangeText={setNovoNome} placeholder="Nome da câmera" placeholderTextColor={themeColors.subtext} />
                            <TextInput style={[s.ipInput, { color: themeColors.text, borderColor: themeColors.border }]} value={novoIp} onChangeText={setNovoIp} placeholder="192.168.1.x" placeholderTextColor={themeColors.subtext} keyboardType="numeric" />
                            <View style={{ flexDirection: 'row', gap: 8 }}>
                              <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#00B4D8' }]} onPress={guardarEdicaoCamera}><Ionicons name="checkmark" size={18} color="#fff" /></TouchableOpacity>
                              <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#EF5350' }]} onPress={() => { setEditandoCam(null); setNovoNome(''); setNovoIp(''); }}><Ionicons name="close" size={18} color="#fff" /></TouchableOpacity>
                            </View>
                          </View>
                        ) : (
                          <View style={s.ipRow}>
                            <TouchableOpacity style={s.ipInfo} onPress={() => { setCameraAtiva(cam); setCameraKey(k => k + 1); setIpsModalVisible(false); }}>
                              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                <Ionicons name="videocam-outline" size={18} color="#00B4D8" />
                                <Text style={[s.ipNome, { color: themeColors.text }]}>{cam.nome}</Text>
                                {cameraAtiva?.id === cam.id && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#43A047' }} />}
                              </View>
                              <Text style={[s.ipAddr, { color: '#00B4D8' }]}>{cam.ip}</Text>
                            </TouchableOpacity>
                            <View style={{ flexDirection: 'row', gap: 8 }}>
                              <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#E3F2FD' }]} onPress={() => { setEditandoCam(cam); setNovoNome(cam.nome); setNovoIp(cam.ip); }}><Ionicons name="pencil-outline" size={16} color="#00B4D8" /></TouchableOpacity>
                              <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#FFEBEE' }]} onPress={() => apagarCamera(cam.id)}><Ionicons name="trash-outline" size={16} color="#EF5350" /></TouchableOpacity>
                            </View>
                          </View>
                        )}
                      </View>
                    ))}
                    {adicionandoCam ? (
                      <View style={s.ipEditRow}>
                        <TextInput style={[s.ipInput, { color: themeColors.text, borderColor: themeColors.border }]} value={novoNome} onChangeText={setNovoNome} placeholder="Nome da câmera" placeholderTextColor={themeColors.subtext} autoFocus />
                        <TextInput style={[s.ipInput, { color: themeColors.text, borderColor: themeColors.border }]} value={novoIp} onChangeText={setNovoIp} placeholder="192.168.1.x" placeholderTextColor={themeColors.subtext} keyboardType="numeric" />
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#00B4D8' }]} onPress={adicionarCamera}><Ionicons name="checkmark" size={18} color="#fff" /></TouchableOpacity>
                          <TouchableOpacity style={[s.ipBtn, { backgroundColor: '#EF5350' }]} onPress={() => { setAdicionandoCam(false); setNovoNome(''); setNovoIp(''); }}><Ionicons name="close" size={18} color="#fff" /></TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <TouchableOpacity style={[s.addIpBtn, { borderColor: '#00B4D8' }]} onPress={() => setAdicionandoCam(true)}>
                        <Ionicons name="add-circle-outline" size={20} color="#00B4D8" />
                        <Text style={[s.addIpTxt, { color: '#00B4D8' }]}>Adicionar câmera</Text>
                      </TouchableOpacity>
                    )}
                    {cameras.length > 0 && (
                      <Text style={[s.camDica, { color: themeColors.subtext }]}>
                        Toca numa câmera para a selecionar como principal
                      </Text>
                    )}
                  </>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>

        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00B4D8" />}
        >
          {/* Card de estado */}
          <Animated.View style={[s.estadoCard, { backgroundColor: cores.bg, transform: [{ scale: pulseAnim }] }]}>
            <Ionicons name={cores.icon} size={56} color={cores.iconColor} />
            <Text style={[s.estadoTxt, { color: cores.text }]}>{estado}</Text>
            <Text style={[s.estadoSub, { color: cores.text }]}>
              {estado === 'INTRUSO'   ? 'Movimento detetado! Intruso detetado.' :
               estado === 'ARMADO'    ? 'Sistema ativo. A monitorizar.' :
                                        'Sistema desativado.'}
            </Text>
          </Animated.View>

          {/* Botão Armar/Desarmar */}
          <TouchableOpacity
            style={[s.btnToggle, { backgroundColor: armado ? '#EF5350' : '#00B4D8' }, atualizando && s.btnDisabled]}
            onPress={toggleSistema}
            disabled={atualizando}
            activeOpacity={0.8}
          >
            {atualizando ? <ActivityIndicator color="#fff" /> : (
              <View style={s.btnRow}>
                <Ionicons name={armado ? 'shield-outline' : 'shield'} size={22} color="#fff" style={{ marginRight: 10 }} />
                <Text style={s.btnToggleTxt}>{armado ? 'Desarmar Sistema' : 'Armar Sistema'}</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Card da Câmera */}
          <View style={[s.cameraCard, { backgroundColor: themeColors.card }]}>
            <View style={s.cameraHeader}>
              <View style={s.cameraHeaderLeft}>
                <Ionicons name="videocam-outline" size={20} color={themeColors.subtext} />
                <Text style={[s.cameraTitle, { color: themeColors.text }]}>
                  {cameraAtiva?.nome || 'Câmera ao Vivo'}
                </Text>
              </View>
              <View style={s.cameraHeaderRight}>
                <View style={[s.onlineBadge, { backgroundColor: cameraOnline ? '#E8F5E9' : '#FFEBEE' }]}>
                  <View style={[s.onlineDot, { backgroundColor: cameraOnline ? '#43A047' : '#E53935' }]} />
                  <Text style={[s.onlineTxt, { color: cameraOnline ? '#2E7D32' : '#C62828' }]}>
                    {cameraOnline ? 'Online' : 'Offline'}
                  </Text>
                </View>
                {cameraOnline && (
                  <TouchableOpacity onPress={() => { setCameraExpandida(!cameraExpandida); setCameraKey(k => k + 1); }}>
                    <Ionicons name={cameraExpandida ? 'contract-outline' : 'expand-outline'} size={22} color={themeColors.subtext} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {(cameraOnline || cameraAtiva) && camUrl ? (
              <View style={[s.cameraView, cameraExpandida && s.cameraViewExpandida]}>
                <WebView
                  key={cameraKey}
                  source={{ html: streamHTML }}
                  style={s.webview}
                  scrollEnabled={false}
                  bounces={false}
                  javaScriptEnabled
                  allowsInlineMediaPlayback
                  mediaPlaybackRequiresUserAction={false}
                  onError={() => setCameraKey(k => k + 1)}
                />
                <TouchableOpacity
                  style={s.reloadBtn}
                  onPress={() => setCameraKey(k => k + 1)}
                >
                  <Ionicons name="refresh-outline" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={s.cameraOffline}>
                <Ionicons name="videocam-off-outline" size={48} color={themeColors.subtext} />
                <Text style={[s.cameraOfflineTxt, { color: themeColors.subtext }]}>
                  {cameraOnline ? 'A carregar stream...' : 'Câmera não disponível'}
                </Text>
              </View>
            )}
          </View>

          {/* Histórico de logs */}
          <View style={[s.logsCard, { backgroundColor: themeColors.card }]}>
            <View style={s.logsHeader}>
              <Ionicons name="time-outline" size={20} color={themeColors.subtext} />
              <Text style={[s.logsTitle, { color: themeColors.text }]}>Histórico de Eventos</Text>
              <Text style={[s.logsCount, { color: themeColors.subtext }]}>{logs.length} eventos</Text>
            </View>

            {logs.length === 0 ? (
              <View style={s.logsEmpty}>
                <Ionicons name="document-outline" size={40} color={themeColors.subtext} />
                <Text style={[s.logsEmptyTxt, { color: themeColors.subtext }]}>Sem eventos registados</Text>
              </View>
            ) : (
              logs.map((log) => {
                const info = infoLog(log.tipo);
                const uptimeSec = Math.floor((log.uptime_ms || 0) / 1000);
                const mins = Math.floor(uptimeSec / 60);
                const secs = uptimeSec % 60;
                const tempoStr = mins > 0 ? `${mins}m ${secs}s após arranque` : `${secs}s após arranque`;
                return (
                  <View key={log.id} style={[s.logItem, { borderBottomColor: themeColors.border }]}>
                    <View style={[s.logIconWrap, { backgroundColor: info.color + '22' }]}>
                      <Ionicons name={info.icon} size={20} color={info.color} />
                    </View>
                    <View style={s.logTexts}>
                      <Text style={[s.logDesc, { color: themeColors.text }]}>{log.descricao}</Text>
                      <Text style={[s.logTime, { color: themeColors.subtext }]}>{tempoStr}</Text>
                    </View>
                    <View style={[s.logTipoBadge, { backgroundColor: info.color + '22' }]}>
                      <Text style={[s.logTipoTxt, { color: info.color }]}>{log.tipo}</Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>

          <View style={{ height: 30 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  outer:    { flex: 1 },
  safe:     { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingTxt: { marginTop: 12, fontSize: 14 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, paddingTop: 60,
  },
  backBtn:     { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700' },

  estadoCard: {
    margin: 16, borderRadius: 20, padding: 32,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },
  estadoTxt: { fontSize: 28, fontWeight: '800', marginTop: 12 },
  estadoSub: { fontSize: 14, marginTop: 6, textAlign: 'center', opacity: 0.8 },

  btnToggle: {
    marginHorizontal: 16, borderRadius: 14, height: 56,
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  btnDisabled:  { opacity: 0.6 },
  btnRow:       { flexDirection: 'row', alignItems: 'center' },
  btnToggleTxt: { color: '#fff', fontSize: 17, fontWeight: '700' },

  cameraCard: {
    marginHorizontal: 16, marginBottom: 16, borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cameraHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16,
  },
  cameraHeaderLeft:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cameraHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cameraTitle: { fontSize: 16, fontWeight: '700' },

  onlineBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  onlineDot:   { width: 8, height: 8, borderRadius: 4 },
  onlineTxt:   { fontSize: 13, fontWeight: '600' },

  cameraView: {
    width: '100%', height: 220,
    backgroundColor: '#000', position: 'relative',
  },
  cameraViewExpandida: { height: 300 },
  webview: { flex: 1, backgroundColor: '#000' },
  reloadBtn: {
    position: 'absolute', bottom: 10, right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 20,
    width: 36, height: 36, justifyContent: 'center', alignItems: 'center',
  },

  cameraOffline: {
    height: 180, justifyContent: 'center', alignItems: 'center', gap: 12,
    paddingBottom: 20,
  },
  cameraOfflineTxt: { fontSize: 14 },

  logsCard: {
    marginHorizontal: 16, borderRadius: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
    overflow: 'hidden',
  },
  logsHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  logsTitle: { fontSize: 16, fontWeight: '700', flex: 1 },
  logsCount: { fontSize: 13 },

  logsEmpty: { alignItems: 'center', padding: 40, gap: 8 },
  logsEmptyTxt: { fontSize: 14 },

  logItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 16,
    borderBottomWidth: 1, gap: 12,
  },
  logIconWrap: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  logTexts:    { flex: 1 },
  logDesc:     { fontSize: 14, fontWeight: '500' },
  logTime:     { fontSize: 12, marginTop: 2 },
  logTipoBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  logTipoTxt:   { fontSize: 11, fontWeight: '700' },

  // Modal IPs
  modalOverlay:  { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent:  { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '80%' },
  modalHeader:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle:    { fontSize: 18, fontWeight: '700' },

  abas:    { flexDirection: 'row', borderBottomWidth: 1, marginBottom: 12 },
  aba:     { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10 },
  abaAtiva: { borderBottomWidth: 2, borderBottomColor: '#00B4D8' },
  abaTxt:  { fontSize: 14, fontWeight: '600' },

  ipItem:    { paddingVertical: 12, borderBottomWidth: 1 },
  ipRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ipInfo:    { flex: 1 },
  ipNome:    { fontSize: 15, fontWeight: '600' },
  ipAddr:    { fontSize: 13, marginTop: 2 },
  ipEditRow: { gap: 8 },
  ipInput:   { borderWidth: 1.5, borderRadius: 10, padding: 10, fontSize: 14, marginBottom: 4 },
  ipBtn:     { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },

  addIpBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 12,
    padding: 14, marginTop: 12, justifyContent: 'center',
  },
  addIpTxt: { fontSize: 15, fontWeight: '600' },
  camDica:  { fontSize: 12, textAlign: 'center', marginTop: 12, marginBottom: 4 },
});