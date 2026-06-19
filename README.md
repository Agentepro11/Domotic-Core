# 🏠 Domotic Core — Casa Controlada Remotamente

Sistema de automação residencial (domótica) que combina uma aplicação móvel em **React Native**, hardware **ESP32**, e backend **Firebase**, permitindo controlar dispositivos domésticos e monitorizar um sistema de segurança em tempo real, a partir de um smartphone.

Projeto desenvolvido no âmbito da **Prova de Aptidão Profissional (PAP)** do Curso Técnico de Gestão de Equipamentos Informáticos — Escola Técnica e Profissional do Ribatejo, ano letivo 2025/2026.

---

## 📱 Funcionalidades

- **Autenticação multi-método**: email/password, conta Google, número de telemóvel (SMS)
- **Controlo de dispositivos em tempo real**: interruptores, estores elétricos, matriz de LEDs
- **Sistema de segurança integrado**:
  - Câmera de vigilância em tempo real (ESP32-CAM, stream MJPEG)
  - Sensor de movimento PIR (HC-SR501)
  - Controlo de acesso por RFID (MFRC522)
  - Sensor de toque capacitivo (TTP223)
  - Buzzer de sinalização sonora
  - Histórico de eventos e notificações push
- **Multi-casa**: gestão de múltiplas casas/dispositivos por utilizador
- **Tema claro/escuro** com interface animada

---

## 🛠️ Tecnologias

| Camada | Tecnologia |
|---|---|
| Mobile | React Native + Expo (SDK 51) |
| Navegação | React Navigation v6 |
| Backend | Firebase (Authentication, Firestore, Realtime Database) |
| Hardware | ESP32 DevKit v1 + ESP32-CAM (AI-Thinker) |
| Firmware | Arduino IDE / C++ |
| Build | EAS Build (Expo Application Services) |

---

## 🏗️ Arquitetura

```
Smartphone (App) ──HTTPS──> Firebase (Auth · Firestore · Realtime DB)
       │                              │
       │ HTTP (rede local)            │ HTTPS (polling 10s)
       ▼                              ▼
   Router Wi-Fi  ─────────────>  ESP32 Principal ──> Sensores
       │                              │                (PIR · RFID · Toque)
       └──────────────────────>  ESP32-CAM (stream MJPEG, sem Firebase)
```

---

## 📂 Estrutura do Repositório

```
Domotic-Core/
├── app/                      # Aplicação mobile (React Native + Expo)
│   ├── screens/
│   │   ├── LoginScreen.js
│   │   ├── PhoneLoginScreen.js
│   │   ├── HouseSelectorScreen.js
│   │   ├── HomeScreen.js
│   │   └── SecurityScreen.js
│   ├── components/
│   ├── firebaseConfig.js
│   ├── App.js
│   └── package.json
├── firmware/                 # Código ESP32
│   ├── security_main/
│   │   └── security_main.ino     # ESP32 principal (controlo + segurança)
│   └── esp32cam_stream/
│       └── esp32cam_stream.ino   # ESP32-CAM (streaming de vídeo)
├── docs/                     # Relatório PAP, esquemas, diagramas
└── README.md
```

---

## 🚀 Instalação e Configuração

### Pré-requisitos
- Node.js 18+
- Conta Expo (https://expo.dev)
- Conta Firebase (https://firebase.google.com)
- Arduino IDE com suporte para ESP32 instalado

### 1. Clonar o repositório
```bash
git clone https://github.com/Agentepro11/Domotic-Core.git
cd Domotic-Core/app
```

### 2. Instalar dependências da app
```bash
npm install
```

### 3. Configurar o Firebase

Cria um ficheiro `firebaseConfig.js` (não incluído no repositório por segurança) com a seguinte estrutura:

```javascript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "A_TUA_API_KEY",
  authDomain: "o-teu-projeto.firebaseapp.com",
  databaseURL: "https://o-teu-projeto-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "o-teu-projeto",
  storageBucket: "o-teu-projeto.appspot.com",
  messagingSenderId: "O_TEU_ID",
  appId: "O_TEU_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
```

> ⚠️ **Importante**: a Realtime Database deve ser criada na região `europe-west1` para reduzir latência.

### 4. Correr a aplicação em desenvolvimento
```bash
npx expo start
```
Abre no Expo Go (scan do QR code) ou num emulador.

### 5. Gerar o APK de produção (necessário para Google Sign-In)
```bash
npx eas build --profile preview --platform android
```

### 6. Configurar e carregar o firmware ESP32

1. Abre `firmware/security_main/security_main.ino` no Arduino IDE
2. Instala as bibliotecas necessárias: `Firebase ESP32 Client`, `MFRC522`, `IRremoteESP8266`
3. Atualiza as credenciais Wi-Fi e Firebase no início do ficheiro
4. Seleciona a placa **ESP32 Dev Module** e a porta COM correta
5. Carrega o código

Repete o processo para `firmware/esp32cam_stream/esp32cam_stream.ino`, selecionando a placa **AI Thinker ESP32-CAM**.

---

## 🔌 Ligações de Hardware (resumo)

| Componente | GPIO ESP32 |
|---|---|
| PIR HC-SR501 (OUT) | 13 |
| RFID MFRC522 (SDA/SCK/MOSI/MISO/RST) | 5 / 18 / 23 / 19 / 22 |
| Buzzer passivo (+) | 27 |
| Emissor IR (+ resistência 220Ω) | 26 |
| Recetor IR TSOP1738 (OUT) | 35 |
| Sensor de toque TTP223 (OUT) | 4 |

Esquema elétrico completo disponível em `docs/`.

---

## 📄 Documentação

O relatório completo da PAP, com arquitetura detalhada, esquemas, fluxogramas e manual de utilizador, está disponível na pasta [`/docs`](./docs).

---

## 👤 Autor

**José Oliveira** — nº 12
Curso Técnico de Gestão de Equipamentos Informáticos
Escola Técnica e Profissional do Ribatejo — 2025/2026

Orientação: Prof. Carlos Silva
Colaboração: Prof. João Baeta, Glauber Marques

---

## 📜 Licença

Projeto académico desenvolvido para fins educativos no âmbito da Prova de Aptidão Profissional.
