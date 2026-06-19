// HomeScreen.js - COMPLETO E CORRIGIDO
import React, { useState, useEffect, useRef } from 'react';
import {
  useColorScheme,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Modal,
  TextInput,
  Alert,
  BackHandler,
  Animated,
  Dimensions,
  PanResponder,
  Switch,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { auth, db } from './firebaseConfig';
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import {
  collection, addDoc, getDocs, deleteDoc, doc,
  updateDoc, query, orderBy, setDoc,
} from 'firebase/firestore';
import Slider from '@react-native-community/slider';
import * as ImagePicker from 'expo-image-picker';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const MENU_WIDTH = SCREEN_WIDTH * 0.75;

// ===== BIBLIOTECA DE FONTES 7×5 (VERTICAL) =====
const FONT_7x5 = {
  'A': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'B': [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0]],
  'C': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,1],[0,1,1,1,0]],
  'D': [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0]],
  'E': [[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  'F': [[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
  'G': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,0],[1,0,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  'H': [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'I': [[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[1,1,1,1,1]],
  'J': [[0,0,1,1,1],[0,0,0,1,0],[0,0,0,1,0],[0,0,0,1,0],[1,0,0,1,0],[1,0,0,1,0],[0,1,1,0,0]],
  'K': [[1,0,0,0,1],[1,0,0,1,0],[1,0,1,0,0],[1,1,0,0,0],[1,0,1,0,0],[1,0,0,1,0],[1,0,0,0,1]],
  'L': [[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  'M': [[1,0,0,0,1],[1,1,0,1,1],[1,0,1,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'N': [[1,0,0,0,1],[1,1,0,0,1],[1,0,1,0,1],[1,0,1,0,1],[1,0,0,1,1],[1,0,0,0,1],[1,0,0,0,1]],
  'O': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  'P': [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
  'Q': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,0,1,0],[0,1,1,0,1]],
  'R': [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,1,0,0],[1,0,0,1,0],[1,0,0,0,1]],
  'S': [[0,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[0,1,1,1,0],[0,0,0,0,1],[0,0,0,0,1],[1,1,1,1,0]],
  'T': [[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  'U': [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  'V': [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0]],
  'W': [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,1,0,1],[1,0,1,0,1],[0,1,0,1,0]],
  'X': [[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,1,0,1,0],[1,0,0,0,1],[1,0,0,0,1]],
  'Y': [[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  'Z': [[1,1,1,1,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  '0': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,1,1],[1,0,1,0,1],[1,1,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  '1': [[0,0,1,0,0],[0,1,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,1,1,1,0]],
  '2': [[0,1,1,1,0],[1,0,0,0,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,1,1,1,1]],
  '3': [[1,1,1,1,0],[0,0,0,0,1],[0,0,0,0,1],[0,1,1,1,0],[0,0,0,0,1],[0,0,0,0,1],[1,1,1,1,0]],
  '4': [[0,0,0,1,0],[0,0,1,1,0],[0,1,0,1,0],[1,0,0,1,0],[1,1,1,1,1],[0,0,0,1,0],[0,0,0,1,0]],
  '5': [[1,1,1,1,1],[1,0,0,0,0],[1,1,1,1,0],[0,0,0,0,1],[0,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  '6': [[0,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  '7': [[1,1,1,1,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[0,1,0,0,0],[0,1,0,0,0]],
  '8': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  '9': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,1],[0,0,0,0,1],[0,0,0,0,1],[0,1,1,1,0]],
  ' ': [[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],
  '!': [[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,0,0,0],[0,0,1,0,0]],
  '?': [[0,1,1,1,0],[1,0,0,0,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,0,0,0,0],[0,0,1,0,0]],
  '❤': [[0,1,0,1,0],[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0],[0,0,0,0,0],[0,0,0,0,0]],
  '😊': [[0,1,1,1,0],[1,0,1,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,0,1,1],[1,0,1,0,1],[0,1,1,1,0]],
  '★': [[0,0,1,0,0],[0,1,1,1,0],[1,1,1,1,1],[0,1,1,1,0],[0,1,0,1,0],[1,0,0,0,1],[0,0,0,0,0]],
};

const textToMatrix = (char) => {
  const upperChar = char.toUpperCase();
  return FONT_7x5[upperChar] || FONT_7x5[' '];
};

const removeAccents = (text) => {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};

export default function HomeScreen({ user, navigation, route, sharedSettings, setSharedSettings }) {
  const houseId   = route?.params?.houseId   || null;
  const houseName = route?.params?.houseName || 'Casa';

  // ── Carrega dispositivos do Firestore ──────────────────────────────────────
  const carregarDispositivos = async () => {
    if (!houseId) return;
    try {
      const q = query(
        collection(db, 'houses', houseId, 'devices'),
        orderBy('order', 'asc')
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const lista = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setDevices(lista);
      }
    } catch (e) {
      console.log('Erro ao carregar dispositivos:', e);
    }
  };

  useEffect(() => {
    carregarDispositivos();
  }, [houseId]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [sideMenuVisible, setSideMenuVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [blindsControlVisible, setBlindsControlVisible] = useState(false);
  const [ledMatrixVisible, setLedMatrixVisible] = useState(false);
  const [groupsModalVisible, setGroupsModalVisible] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [organizeMode, setOrganizeMode] = useState(false);
  const [draggedDevice, setDraggedDevice] = useState(null);
  const [changePasswordModalVisible, setChangePasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [deviceName, setDeviceName] = useState('');
  const [deviceIP, setDeviceIP] = useState('');
  const [selectedType, setSelectedType] = useState('switch');
  const [selectedIcon, setSelectedIcon] = useState('💡');
  const [selectedGroup, setSelectedGroup] = useState('Todos');
  const [isFavoriteNew, setIsFavoriteNew] = useState(false);
  
  const [currentGroup, setCurrentGroup] = useState('Todos');
  const [groups, setGroups] = useState(['Todos', 'Sala', 'Quarto', 'Cozinha', 'Exterior']);
  const [newGroupName, setNewGroupName] = useState('');
  
  // Settings lidos do estado partilhado (App.js) — UMA fonte de verdade
  const notificationsEnabled = sharedSettings?.notificationsEnabled ?? true;
  const selectedTheme        = sharedSettings?.selectedTheme ?? 'light';
  const username             = sharedSettings?.username || user?.displayName || 'Nome do Utilizador';
  const avatarType           = sharedSettings?.avatarType ?? 'icon';
  const selectedAvatar       = sharedSettings?.selectedAvatar ?? 'person-circle';
  const avatarImageUri       = sharedSettings?.avatarImageUri ?? null;

  // Setters que escrevem de volta para App.js
  const setNotificationsEnabled = (v) => setSharedSettings?.(p => ({ ...p, notificationsEnabled: v }));
  const setSelectedTheme        = (v) => setSharedSettings?.(p => ({ ...p, selectedTheme: v }));
  const setUsername             = (v) => setSharedSettings?.(p => ({ ...p, username: v }));
  const setAvatarType           = (v) => setSharedSettings?.(p => ({ ...p, avatarType: v }));
  const setSelectedAvatar       = (v) => setSharedSettings?.(p => ({ ...p, selectedAvatar: v }));
  const setAvatarImageUri       = (v) => setSharedSettings?.(p => ({ ...p, avatarImageUri: v }));

  const [houseNameDisplay, setHouseNameDisplay] = useState('Casa do Zé');
  const [blindsPosition, setBlindsPosition] = useState(0);
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [editingUsername, setEditingUsername] = useState(false);
  const [tempUsername, setTempUsername] = useState('');
  
  const [ledMatrix, setLedMatrix] = useState(
    Array(7).fill(null).map(() => Array(5).fill(false))
  );
  const [savedMatrices, setSavedMatrices] = useState({});
  const [scrollText, setScrollText] = useState('');
  const [isScrolling, setIsScrolling] = useState(false);
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
  
  const slideAnim = useRef(new Animated.Value(-SCREEN_WIDTH)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const modalSlide = useRef(new Animated.Value(1000)).current;
  const modalBackdrop = useRef(new Animated.Value(0)).current;
  const blindsModalSlide = useRef(new Animated.Value(1000)).current;
  const blindsModalBackdrop = useRef(new Animated.Value(0)).current;
  const ledMatrixModalSlide = useRef(new Animated.Value(1000)).current;
  const ledMatrixModalBackdrop = useRef(new Animated.Value(0)).current;
  const settingsScrollY = useRef(new Animated.Value(0)).current;
  const lastSentPosition = useRef(0);

  const [devices, setDevices] = useState([
    {id: 1, name: 'LED ESP32', status: 'Desligado', icon: '💡', statusColor: '#F44336', type: 'switch', ip: '192.168.1.100', group: 'Sala', isFavorite: true},
    {id: 2, name: 'Luzes Exteriores', status: 'Ligado', icon: '🔆', statusColor: '#4CAF50', type: 'switch', ip: '192.168.1.101', group: 'Exterior', isFavorite: false},
    {id: 3, name: 'Estores Quarto', status: 'Fechado', icon: '🪟', statusColor: '#F44336', type: 'door', ip: '192.168.1.102', group: 'Quarto', isFavorite: true},
    {id: 4, name: 'Matriz LED 7×5', status: 'Desligado', icon: '🔲', statusColor: '#F44336', type: 'ledmatrix', ip: '10.130.28.127', group: 'Sala', isFavorite: false},
    {id: 5, name: 'Portão Garagem', status: 'Fechado', icon: '🚗', statusColor: '#F44336', type: 'gate', ip: '192.168.1.103', group: 'Exterior', isFavorite: true},
  ]);

  const controlESP32 = async (ip, newStatus, ledId) => {
    if (!ip) return;
    try {
      let endpoint = '';
      if (ledId !== undefined) {
        endpoint = newStatus === 'Ligado' ? `/led/on?id=${ledId}` : `/led/off?id=${ledId}`;
      } else {
        if (newStatus === 'Ligado') endpoint = '/led/on';
        else if (newStatus === 'Desligado') endpoint = '/led/off';
        else if (newStatus === 'Aberto') endpoint = '/open';
        else if (newStatus === 'Fechado') endpoint = '/close';
      }
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      await fetch(`http://${ip}${endpoint}`, { signal: controller.signal });
      clearTimeout(timeoutId);
    } catch (error) {
      console.log('ESP32 offline ou sem resposta');
    }
  };

  const controlLEDMatrix = async (ip, matrix) => {
    if (!ip) return;
    try {
      const esp32Matrix = Array(5).fill(null).map(() => Array(7).fill(false));
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 5; c++) {
          esp32Matrix[4 - c][r] = matrix[r][c];
        }
      }
      const matrixLinear = esp32Matrix.flat().map(v => (v ? 1 : 0));
      await fetch(`http://${ip}/matrix`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matrix: matrixLinear }),
      });
    } catch (error) {
      console.log('Erro ao enviar matriz');
    }
  };

  const controlBlindsByPosition = async (ip, position) => {
    if (!ip) return;
    try {
      await fetch(`http://${ip}/door/position?value=${position}`);
    } catch (error) {
      console.error('Erro estores');
    }
  };

  const addNewGroup = () => {
    if (!newGroupName.trim()) {
      Alert.alert('Erro', 'Por favor, insira um nome para o grupo');
      return;
    }
    if (groups.includes(newGroupName.trim())) {
      Alert.alert('Erro', 'Já existe um grupo com esse nome');
      return;
    }
    setGroups([...groups, newGroupName.trim()]);
    setNewGroupName('');
    Alert.alert('Sucesso', `Grupo "${newGroupName}" criado!`);
  };

  const deleteGroup = (groupName) => {
    if (groupName === 'Todos') {
      Alert.alert('Erro', 'Não podes apagar o grupo "Todos"');
      return;
    }
    Alert.alert('Apagar Grupo', `Tens certeza?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: () => {
          setDevices(devices.map(device => 
            device.group === groupName ? { ...device, group: 'Todos' } : device
          ));
          setGroups(groups.filter(g => g !== groupName));
          if (currentGroup === groupName) setCurrentGroup('Todos');
        },
      },
    ]);
  };

  const startOrganizeMode = () => setOrganizeMode(true);
  const exitOrganizeMode = () => { setOrganizeMode(false); setDraggedDevice(null); };

  const handleDeviceSelect = (device) => {
    if (!organizeMode) return;
    if (!draggedDevice) {
      setDraggedDevice(device);
    } else if (draggedDevice.id === device.id) {
      setDraggedDevice(null);
    } else {
      const draggedIndex = devices.findIndex(d => d.id === draggedDevice.id);
      const targetIndex = devices.findIndex(d => d.id === device.id);
      const newDevices = [...devices];
      const [removed] = newDevices.splice(draggedIndex, 1);
      newDevices.splice(targetIndex, 0, removed);
      setDevices(newDevices);
      setDraggedDevice(null);
    }
  };

  const getFilteredDevices = () => {
    let filtered = currentGroup === 'Todos' 
      ? devices 
      : devices.filter(device => device.group === currentGroup);
    return filtered.sort((a, b) => {
      if (a.isFavorite === b.isFavorite) return 0;
      return a.isFavorite ? -1 : 1;
    });
  };

  const updateDeviceStatus = (position) => {
    setDevices(devices.map(device => {
      if (device.id === selectedDevice?.id) {
        let newStatus = 'Fechado';
        let newStatusColor = '#F44336';
        if (position === 100) { newStatus = 'Aberto'; newStatusColor = '#4CAF50'; }
        else if (position === 0) { newStatus = 'Fechado'; newStatusColor = '#F44336'; }
        else { newStatus = `${position}%`; newStatusColor = '#FF9800'; }
        return { ...device, status: newStatus, statusColor: newStatusColor };
      }
      return device;
    }));
  };

  const handleSliderChange = (value) => setBlindsPosition(Math.round(value));
  const handleSliderComplete = (value) => {
    const finalPosition = Math.round(value);
    setBlindsPosition(finalPosition);
    if (selectedDevice?.ip) controlBlindsByPosition(selectedDevice.ip, finalPosition);
    lastSentPosition.current = finalPosition;
    updateDeviceStatus(finalPosition);
  };

  const toggleLED = (row, col) => {
    const newMatrix = ledMatrix.map((r, rowIndex) =>
      r.map((led, colIndex) => (rowIndex === row && colIndex === col ? !led : led))
    );
    setLedMatrix(newMatrix);
    if (selectedDevice?.ip) {
      controlLEDMatrix(selectedDevice.ip, newMatrix);
    }
  };

  const clearMatrix = () => {
    const newMatrix = Array(7).fill(null).map(() => Array(5).fill(false));
    setLedMatrix(newMatrix);
    if (selectedDevice?.ip) {
      controlLEDMatrix(selectedDevice.ip, newMatrix);
    }
  };

  const fillMatrix = () => {
    const newMatrix = Array(7).fill(null).map(() => Array(5).fill(true));
    setLedMatrix(newMatrix);
    if (selectedDevice?.ip) {
      controlLEDMatrix(selectedDevice.ip, newMatrix);
    }
  };

  const startScroll = () => {
    if (!scrollText.trim()) {
      Alert.alert('Erro', 'Escreve algum texto primeiro!');
      return;
    }
    const cleanText = removeAccents(scrollText);
    setCurrentLetterIndex(0);
    const firstLetter = cleanText[0];
    const newMatrix = textToMatrix(firstLetter);
    setLedMatrix(newMatrix);
    if (selectedDevice?.ip) {
      controlLEDMatrix(selectedDevice.ip, newMatrix);
    }
    setIsScrolling(true);
  };

  const stopScroll = () => {
    setIsScrolling(false);
    setCurrentLetterIndex(0);
    clearMatrix();
  };

  const pauseScroll = () => {
    setIsScrolling(false);
  };

  const openLEDMatrix = (device) => {
    setSelectedDevice(device);
    const savedMatrix = savedMatrices[device.id];
    const matrixToUse = savedMatrix || Array(7).fill(null).map(() => Array(5).fill(false));
    setLedMatrix(matrixToUse);
    setLedMatrixVisible(true);
  };

  const closeLEDMatrix = () => {
    if (selectedDevice) {
      setSavedMatrices(prev => ({
        ...prev,
        [selectedDevice.id]: ledMatrix
      }));
    }
    Animated.parallel([
      Animated.timing(ledMatrixModalSlide, { toValue: 1000, duration: 250, useNativeDriver: true }),
      Animated.timing(ledMatrixModalBackdrop, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => { 
      setLedMatrixVisible(false); 
      setSelectedDevice(null);
    });
  };

  const openBlindsControl = (device) => {
    setSelectedDevice(device);
    if (device.status === 'Aberto') { setBlindsPosition(100); }
    else if (device.status === 'Fechado') { setBlindsPosition(0); }
    else {
      const match = device.status.match(/(\d+)%/);
      const pos = match ? parseInt(match[1]) : 50;
      setBlindsPosition(pos);
    }
    setBlindsControlVisible(true);
  };

  const closeBlindsControl = () => {
    Animated.parallel([
      Animated.timing(blindsModalSlide, { toValue: 1000, duration: 250, useNativeDriver: true }),
      Animated.timing(blindsModalBackdrop, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => { setBlindsControlVisible(false); setSelectedDevice(null); });
  };

  const closeModal = () => {
    setActiveTab('home');
    setModalVisible(false);
    setEditModalVisible(false);
    setDeviceName('');
    setDeviceIP('');
    setSelectedType('switch');
    setSelectedIcon('💡');
    setSelectedGroup('Todos');
    setSelectedDevice(null);
    setIsFavoriteNew(false);
  };

  const closeModalWithAnimation = () => {
    Animated.parallel([
      Animated.timing(modalSlide, { toValue: 1000, duration: 250, useNativeDriver: true }),
      Animated.timing(modalBackdrop, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => closeModal());
  };

  const closeSideMenu = () => {
    Animated.parallel([
      Animated.timing(slideAnim, { toValue: -SCREEN_WIDTH, duration: 250, useNativeDriver: true }),
      Animated.timing(backdropOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => setSideMenuVisible(false));
  };

  const toggleDevice = (id) => {
    if (organizeMode) {
      const device = devices.find(d => d.id === id);
      handleDeviceSelect(device);
      return;
    }
    const device = devices.find(d => d.id === id);
    if (!device) return;
    if (device.type === 'ledmatrix') { openLEDMatrix(device); return; }
    if (device.type === 'door' || device.type === 'gate') { openBlindsControl(device); return; }

    const newDevices = devices.map((d) => {
      if (d.id === id && d.type === 'switch') {
        const newStatus      = d.status === 'Ligado' ? 'Desligado' : 'Ligado';
        const newStatusColor = newStatus === 'Ligado' ? '#4CAF50' : '#F44336';
        if (d.ip) controlESP32(d.ip, newStatus);

        // Guarda status no Firestore
        if (houseId) {
          updateDoc(doc(db, 'houses', houseId, 'devices', d.id), {
            status: newStatus, statusColor: newStatusColor
          }).catch(e => console.log('Erro ao guardar status:', e));
        }

        return { ...d, status: newStatus, statusColor: newStatusColor };
      }
      return d;
    });
    setDevices(newDevices);
  };

  const addDevice = async () => {
    if (!deviceName.trim()) {
      Alert.alert('Erro', 'Insira um nome');
      return;
    }
    let initialStatus = 'Desligado';
    if (selectedType === 'door' || selectedType === 'gate') initialStatus = 'Fechado';

    const newDevice = {
      name: deviceName,
      status: initialStatus,
      icon: selectedIcon,
      statusColor: '#F44336',
      type: selectedType,
      ip: deviceIP.trim() || null,
      group: selectedGroup,
      isFavorite: isFavoriteNew,
      order: devices.length,
    };

    try {
      if (houseId) {
        const ref = await addDoc(collection(db, 'houses', houseId, 'devices'), newDevice);
        setDevices([...devices, { id: ref.id, ...newDevice }]);
      } else {
        setDevices([...devices, { id: Date.now().toString(), ...newDevice }]);
      }
    } catch (e) {
      console.log('Erro ao adicionar dispositivo:', e);
      setDevices([...devices, { id: Date.now().toString(), ...newDevice }]);
    }
    closeModalWithAnimation();
  };

  const updateDevice = async () => {
    if (!deviceName.trim()) {
      Alert.alert('Erro', 'Insira um nome');
      return;
    }

    const updatedDevices = devices.map(device => {
      if (device.id === selectedDevice.id) {
        let newStatus = device.status;
        let newStatusColor = device.statusColor;
        if (device.type !== selectedType) {
          if (selectedType === 'switch' || selectedType === 'ledmatrix') {
            newStatus = 'Desligado'; newStatusColor = '#F44336';
          } else if (selectedType === 'door' || selectedType === 'gate') {
            newStatus = 'Fechado'; newStatusColor = '#F44336';
          }
        }
        return {
          ...device,
          name: deviceName,
          type: selectedType,
          icon: selectedIcon,
          ip: deviceIP.trim() || device.ip,
          group: selectedGroup,
          status: newStatus,
          statusColor: newStatusColor,
        };
      }
      return device;
    });

    setDevices(updatedDevices);

    try {
      if (houseId) {
        const updated = updatedDevices.find(d => d.id === selectedDevice.id);
        await updateDoc(doc(db, 'houses', houseId, 'devices', selectedDevice.id), {
          name: updated.name,
          type: updated.type,
          icon: updated.icon,
          ip: updated.ip || null,
          group: updated.group,
          status: updated.status,
          statusColor: updated.statusColor,
        });
      }
    } catch (e) {
      console.log('Erro ao atualizar dispositivo:', e);
    }
    closeModalWithAnimation();
  };

  const deleteDevice = () => {
    Alert.alert('Apagar?', `"${selectedDevice.name}"`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: async () => {
        setDevices(devices.filter(device => device.id !== selectedDevice.id));
        try {
          if (houseId) {
            await deleteDoc(doc(db, 'houses', houseId, 'devices', selectedDevice.id));
          }
        } catch (e) {
          console.log('Erro ao apagar dispositivo:', e);
        }
        closeModalWithAnimation();
      }},
    ]);
  };

  const openEditModal = (device) => {
    setSelectedDevice(device);
    setDeviceName(device.name);
    setSelectedType(device.type);
    setSelectedIcon(device.icon);
    setDeviceIP(device.ip || '');
    setSelectedGroup(device.group || 'Todos');
    setEditModalVisible(true);
  };

  const pickImageFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setAvatarType('image');
      setAvatarImageUri(result.assets[0].uri);
      setAvatarModalVisible(false);
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setAvatarType('image');
      setAvatarImageUri(result.assets[0].uri);
      setAvatarModalVisible(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword.trim() || !newPassword.trim() || !confirmNewPassword.trim()) {
      Alert.alert('Erro', 'Preenche todos os campos');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Erro', 'Nova password deve ter pelo menos 6 caracteres');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      Alert.alert('Erro', 'As passwords não coincidem');
      return;
    }
    if (currentPassword === newPassword) {
      Alert.alert('Erro', 'Nova password deve ser diferente da atual');
      return;
    }
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      Alert.alert('Sucesso', 'Password alterada com sucesso!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setChangePasswordModalVisible(false);
    } catch (error) {
      let errorMessage = 'Erro ao alterar password';
      if (error.code === 'auth/wrong-password') {
        errorMessage = 'Password atual incorreta';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Nova password muito fraca';
      } else if (error.code === 'auth/requires-recent-login') {
        errorMessage = 'Por segurança, faz login novamente';
      }
      Alert.alert('Erro', errorMessage);
    }
  };

  const deviceColorScheme = useColorScheme() ?? 'light';

  const getThemeColors = () => {
    const isDark = selectedTheme === 'dark' || 
                  (selectedTheme === 'device' && deviceColorScheme === 'dark');
    console.log('Theme:', selectedTheme, '| Device scheme:', deviceColorScheme, '| isDark:', isDark);
    if (isDark) {
      return { 
        background: '#1a1a1a', cardBackground: '#2d2d2d', text: '#E8E8E8', secondaryText: '#A0A0A0', 
        border: '#404040', statusBar: 'light-content', buttonBackground: '#2d2d2d', buttonBorder: '#555',
        buttonText: '#FFFFFF', activeButton: '#333', activeBorder: '#FFFFFF',
        accent: '#FFFFFF',
      };
    }
    return { 
      background: '#e6e6e6', cardBackground: '#F5F5F5', text: '#000000', secondaryText: '#666666', 
      border: '#D0D0D0', statusBar: 'dark-content', buttonBackground: '#F5F5F5', buttonBorder: '#00B4D8',
      buttonText: '#00B4D8', activeButton: '#00B4D8', activeBorder: '#00B4D8',
      accent: '#00B4D8',
    };
  };

  const themeColors = getThemeColors();
  const deviceIcons = ['💡', '🔆', '🪟', '🚪', '🔌', '🔔', '🔥', '💨', '📹', '🔊', '📺', '🌡️', '💧', '🎵', '⚙️', '🔒', '🌙', '🔲'];
  const avatarIcons = ['person-circle', 'happy', 'heart-circle', 'star', 'rocket', 'game-controller', 'bicycle', 'football', 'musical-notes', 'camera', 'paw', 'leaf'];
  const avatarEmojis = ['😊', '🎮', '🚀', '⭐', '🎨', '🎵', '🏀', '🎭', '🌟', '🔥', '💎', '🎯'];

  const sideMenuPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => Math.abs(gestureState.dx) > 5,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx < 0) {
          slideAnim.setValue(Math.max(-SCREEN_WIDTH, gestureState.dx));
          backdropOpacity.setValue(Math.max(0, 1 + gestureState.dx / MENU_WIDTH));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -MENU_WIDTH * 0.3) {
          closeSideMenu();
        } else {
          Animated.parallel([
            Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
            Animated.timing(backdropOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
          ]).start();
        }
      },
    })
  ).current;

  const modalHandlePanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 5,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          modalSlide.setValue(gestureState.dy);
          modalBackdrop.setValue(Math.max(0, 1 - gestureState.dy / 500));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 150) {
          closeModalWithAnimation();
        } else {
          Animated.parallel([
            Animated.timing(modalSlide, { toValue: 0, duration: 200, useNativeDriver: true }),
            Animated.timing(modalBackdrop, { toValue: 1, duration: 200, useNativeDriver: true }),
          ]).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    if (ledMatrixVisible) {
      ledMatrixModalSlide.setValue(1000);
      Animated.parallel([
        Animated.timing(ledMatrixModalSlide, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(ledMatrixModalBackdrop, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    }
  }, [ledMatrixVisible]);

  useEffect(() => {
    if (blindsControlVisible) {
      blindsModalSlide.setValue(1000);
      Animated.parallel([
        Animated.timing(blindsModalSlide, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(blindsModalBackdrop, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    }
  }, [blindsControlVisible]);

  useEffect(() => {
    if (modalVisible || editModalVisible) {
      modalSlide.setValue(1000);
      Animated.parallel([
        Animated.timing(modalSlide, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(modalBackdrop, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    }
  }, [modalVisible, editModalVisible]);

  useEffect(() => {
    if (sideMenuVisible) {
      slideAnim.setValue(-SCREEN_WIDTH);
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
    }
  }, [sideMenuVisible]);

  useEffect(() => {
    const backAction = () => {
      if (ledMatrixVisible) { closeLEDMatrix(); return true; }
      if (blindsControlVisible) { closeBlindsControl(); return true; }
      if (sideMenuVisible) { closeSideMenu(); return true; }
      if (groupsModalVisible) { setGroupsModalVisible(false); return true; }
      if (settingsVisible) { setSettingsVisible(false); return true; }
      if (organizeMode) { exitOrganizeMode(); return true; }
      if (modalVisible || editModalVisible) { closeModalWithAnimation(); return true; }
      return false;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [modalVisible, editModalVisible, sideMenuVisible, settingsVisible, blindsControlVisible, ledMatrixVisible, groupsModalVisible, organizeMode]);

  useEffect(() => {
    if (!isScrolling || !scrollText) return;
    const cleanText = removeAccents(scrollText);
    const interval = setInterval(() => {
      setCurrentLetterIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % cleanText.length;
        const currentLetter = cleanText[nextIndex];
        const newMatrix = textToMatrix(currentLetter);
        setLedMatrix(newMatrix);
        if (selectedDevice?.ip) {
          controlLEDMatrix(selectedDevice.ip, newMatrix);
        }
        return nextIndex;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [isScrolling, scrollText, selectedDevice?.ip]);

  const DeviceCard = ({ device }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: themeColors.cardBackground }, organizeMode && styles.cardOrganizeMode, draggedDevice?.id === device.id && styles.cardSelected]}
      onPress={() => toggleDevice(device.id)}
      onLongPress={() => !organizeMode && openEditModal(device)}
      activeOpacity={0.7}
      delayLongPress={500}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{device.icon}</Text>
      </View>
      {device.isFavorite && (
        <View style={styles.favoriteBadge}>
          <Ionicons name="star" size={16} color="#FFD700" />
        </View>
      )}
      {organizeMode && draggedDevice?.id === device.id && (
        <View style={styles.selectedBadge}>
          <Ionicons name="checkmark-circle" size={24} color="#5E35B1" />
        </View>
      )}
      {organizeMode && (
        <View style={styles.dragHandle}>
          <Ionicons name="move" size={20} color="#5E35B1" />
        </View>
      )}
      <Text style={[styles.deviceName, { color: themeColors.text }]} numberOfLines={2}>{device.name}</Text>
      {device.type === 'ledmatrix' ? (
        <Text style={[styles.deviceStatus, { color: '#00B4D8' }]}>Matriz LED</Text>
      ) : (
        <Text style={[styles.deviceStatus, { color: device.statusColor }]}>{device.status}</Text>
      )}
    </TouchableOpacity>
  );

  const GroupChip = ({ group, isActive, onPress, onLongPress }) => (
    <TouchableOpacity style={[styles.groupChip, isActive && styles.groupChipActive]} onPress={onPress} onLongPress={onLongPress} delayLongPress={800}>
      <Text style={[styles.groupChipText, isActive && styles.groupChipTextActive]}>{group}</Text>
    </TouchableOpacity>
  );

  if (settingsVisible) {
    const avatarOpacity = settingsScrollY.interpolate({
      inputRange: [0, 80],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });
    const avatarTranslate = settingsScrollY.interpolate({
      inputRange: [0, 80],
      outputRange: [0, -40],
      extrapolate: 'clamp',
    });

    return (
      <View style={[styles.outerContainer, { backgroundColor: themeColors.background }]}>
        <StatusBar barStyle={themeColors.statusBar} backgroundColor="transparent" translucent={true} />
        <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>

          {/* Header transparente sobreposto ao scroll */}
          <View style={[styles.settingsHeader, { backgroundColor: 'transparent', position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }]}>
            <TouchableOpacity style={styles.headerButton} onPress={() => setSettingsVisible(false)}>
              <Ionicons name="arrow-back" size={24} color={themeColors.text} />
            </TouchableOpacity>
            <Text style={[styles.settingsHeaderTitle, { color: themeColors.text }]}>Definições</Text>
            <View style={{ width: 40 }} />
          </View>
          
          <Animated.ScrollView 
            style={styles.settingsContent} 
            showsVerticalScrollIndicator={false} 
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, paddingTop: 70 }}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { y: settingsScrollY } } }],
              { useNativeDriver: true }
            )}
            scrollEventThrottle={16}
          >
            <Animated.View style={[styles.profileSection, { opacity: avatarOpacity, transform: [{ translateY: avatarTranslate }] }]}>
              <TouchableOpacity style={styles.avatarContainer} onPress={() => setAvatarModalVisible(true)}>
                {avatarType === 'icon' && <Ionicons name={selectedAvatar} size={80} color={themeColors.accent} />}
                {avatarType === 'emoji' && <Text style={styles.avatarEmoji}>{selectedAvatar}</Text>}
                {avatarType === 'image' && avatarImageUri && <Image source={{ uri: avatarImageUri }} style={styles.avatarImage} />}
                <View style={styles.avatarEditBadge}>
                  <Ionicons name="camera" size={16} color="#fff" />
                </View>
              </TouchableOpacity>
              
              {editingUsername ? (
                <View style={styles.usernameEditContainer}>
                  <TextInput 
                    style={[styles.usernameInput, { backgroundColor: themeColors.buttonBackground, color: themeColors.text, borderColor: themeColors.activeBorder }]} 
                    value={tempUsername} 
                    onChangeText={setTempUsername} 
                    placeholder="Nome do utilizador" 
                    placeholderTextColor={themeColors.secondaryText}
                    autoFocus 
                    onBlur={() => { 
                      if (tempUsername.trim()) setUsername(tempUsername); 
                      setEditingUsername(false); 
                    }} 
                  />
                </View>
              ) : (
                <TouchableOpacity style={[styles.usernameContainer, { backgroundColor: themeColors.buttonBackground }]} onPress={() => { setTempUsername(username); setEditingUsername(true); }}>
                  <Text style={[styles.usernameText, { color: themeColors.text }]}>{username}</Text>
                  <Ionicons name="pencil" size={16} color={themeColors.buttonText} />
                </TouchableOpacity>
              )}
            </Animated.View>
            
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: themeColors.accent }]}>Conta</Text>
              <View style={[styles.emailDisplayContainer, { backgroundColor: themeColors.buttonBackground, borderColor: themeColors.buttonBorder }]}>
                <Ionicons name="mail-outline" size={20} color="#00B4D8" />
                <Text style={[styles.emailDisplayText, { color: themeColors.text }]} numberOfLines={1}>
                  {user?.email}
                </Text>
              </View>
              <TouchableOpacity 
                style={[styles.passwordButton, { backgroundColor: themeColors.buttonBackground, borderColor: themeColors.buttonBorder }]}
                onPress={() => setChangePasswordModalVisible(true)}
              >
                <Ionicons name="lock-closed-outline" size={20} color={themeColors.buttonText} />
                <Text style={[styles.settingsButtonText, { color: themeColors.buttonText }]}>Alterar Password</Text>
                <Ionicons name="chevron-forward" size={20} color={themeColors.buttonText} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.settingsSection}>
              <View style={[styles.settingsRowSwitch, { backgroundColor: themeColors.buttonBackground }]}>
                <View style={styles.settingsLabelContainer}>
                  <Ionicons name="notifications-outline" size={20} color="#00B4D8" style={{ marginRight: 8 }} />
                  <Text style={[styles.settingsSectionTitle, { color: themeColors.accent, marginBottom: 0 }]}>Notificações</Text>
                </View>
                <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} trackColor={{ false: '#D1D1D1', true: '#00B4D8' }} thumbColor="#FFFFFF" />
              </View>
            </View>
            
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: '#00B4D8' }]}>Tema da Aplicação</Text>
              <View style={styles.themeContainer}>
                <TouchableOpacity 
                  style={[styles.themeButton, { backgroundColor: themeColors.buttonBackground, borderColor: selectedTheme === 'light' ? themeColors.activeBorder : themeColors.buttonBorder }, selectedTheme === 'light' && { backgroundColor: themeColors.activeButton }]} 
                  onPress={() => setSelectedTheme('light')}
                >
                  <Ionicons name="sunny" size={20} color={selectedTheme === 'light' ? '#fff' : themeColors.buttonText} />
                  <Text style={[styles.themeButtonText, { color: selectedTheme === 'light' ? '#fff' : themeColors.buttonText }]}>Claro</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.themeButton, { backgroundColor: themeColors.buttonBackground, borderColor: selectedTheme === 'dark' ? themeColors.activeBorder : themeColors.buttonBorder }, selectedTheme === 'dark' && { backgroundColor: themeColors.activeButton }]} 
                  onPress={() => setSelectedTheme('dark')}
                >
                  <Ionicons name="moon" size={20} color={selectedTheme === 'dark' ? '#fff' : themeColors.buttonText} />
                  <Text style={[styles.themeButtonText, { color: selectedTheme === 'dark' ? '#fff' : themeColors.buttonText }]}>Escuro</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.themeButton, { backgroundColor: themeColors.buttonBackground, borderColor: selectedTheme === 'device' ? themeColors.activeBorder : themeColors.buttonBorder }, selectedTheme === 'device' && { backgroundColor: themeColors.activeButton }]} 
                  onPress={() => setSelectedTheme('device')}
                >
                  <Ionicons name="phone-portrait-outline" size={20} color={selectedTheme === 'device' ? '#fff' : themeColors.buttonText} />
                  <Text style={[styles.themeButtonText, { color: selectedTheme === 'device' ? '#fff' : themeColors.buttonText }]}>Dispositivo</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.logoutButton}
              onPress={async () => {
                try {
                  await signOut(auth);
                } catch (error) {
                  Alert.alert('Erro', 'Não foi possível sair');
                }
              }}
            >
              <Ionicons name="log-out-outline" size={20} color="#EF5350" />
              <Text style={styles.logoutButtonText}>Sair da conta</Text>
            </TouchableOpacity>
          </Animated.ScrollView>

          <Modal animationType="fade" transparent={true} visible={avatarModalVisible} onRequestClose={() => setAvatarModalVisible(false)}>
            <View style={styles.avatarModalOverlay}>
              <View style={StyleSheet.absoluteFill}>
                <TouchableOpacity style={styles.avatarModalBackdrop} activeOpacity={1} onPress={() => setAvatarModalVisible(false)} />
              </View>
              <View style={[styles.avatarModalContent, { backgroundColor: themeColors.background }]}>
                <Text style={[styles.avatarModalTitle, { color: themeColors.text }]}>Escolher Avatar</Text>
                <ScrollView showsVerticalScrollIndicator={false}>
                  <Text style={[styles.avatarModalSectionTitle, { color: themeColors.text }]}>Foto</Text>
                  <View style={styles.photoButtonsContainer}>
                    <TouchableOpacity style={[styles.photoButton, { backgroundColor: themeColors.buttonBackground, borderColor: themeColors.buttonBorder }]} onPress={takePhoto}>
                      <Ionicons name="camera" size={32} color={themeColors.buttonText} />
                      <Text style={[styles.photoButtonText, { color: themeColors.buttonText }]}>Câmara</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.photoButton, { backgroundColor: themeColors.buttonBackground, borderColor: themeColors.buttonBorder }]} onPress={pickImageFromGallery}>
                      <Ionicons name="images" size={32} color={themeColors.buttonText} />
                      <Text style={[styles.photoButtonText, { color: themeColors.buttonText }]}>Galeria</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={[styles.avatarModalSectionTitle, { color: themeColors.text }]}>Ícones</Text>
                  <View style={styles.avatarGrid}>
                    {avatarIcons.map((icon, index) => (
                      <TouchableOpacity key={index} style={[styles.avatarOption, avatarType === 'icon' && selectedAvatar === icon && styles.avatarOptionActive]} onPress={() => { setAvatarType('icon'); setSelectedAvatar(icon); setAvatarModalVisible(false); }}>
                        <Ionicons name={icon} size={40} color="#00B4D8" />
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={[styles.avatarModalSectionTitle, { color: themeColors.text }]}>Emojis</Text>
                  <View style={styles.avatarGrid}>
                    {avatarEmojis.map((emoji, index) => (
                      <TouchableOpacity key={index} style={[styles.avatarOption, avatarType === 'emoji' && selectedAvatar === emoji && styles.avatarOptionActive]} onPress={() => { setAvatarType('emoji'); setSelectedAvatar(emoji); setAvatarModalVisible(false); }}>
                        <Text style={styles.avatarEmojiOption}>{emoji}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
                <TouchableOpacity style={styles.avatarModalCloseButton} onPress={() => setAvatarModalVisible(false)}>
                  <Text style={styles.avatarModalCloseButtonText}>Fechar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          <Modal animationType="slide" transparent={true} visible={changePasswordModalVisible} onRequestClose={() => setChangePasswordModalVisible(false)}>
            <View style={styles.changePasswordModalOverlay}>
              <TouchableOpacity style={styles.changePasswordModalBackdrop} activeOpacity={1} onPress={() => setChangePasswordModalVisible(false)} />
              <View style={[styles.changePasswordModalContent, { backgroundColor: themeColors.background }]}>
                <View style={styles.modalHandleArea}>
                  <View style={styles.modalHandle} />
                </View>
                <Text style={[styles.modalTitle, { color: themeColors.text }]}>Alterar Password</Text>
                <ScrollView showsVerticalScrollIndicator={false} style={styles.changePasswordScroll}>
                  <Text style={[styles.label, { color: themeColors.text }]}>Password Atual</Text>
                  <View style={[styles.passwordInputContainer, { backgroundColor: themeColors.cardBackground, borderColor: themeColors.border }]}>
                    <Ionicons name="lock-closed-outline" size={20} color="#00B4D8" style={{ marginRight: 12 }} />
                    <TextInput
                      style={[styles.passwordInput, { color: themeColors.text }]}
                      placeholder="Escreve a password atual"
                      placeholderTextColor={themeColors.secondaryText}
                      value={currentPassword}
                      onChangeText={setCurrentPassword}
                      secureTextEntry={!showCurrentPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                      <Ionicons name={showCurrentPassword ? "eye-outline" : "eye-off-outline"} size={20} color={themeColors.secondaryText} />
                    </TouchableOpacity>
                  </View>
                  <Text style={[styles.label, { color: themeColors.text }]}>Nova Password</Text>
                  <View style={[styles.passwordInputContainer, { backgroundColor: themeColors.cardBackground, borderColor: themeColors.border }]}>
                    <Ionicons name="key-outline" size={20} color="#00B4D8" style={{ marginRight: 12 }} />
                    <TextInput
                      style={[styles.passwordInput, { color: themeColors.text }]}
                      placeholder="Mínimo 6 caracteres"
                      placeholderTextColor={themeColors.secondaryText}
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry={!showNewPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                      <Ionicons name={showNewPassword ? "eye-outline" : "eye-off-outline"} size={20} color={themeColors.secondaryText} />
                    </TouchableOpacity>
                  </View>
                  <Text style={[styles.label, { color: themeColors.text }]}>Confirmar Nova Password</Text>
                  <View style={[styles.passwordInputContainer, { backgroundColor: themeColors.cardBackground, borderColor: themeColors.border }]}>
                    <Ionicons name="key-outline" size={20} color="#00B4D8" style={{ marginRight: 12 }} />
                    <TextInput
                      style={[styles.passwordInput, { color: themeColors.text }]}
                      placeholder="Repete a nova password"
                      placeholderTextColor={themeColors.secondaryText}
                      value={confirmNewPassword}
                      onChangeText={setConfirmNewPassword}
                      secureTextEntry={!showConfirmPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                      <Ionicons name={showConfirmPassword ? "eye-outline" : "eye-off-outline"} size={20} color={themeColors.secondaryText} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.modalButtons}>
                    <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => { setCurrentPassword(''); setNewPassword(''); setConfirmNewPassword(''); setChangePasswordModalVisible(false); }}>
                      <Text style={styles.cancelButtonText}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.modalButton, styles.addButton]} onPress={handleChangePassword}>
                      <Text style={styles.addButtonText}>Confirmar</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </View>
          </Modal>

        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={[styles.outerContainer, { backgroundColor: themeColors.background }]}>
      <StatusBar barStyle={themeColors.statusBar} backgroundColor={themeColors.background} translucent={true} />
      <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
        
        <View style={[styles.header, { backgroundColor: themeColors.background }]}>
          <TouchableOpacity style={styles.menuButton} onPress={() => setSideMenuVisible(true)}>
            <Ionicons name="menu" size={24} color={themeColors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: themeColors.text }]}>{houseName || houseNameDisplay}</Text>
          <TouchableOpacity style={styles.profileButton} onPress={() => setSettingsVisible(true)}>
            <Ionicons name="person-circle-outline" size={32} color={themeColors.text} />
          </TouchableOpacity>
        </View>

        {organizeMode && (
          <View style={styles.organizeBanner}>
            <TouchableOpacity style={styles.exitOrganizeButton} onPress={exitOrganizeMode}>
              <Ionicons name="close-circle" size={24} color="#5E35B1" />
            </TouchableOpacity>
            <View style={styles.organizeBannerContent}>
              <Ionicons name="move" size={20} color="#5E35B1" />
              <Text style={styles.organizeBannerText}>{draggedDevice ? 'Clica onde mover' : 'Clica para mover'}</Text>
            </View>
          </View>
        )}

        <ScrollView 
          style={[styles.scrollView, { backgroundColor: themeColors.background }]} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View style={styles.grid}>
            {getFilteredDevices().map((device) => (
              <DeviceCard key={device.id} device={device} />
            ))}
          </View>
        </ScrollView>

        <View style={[styles.bottomNav, { backgroundColor: themeColors.background, borderTopColor: themeColors.border }]}>
          <View style={styles.groupsNavContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.groupsNavScroll}>
              {groups.map((group, index) => (
                <GroupChip key={index} group={group} isActive={currentGroup === group} onPress={() => setCurrentGroup(group)} onLongPress={() => group !== 'Todos' && deleteGroup(group)} />
              ))}
              <TouchableOpacity style={styles.addGroupButtonNav} onPress={() => setGroupsModalVisible(true)}>
                <Ionicons name="add-circle-outline" size={20} color="#5E35B1" />
              </TouchableOpacity>
            </ScrollView>
          </View>
          
          <View style={styles.mainNavContainer}>
            <TouchableOpacity style={styles.navItem} onPress={() => { setActiveTab('home'); exitOrganizeMode(); }}>
              <View style={activeTab === 'home' ? styles.activeNavIcon : styles.navIcon}>
                <Ionicons name="home" size={24} color={activeTab === 'home' ? '#fff' : '#5E35B1'} />
              </View>
              <Text style={styles.navText}>Início</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem} onPress={() => { if (organizeMode) exitOrganizeMode(); else startOrganizeMode(); }}>
              <View style={organizeMode ? styles.activeNavIcon : styles.navIcon}>
                <Ionicons name={organizeMode ? "checkmark" : "move"} size={24} color={organizeMode ? '#fff' : '#5E35B1'} />
              </View>
              <Text style={styles.navText}>{organizeMode ? 'Concluir' : 'Organizar'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.navItem} onPress={() => { setActiveTab('add'); exitOrganizeMode(); setModalVisible(true); }}>
              <View style={activeTab === 'add' ? styles.activeNavIcon : styles.navIconAdd}>
                <Ionicons name="add" size={32} color={activeTab === 'add' ? '#fff' : '#5E35B1'} />
              </View>
              <Text style={styles.navText}>Adicionar</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Modal animationType="none" transparent={true} visible={sideMenuVisible} onRequestClose={closeSideMenu} statusBarTranslucent={true}>
          <View style={styles.sideMenuOverlay}>
            <Animated.View style={[StyleSheet.absoluteFill, styles.sideMenuBackdrop, { opacity: backdropOpacity }]}>
              <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={closeSideMenu} />
            </Animated.View>
            <Animated.View style={[styles.sideMenu, { transform: [{ translateX: slideAnim }], backgroundColor: themeColors.background }]} {...sideMenuPanResponder.panHandlers}>
              <View style={[styles.sideMenuHeader, { borderBottomColor: themeColors.border }]}>
                <Text style={[styles.sideMenuTitle, { color: themeColors.text }]}>Domotic Core</Text>
              </View>
              <View style={styles.sideMenuContent}>
                <TouchableOpacity style={styles.sideMenuItem} onPress={closeSideMenu}>
                  <Ionicons name="home-outline" size={24} color={themeColors.text} />
                  <Text style={[styles.sideMenuItemText, { color: themeColors.text }]}>Início</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sideMenuItem} onPress={() => { closeSideMenu(); setGroupsModalVisible(true); }}>
                  <Ionicons name="apps-outline" size={24} color={themeColors.text} />
                  <Text style={[styles.sideMenuItemText, { color: themeColors.text }]}>Grupos</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sideMenuItem} onPress={() => { closeSideMenu(); navigation.navigate('Security'); }}>
                  <Ionicons name="shield-outline" size={24} color={themeColors.text} />
                  <Text style={[styles.sideMenuItemText, { color: themeColors.text }]}>Segurança</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.sideMenuItem} onPress={() => { closeSideMenu(); setSettingsVisible(true); }}>
                  <Ionicons name="settings-outline" size={24} color={themeColors.text} />
                  <Text style={[styles.sideMenuItemText, { color: themeColors.text }]}>Definições</Text>
                </TouchableOpacity>
                <View style={[styles.sideMenuDivider, { backgroundColor: themeColors.border }]} />
                <TouchableOpacity style={styles.sideMenuItem}>
                  <Ionicons name="information-circle-outline" size={24} color={themeColors.text} />
                  <Text style={[styles.sideMenuItemText, { color: themeColors.text }]}>Sobre</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        </Modal>

        <Modal animationType="slide" transparent={true} visible={groupsModalVisible} onRequestClose={() => setGroupsModalVisible(false)}>
          <View style={styles.groupsModalOverlay}>
            <TouchableOpacity style={styles.groupsModalBackdrop} activeOpacity={1} onPress={() => setGroupsModalVisible(false)} />
            <View style={[styles.groupsModalContent, { backgroundColor: themeColors.background }]}>
              <View style={styles.modalHandleArea}>
                <View style={styles.modalHandle} />
              </View>
              <Text style={[styles.modalTitle, { color: themeColors.text }]}>Gerir Grupos</Text>
              <View style={styles.addGroupContainer}>
                <TextInput 
                  style={[styles.addGroupInput, { backgroundColor: themeColors.cardBackground, color: themeColors.text, borderColor: themeColors.border }]} 
                  placeholder="Novo grupo" 
                  value={newGroupName} 
                  onChangeText={setNewGroupName} 
                  placeholderTextColor={themeColors.secondaryText} 
                />
                <TouchableOpacity style={styles.addGroupButtonModal} onPress={addNewGroup}>
                  <Ionicons name="add-circle" size={24} color="#5E35B1" />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.groupsList}>
                {groups.filter(g => g !== 'Todos').map((group, index) => (
                  <View key={index} style={[styles.groupListItem, { backgroundColor: themeColors.cardBackground }]}>
                    <View style={styles.groupListItemLeft}>
                      <Ionicons name="folder-outline" size={24} color="#00B4D8" />
                      <Text style={[styles.groupListItemText, { color: themeColors.text }]}>{group}</Text>
                    </View>
                    <TouchableOpacity onPress={() => deleteGroup(group)}>
                      <Ionicons name="trash-outline" size={20} color="#EF5350" />
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
              <TouchableOpacity style={styles.groupsModalCloseButton} onPress={() => setGroupsModalVisible(false)}>
                <Text style={styles.groupsModalCloseButtonText}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal animationType="none" transparent={true} visible={modalVisible || editModalVisible} onRequestClose={closeModalWithAnimation} statusBarTranslucent={true}>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: modalBackdrop, backgroundColor: 'rgba(0,0,0,0.7)' }]}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={closeModalWithAnimation} />
          </Animated.View>
          <Animated.View style={[styles.modalContainer, { transform: [{ translateY: modalSlide }] }]}>
            <View style={[styles.modalContentWrapper, { backgroundColor: themeColors.background }]}>
              <View {...modalHandlePanResponder.panHandlers} style={styles.modalHandleArea}>
                <View style={styles.modalHandle} />
              </View>
              <Text style={[styles.modalTitle, { color: themeColors.text }]}>{editModalVisible ? 'Editar' : 'Adicionar'}</Text>
              <ScrollView style={styles.modalScrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.modalContent}>
                  <Text style={[styles.label, { color: themeColors.text }]}>Nome</Text>
                  <TextInput 
                    style={[styles.input, { backgroundColor: themeColors.cardBackground, color: themeColors.text, borderColor: themeColors.border }]} 
                    placeholder="Ex: Luz Quarto" 
                    value={deviceName} 
                    onChangeText={setDeviceName} 
                    placeholderTextColor={themeColors.secondaryText} 
                  />
                  
                  <Text style={[styles.label, { color: themeColors.text }]}>IP (Opcional)</Text>
                  <TextInput 
                    style={[styles.input, { backgroundColor: themeColors.cardBackground, color: themeColors.text, borderColor: themeColors.border }]} 
                    placeholder="192.168.1.100" 
                    value={deviceIP} 
                    onChangeText={setDeviceIP} 
                    placeholderTextColor={themeColors.secondaryText} 
                  />
                  
                  <Text style={[styles.label, { color: themeColors.text }]}>Grupo</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.groupSelectScroll}>
                    {groups.map((group, index) => (
                      <TouchableOpacity 
                        key={index} 
                        style={[styles.groupSelectOption, { backgroundColor: themeColors.cardBackground, borderColor: selectedGroup === group ? '#00B4D8' : themeColors.border }]} 
                        onPress={() => setSelectedGroup(group)}
                      >
                        <Text style={[styles.groupSelectOptionText, { color: selectedGroup === group ? '#00B4D8' : themeColors.text }]}>{group}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                  
                  <Text style={[styles.label, { color: themeColors.text }]}>Tipo</Text>
                  <View style={styles.typeContainer}>
                    <TouchableOpacity style={[styles.typeButton, { backgroundColor: themeColors.cardBackground, borderColor: selectedType === 'switch' ? '#00B4D8' : themeColors.border }]} onPress={() => setSelectedType('switch')}>
                      <Text style={[styles.typeButtonText, { color: selectedType === 'switch' ? '#00B4D8' : themeColors.text }]}>Switch</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.typeButton, { backgroundColor: themeColors.cardBackground, borderColor: selectedType === 'door' ? '#00B4D8' : themeColors.border }]} onPress={() => setSelectedType('door')}>
                      <Text style={[styles.typeButtonText, { color: selectedType === 'door' ? '#00B4D8' : themeColors.text }]}>Estores</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.typeContainer}>
                    <TouchableOpacity style={[styles.typeButton, { backgroundColor: themeColors.cardBackground, borderColor: selectedType === 'gate' ? '#00B4D8' : themeColors.border }]} onPress={() => setSelectedType('gate')}>
                      <Text style={[styles.typeButtonText, { color: selectedType === 'gate' ? '#00B4D8' : themeColors.text }]}>Portão</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.typeButton, { backgroundColor: themeColors.cardBackground, borderColor: selectedType === 'ledmatrix' ? '#00B4D8' : themeColors.border }]} onPress={() => setSelectedType('ledmatrix')}>
                      <Text style={[styles.typeButtonText, { color: selectedType === 'ledmatrix' ? '#00B4D8' : themeColors.text }]}>Matriz LED</Text>
                    </TouchableOpacity>
                  </View>
                  
                  <Text style={[styles.label, { color: themeColors.text }]}>Ícone</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconScroll}>
                    {deviceIcons.map((icon, index) => (
                      <TouchableOpacity key={index} style={[styles.iconOption, { backgroundColor: themeColors.cardBackground, borderColor: selectedIcon === icon ? '#00B4D8' : themeColors.border }]} onPress={() => setSelectedIcon(icon)}>
                        <Text style={styles.iconOptionText}>{icon}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <View style={styles.favoriteToggleContainer}>
                    <Text style={[styles.favoriteLabel, { color: themeColors.text }]}>⭐ Favorito</Text>
                    <Switch 
                      value={editModalVisible ? (selectedDevice?.isFavorite || false) : isFavoriteNew} 
                      onValueChange={() => {
                        if (editModalVisible) {
                          setDevices(devices.map(d => d.id === selectedDevice.id ? { ...d, isFavorite: !d.isFavorite } : d));
                          setSelectedDevice({ ...selectedDevice, isFavorite: !selectedDevice.isFavorite });
                        } else {
                          setIsFavoriteNew(!isFavoriteNew);
                        }
                      }}
                      trackColor={{ false: '#D1D1D1', true: '#FFD700' }} 
                      thumbColor="#FFFFFF" 
                    />
                  </View>
                  
                  <View style={styles.modalButtons}>
                    <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={closeModalWithAnimation}>
                      <Text style={styles.cancelButtonText}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.modalButton, styles.addButton]} onPress={editModalVisible ? updateDevice : addDevice}>
                      <Text style={styles.addButtonText}>{editModalVisible ? 'Atualizar' : 'Adicionar'}</Text>
                    </TouchableOpacity>
                  </View>
                  
                  {editModalVisible && (
                    <TouchableOpacity style={styles.deleteButton} onPress={deleteDevice}>
                      <Ionicons name="trash-outline" size={20} color="#F44336" />
                      <Text style={styles.deleteButtonText}>Apagar</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </ScrollView>
            </View>
          </Animated.View>
        </Modal>

        <Modal animationType="none" transparent={true} visible={blindsControlVisible} onRequestClose={closeBlindsControl} statusBarTranslucent={true}>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: blindsModalBackdrop, backgroundColor: 'rgba(0,0,0,0.5)' }]}>
            <TouchableOpacity style={StyleSheet.absoluteFill} onPress={closeBlindsControl} activeOpacity={1} />
          </Animated.View>
          <Animated.View style={[styles.blindsModal, { transform: [{ translateY: blindsModalSlide }] }]}>
            <View style={styles.blindsContent}>
              <Text style={styles.blindsTitle}>
                {selectedDevice?.type === 'gate' ? 'Portão' : 'Estores'}
              </Text>
              <Text style={styles.blindsSubtitle}>{selectedDevice?.name}</Text>
              <View style={styles.blindsMainContent}>
                <View style={styles.blindsContainer}>
                  <View style={[styles.blindsOpen, { height: `${blindsPosition}%` }]} />
                  <View style={[styles.blindsClosed, { height: `${100 - blindsPosition}%` }]} />
                </View>
                <Text style={styles.blindsPercentage}>{blindsPosition}%</Text>
                <View style={styles.sliderVerticalWrapper}>
                  <Slider style={styles.verticalSlider} minimumValue={0} maximumValue={100} value={blindsPosition} onValueChange={handleSliderChange} onSlidingComplete={handleSliderComplete} minimumTrackTintColor="#00B4D8" maximumTrackTintColor="#E0E0E0" thumbTintColor="#00B4D8" />
                </View>
              </View>
              <View style={styles.blindsPresets}>
                <TouchableOpacity style={styles.presetButton} onPress={() => handleSliderComplete(100)}>
                  <Ionicons name="arrow-up-circle" size={24} color="#00B4D8" />
                  <Text style={styles.presetButtonText}>Abrir</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.presetButton} onPress={() => handleSliderComplete(50)}>
                  <Ionicons name="remove-circle" size={24} color="#00B4D8" />
                  <Text style={styles.presetButtonText}>Meio</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.presetButton} onPress={() => handleSliderComplete(0)}>
                  <Ionicons name="arrow-down-circle" size={24} color="#00B4D8" />
                  <Text style={styles.presetButtonText}>Fechar</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.blindsCloseButton} onPress={closeBlindsControl}>
                <Text style={styles.blindsCloseButtonText}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </Modal>

        <Modal animationType="none" transparent={true} visible={ledMatrixVisible} onRequestClose={closeLEDMatrix} statusBarTranslucent={true}>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: ledMatrixModalBackdrop, backgroundColor: 'rgba(0,0,0,0.5)' }]}>
            <TouchableOpacity style={StyleSheet.absoluteFill} onPress={closeLEDMatrix} activeOpacity={1} />
          </Animated.View>
          <Animated.View style={[styles.ledMatrixModal, { transform: [{ translateY: ledMatrixModalSlide }] }]}>
            <ScrollView style={styles.ledMatrixScrollView}>
              <View style={styles.ledMatrixContent}>
                <Text style={styles.ledMatrixTitle}>{selectedDevice?.name}</Text>
                <Text style={styles.ledMatrixSubtitle}>Matriz LED</Text>
                
                <View style={styles.ledMatrixGrid}>
                  {ledMatrix.map((row, rowIndex) => (
                    <View key={rowIndex} style={styles.ledMatrixRow}>
                      {row.map((led, colIndex) => {
                        return (
                          <TouchableOpacity
                            key={colIndex}
                            style={[styles.ledButton, led && styles.ledButtonActive]}
                            onPress={() => toggleLED(rowIndex, colIndex)}
                            activeOpacity={0.7}
                          >
                            <View style={[styles.ledCircle, led && styles.ledCircleActive]} />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  ))}
                </View>
                
                <View style={styles.scrollTextSection}>
                  <Text style={styles.scrollTextTitle}>✨ Texto Animado</Text>
                  <TextInput
                    style={styles.scrollTextInput}
                    placeholder="Escreve aqui..."
                    placeholderTextColor="#999"
                    value={scrollText}
                    onChangeText={setScrollText}
                    maxLength={200}
                    multiline={true}
                    numberOfLines={3}
                  />
                  <View style={styles.scrollControls}>
                    <TouchableOpacity 
                      style={[styles.scrollControlButton, isScrolling && styles.scrollControlButtonActive]} 
                      onPress={startScroll}
                      disabled={isScrolling}
                    >
                      <Ionicons name="play" size={20} color="#fff" />
                      <Text style={styles.scrollControlButtonText}>Play</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.scrollControlButton} 
                      onPress={pauseScroll}
                      disabled={!isScrolling}
                    >
                      <Ionicons name="pause" size={20} color="#fff" />
                      <Text style={styles.scrollControlButtonText}>Pausar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.scrollControlButton} 
                      onPress={stopScroll}
                    >
                      <Ionicons name="stop" size={20} color="#fff" />
                      <Text style={styles.scrollControlButtonText}>Parar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                
                <Text style={styles.lettersSectionTitle}>Letras</Text>
                <View style={styles.letterButtonsContainer}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z'].map((letter) => (
                      <TouchableOpacity 
                        key={letter} 
                        style={styles.letterButton}
                        onPress={() => {
                          setIsScrolling(false);
                          const newMatrix = textToMatrix(letter);
                          setLedMatrix(newMatrix);
                          if (selectedDevice?.ip) controlLEDMatrix(selectedDevice.ip, newMatrix);
                        }}
                      >
                        <Text style={styles.letterButtonText}>{letter}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                
                <Text style={styles.lettersSectionTitle}>Números</Text>
                <View style={styles.letterButtonsContainer}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {['0','1','2','3','4','5','6','7','8','9'].map((num) => (
                      <TouchableOpacity 
                        key={num} 
                        style={styles.letterButton}
                        onPress={() => {
                          setIsScrolling(false);
                          const newMatrix = textToMatrix(num);
                          setLedMatrix(newMatrix);
                          if (selectedDevice?.ip) controlLEDMatrix(selectedDevice.ip, newMatrix);
                        }}
                      >
                        <Text style={styles.letterButtonText}>{num}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                
                <Text style={styles.lettersSectionTitle}>Símbolos</Text>
                <View style={styles.letterButtonsContainer}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {['!','?','❤','★'].map((symbol) => (
                      <TouchableOpacity 
                        key={symbol} 
                        style={styles.letterButton}
                        onPress={() => {
                          setIsScrolling(false);
                          const newMatrix = textToMatrix(symbol);
                          setLedMatrix(newMatrix);
                          if (selectedDevice?.ip) controlLEDMatrix(selectedDevice.ip, newMatrix);
                        }}
                      >
                        <Text style={styles.letterButtonText}>{symbol}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                
                <View style={styles.ledMatrixControls}>
                  <TouchableOpacity style={styles.ledControlButton} onPress={() => { setIsScrolling(false); clearMatrix(); }}>
                    <Ionicons name="close-circle-outline" size={24} color="#fff" />
                    <Text style={styles.ledControlButtonText}>Limpar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.ledControlButton, styles.ledControlButtonFill]} onPress={() => { setIsScrolling(false); fillMatrix(); }}>
                    <Ionicons name="square" size={24} color="#fff" />
                    <Text style={styles.ledControlButtonText}>Preencher</Text>
                  </TouchableOpacity>
                </View>
                
                <TouchableOpacity style={styles.ledMatrixCloseButton} onPress={closeLEDMatrix}>
                  <Text style={styles.ledMatrixCloseButtonText}>Fechar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Animated.View>
        </Modal>

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: { flex: 1 },
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, paddingTop: 60 },
  settingsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, paddingTop: 50 },
  settingsHeaderTitle: { fontSize: 20, fontWeight: '600', textAlign: 'center', flex: 1 },
  menuButton: { padding: 8 },
  headerButton: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: '600' },
  profileButton: { padding: 4 },
  organizeBanner: { backgroundColor: '#EDE7F6', paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#D1C4E9' },
  organizeBannerContent: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  organizeBannerText: { fontSize: 14, color: '#5E35B1', fontWeight: '600' },
  exitOrganizeButton: { marginRight: 12 },
  scrollView: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8 },
  card: { width: '31%', margin: '1.16%', borderRadius: 16, padding: 12, aspectRatio: 1, justifyContent: 'space-between', position: 'relative' },
  cardOrganizeMode: { borderWidth: 2, borderColor: '#D1C4E9', borderStyle: 'dashed' },
  cardSelected: { borderColor: '#5E35B1', borderStyle: 'solid', borderWidth: 3, transform: [{ scale: 0.95 }] },
  selectedBadge: { position: 'absolute', top: 6, left: 6, backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 12 },
  dragHandle: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 12, padding: 4 },
  favoriteBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 12, padding: 4 },
  iconContainer: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.5)', justifyContent: 'center', alignItems: 'center' },
  icon: { fontSize: 28 },
  deviceName: { fontSize: 12, fontWeight: '600', marginTop: 8 },
  deviceStatus: { fontSize: 11, fontWeight: '500', marginTop: 2 },
  bottomNav: { borderTopWidth: 1 },
  groupsNavContainer: { borderBottomWidth: 1, paddingVertical: 8 },
  groupsNavScroll: { paddingHorizontal: 16, gap: 8 },
  groupChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F5F5F5', borderWidth: 2, borderColor: '#E0E0E0' },
  groupChipActive: { backgroundColor: '#5E35B1', borderColor: '#5E35B1' },
  groupChipText: { fontSize: 14, fontWeight: '600', color: '#666' },
  groupChipTextActive: { color: '#FFFFFF' },
  addGroupButtonNav: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#EDE7F6', borderWidth: 2, borderColor: '#5E35B1' },
  mainNavContainer: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 16, justifyContent: 'space-around' },
  navItem: { alignItems: 'center', padding: 8, flex: 1 },
  activeNavIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#5E35B1', justifyContent: 'center', alignItems: 'center' },
  navIcon: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  navIconAdd: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  navText: { fontSize: 11, color: '#5E35B1', marginTop: 4 },
  
  sideMenuOverlay: { flex: 1, flexDirection: 'row' },
  sideMenuBackdrop: { backgroundColor: 'rgba(0,0,0,0.5)' },
  sideMenu: { width: MENU_WIDTH, paddingTop: 0, borderTopRightRadius: 20, borderBottomRightRadius: 20, height: '100%' },
  sideMenuHeader: { paddingHorizontal: 16, paddingVertical: 12, paddingTop: 70, borderBottomWidth: 1, alignItems: 'center' },
  sideMenuTitle: { fontSize: 20, fontWeight: '600' },
  sideMenuContent: { paddingTop: 20 },
  sideMenuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20, gap: 16 },
  sideMenuItemText: { fontSize: 16, fontWeight: '500' },
  sideMenuDivider: { height: 1, marginVertical: 12, marginHorizontal: 20 },
  
  groupsModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  groupsModalBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  groupsModalContent: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '70%' },
  addGroupContainer: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  addGroupInput: { flex: 1, borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 16 },
  addGroupButtonModal: { padding: 12, justifyContent: 'center', alignItems: 'center' },
  groupsList: { maxHeight: 300 },
  groupListItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, paddingHorizontal: 12, borderRadius: 10, marginBottom: 8 },
  groupListItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  groupListItemText: { fontSize: 16, fontWeight: '500' },
  groupsModalCloseButton: { backgroundColor: '#5E35B1', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 20 },
  groupsModalCloseButtonText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  
  modalContainer: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  modalContentWrapper: { borderTopLeftRadius: 20, borderTopRightRadius: 20, height: SCREEN_HEIGHT * 0.9, paddingBottom: 20 },
  modalHandleArea: { paddingVertical: 12, alignItems: 'center' },
  modalScrollContent: { flex: 1 },
  modalContent: { padding: 24, paddingTop: 0 },
  modalHandle: { width: 40, height: 5, backgroundColor: '#DDD', borderRadius: 3 },
  modalTitle: { fontSize: 22, fontWeight: '700', marginBottom: 20, textAlign: 'center', paddingHorizontal: 24 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 12 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 16 },
  groupSelectScroll: { maxHeight: 50, marginBottom: 8 },
  groupSelectOption: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 2, marginRight: 8 },
  groupSelectOptionText: { fontSize: 14, fontWeight: '600' },
  typeContainer: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  typeButton: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 2, alignItems: 'center' },
  typeButtonText: { fontSize: 13, fontWeight: '600' },
  iconScroll: { maxHeight: 80, marginBottom: 8 },
  iconOption: { width: 50, height: 50, justifyContent: 'center', alignItems: 'center', borderRadius: 10, borderWidth: 2, marginRight: 8 },
  iconOptionText: { fontSize: 24 },
  favoriteToggleContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingVertical: 8 },
  favoriteLabel: { fontSize: 14, fontWeight: '600' },
  modalButtons: { flexDirection: 'row', gap: 10, marginTop: 24 },
  modalButton: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center' },
  cancelButton: { backgroundColor: '#F5F5F5' },
  cancelButtonText: { fontSize: 16, fontWeight: '600', color: '#666' },
  addButton: { backgroundColor: '#5E35B1' },
  addButtonText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  deleteButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 10, backgroundColor: '#FFEBEE', borderWidth: 1, borderColor: '#F44336', marginTop: 16 },
  deleteButtonText: { fontSize: 15, fontWeight: '600', color: '#F44336' },
  
  blindsModal: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, elevation: 10 },
  blindsContent: { padding: 24, paddingBottom: 40 },
  blindsTitle: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  blindsSubtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 24 },
  blindsMainContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', marginBottom: 32, height: 350 },
  blindsContainer: { width: 100, height: 280, borderRadius: 12, overflow: 'hidden', borderWidth: 3, borderColor: '#00B4D8' },
  blindsOpen: { width: '100%', backgroundColor: '#E3F2FD' },
  blindsClosed: { width: '100%', backgroundColor: '#90CAF9' },
  blindsPercentage: { fontSize: 48, fontWeight: '700', color: '#00B4D8' },
  sliderVerticalWrapper: { height: 280, width: 70, justifyContent: 'center', alignItems: 'center' },
  verticalSlider: { width: 280, height: 70, transform: [{ rotate: '-90deg' }] },
  blindsPresets: { flexDirection: 'row', justifyContent: 'space-around', gap: 12 },
  presetButton: { flex: 1, backgroundColor: '#E3F2FD', borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 2, borderColor: '#00B4D8' },
  presetButtonText: { fontSize: 12, fontWeight: '600', color: '#00B4D8', marginTop: 4 },
  blindsCloseButton: { backgroundColor: '#f5f5f5', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  blindsCloseButtonText: { color: '#333', fontSize: 16, fontWeight: '600' },
  
  ledMatrixModal: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, elevation: 10, maxHeight: '92%' },
  ledMatrixScrollView: { flex: 1 },
  ledMatrixContent: { padding: 16, paddingBottom: 30 },
  ledMatrixTitle: { fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 2 },
  ledMatrixSubtitle: { fontSize: 13, color: '#666', textAlign: 'center', marginBottom: 12 },
  ledMatrixGrid: { backgroundColor: '#1a1a1a', borderRadius: 12, padding: 8, marginBottom: 20, alignSelf: 'center', marginHorizontal: 4 },
  ledMatrixRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 4 },
  ledButton: { width: 44, height: 32, justifyContent: 'center', alignItems: 'center', marginHorizontal: 1.5, borderRadius: 6, backgroundColor: '#2a2a2a', borderWidth: 1.5, borderColor: '#3a3a3a' },
  ledButtonActive: { backgroundColor: '#4a4a4a', borderColor: '#00B4D8' },
  ledCircle: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#666' },
  ledCircleActive: { backgroundColor: '#00B4D8', shadowColor: '#00B4D8', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 6 },
  ledMatrixControls: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  ledControlButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, backgroundColor: '#EF5350', borderRadius: 12 },
  ledControlButtonFill: { backgroundColor: '#4CAF50' },
  ledControlButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  ledMatrixCloseButton: { backgroundColor: '#f5f5f5', padding: 16, borderRadius: 12, alignItems: 'center' },
  ledMatrixCloseButtonText: { color: '#333', fontSize: 16, fontWeight: '600' },
  
  lettersSectionTitle: { fontSize: 14, fontWeight: '600', color: '#666', marginTop: 16, marginBottom: 8, paddingHorizontal: 4 },
  letterButtonsContainer: { marginBottom: 12 },
  letterButton: { backgroundColor: '#5E35B1', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, marginHorizontal: 3, minWidth: 40, alignItems: 'center' },
  letterButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  scrollTextSection: { backgroundColor: '#F0F4FF', borderRadius: 12, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#5E35B1' },
  scrollTextTitle: { fontSize: 16, fontWeight: '700', color: '#5E35B1', marginBottom: 12, textAlign: 'center' },
  scrollTextInput: { backgroundColor: '#fff', borderRadius: 8, padding: 12, fontSize: 16, borderWidth: 1, borderColor: '#DDD', marginBottom: 12, minHeight: 80, textAlignVertical: 'top' },
  scrollControls: { flexDirection: 'row', gap: 8 },
  scrollControlButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#5E35B1', padding: 12, borderRadius: 8 },
  scrollControlButtonActive: { backgroundColor: '#7E55D1' },
  scrollControlButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  
  settingsContent: { flex: 1 },
  profileSection: { alignItems: 'center', paddingTop: 20, marginBottom: 24 },
  avatarContainer: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center', marginBottom: 16, position: 'relative', borderWidth: 3, borderColor: '#00B4D8' },
  avatarEmoji: { fontSize: 60 },
  avatarImage: { width: 114, height: 114, borderRadius: 57 },
  avatarEditBadge: { position: 'absolute', bottom: 0, right: 0, width: 36, height: 36, borderRadius: 18, backgroundColor: '#00B4D8', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' },
  usernameContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  usernameText: { fontSize: 20, fontWeight: '600' },
  usernameEditContainer: { width: '80%' },
  usernameInput: { fontSize: 20, fontWeight: '600', textAlign: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 2 },
  settingsSection: { marginBottom: 24 },
  settingsSectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  settingsButtonRow: { flexDirection: 'row', gap: 12 },
  settingsButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, padding: 16, borderWidth: 2 },
  settingsButtonText: { fontSize: 14, fontWeight: '600' },
  settingsRowSwitch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 12 },
  settingsLabelContainer: { flexDirection: 'row', alignItems: 'center' },
  themeContainer: { flexDirection: 'row', gap: 8 },
  themeButton: { flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 12, padding: 12, borderWidth: 2 },
  themeButtonText: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FFEBEE', borderRadius: 12, padding: 16, marginTop: 8, borderWidth: 2, borderColor: '#EF5350' },
  logoutButtonText: { fontSize: 16, fontWeight: '600', color: '#EF5350' },
  
  avatarModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  avatarModalBackdrop: { backgroundColor: 'rgba(0,0,0,0.5)' },
  avatarModalContent: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40, maxHeight: '85%' },
  avatarModalTitle: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 20 },
  avatarModalSectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12, marginTop: 16 },
  photoButtonsContainer: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  photoButton: { flex: 1, borderRadius: 12, padding: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 2, gap: 8 },
  photoButtonText: { fontSize: 14, fontWeight: '600' },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginBottom: 8 },
  avatarOption: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#E0E0E0' },
  avatarOptionActive: { borderColor: '#00B4D8', backgroundColor: '#E3F2FD' },
  avatarEmojiOption: { fontSize: 32 },
  avatarModalCloseButton: { backgroundColor: '#00B4D8', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  avatarModalCloseButtonText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  emailDisplayContainer: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, padding: 16, borderWidth: 2, marginBottom: 12 },
  emailDisplayText: { fontSize: 15, fontWeight: '500', flex: 1 },
  passwordButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderRadius: 12, padding: 16, borderWidth: 2 },
  changePasswordModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  changePasswordModalBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  changePasswordModalContent: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40, maxHeight: '75%' },
  changePasswordScroll: { marginTop: 12 },
  passwordInputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 16 },
  passwordInput: { flex: 1, fontSize: 16, paddingVertical: 4 },
});