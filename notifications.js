// notifications.js
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { ref, set } from 'firebase/database';
import { rtdb } from './firebaseConfig';

// Configuração de como as notificações aparecem em foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge:  true,
  }),
});

// ── Regista o dispositivo e guarda o token no Firebase ────────────────────────
export async function registarTokenNotificacoes(userId) {
  if (!Device.isDevice) {
    console.log('Notificações só funcionam em dispositivo real');
    return null;
  }

  // Pede permissão
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Permissão de notificações negada');
    return null;
  }

  // Obtém o token Expo Push
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? 
                    Constants.easConfig?.projectId;

  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  console.log('Push token:', token);

  // Guarda no Firebase para o ESP32 poder enviar notificações
  if (userId && token) {
    await set(ref(rtdb, `/usuarios/${userId}/pushToken`), token);
  }

  // Configuração extra para Android
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('seguranca', {
      name: 'Segurança',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor:       '#EF5350',
      sound:            true,
    });
  }

  return token;
}

// ── Envia notificação local (quando a app está aberta) ────────────────────────
export async function enviarNotificacaoLocal(titulo, corpo, dados = {}) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: titulo,
      body:  corpo,
      data:  dados,
      sound: true,
    },
    trigger: null, // imediato
  });
}

// ── Listeners de notificações ─────────────────────────────────────────────────
export function configurarListeners(onNotificacao, onToque) {
  // Quando recebe notificação com app aberta
  const subRecebida = Notifications.addNotificationReceivedListener(notificacao => {
    onNotificacao?.(notificacao);
  });

  // Quando utilizador toca na notificação
  const subToque = Notifications.addNotificationResponseReceivedListener(response => {
    onToque?.(response);
  });

  return () => {
    subRecebida.remove();
    subToque.remove();
  };
}
