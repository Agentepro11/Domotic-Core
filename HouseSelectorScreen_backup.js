// HouseSelectorScreen.js - Seleção de Casas
import React, { useState, useEffect } from 'react';
import {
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
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { auth, db } from './firebaseConfig';
import { collection, addDoc, getDocs, deleteDoc, doc, query, where, updateDoc } from 'firebase/firestore';

export default function HouseSelectorScreen({ user, navigation }) {
  const [houses, setHouses] = useState([]);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [houseName, setHouseName] = useState('');
  const [loading, setLoading] = useState(true);

  // Carregar casas do Firestore
  useEffect(() => {
    loadHouses();
  }, []);

  const loadHouses = async () => {
    try {
      const housesRef = collection(db, 'houses');
      const q = query(housesRef, where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      
      const loadedHouses = [];
      querySnapshot.forEach((doc) => {
        loadedHouses.push({ id: doc.id, ...doc.data() });
      });
      
      setHouses(loadedHouses);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar casas:', error);
      setLoading(false);
    }
  };

  const addHouse = async () => {
    if (!houseName.trim()) {
      Alert.alert('Erro', 'Por favor, insira um nome para a casa');
      return;
    }

    try {
      const newHouse = {
        name: houseName,
        userId: user.uid,
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'houses'), newHouse);
      
      setHouses([...houses, { id: docRef.id, ...newHouse }]);
      setHouseName('');
      setAddModalVisible(false);
      Alert.alert('Sucesso', 'Casa adicionada!');
    } catch (error) {
      console.error('Erro ao adicionar casa:', error);
      Alert.alert('Erro', 'Não foi possível adicionar a casa');
    }
  };

  const openEditModal = (house) => {
    setSelectedHouse(house);
    setHouseName(house.name);
    setEditModalVisible(true);
  };

  const updateHouse = async () => {
    if (!houseName.trim()) {
      Alert.alert('Erro', 'Por favor, insira um nome para a casa');
      return;
    }

    try {
      const houseRef = doc(db, 'houses', selectedHouse.id);
      await updateDoc(houseRef, { name: houseName });

      setHouses(houses.map(h => 
        h.id === selectedHouse.id ? { ...h, name: houseName } : h
      ));

      setHouseName('');
      setSelectedHouse(null);
      setEditModalVisible(false);
      Alert.alert('Sucesso', 'Casa atualizada!');
    } catch (error) {
      console.error('Erro ao atualizar casa:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a casa');
    }
  };

  const deleteHouse = async () => {
    Alert.alert(
      'Apagar Casa',
      `Tens certeza que deseja apagar "${selectedHouse.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'houses', selectedHouse.id));
              setHouses(houses.filter(h => h.id !== selectedHouse.id));
              setEditModalVisible(false);
              setSelectedHouse(null);
              Alert.alert('Sucesso', 'Casa apagada!');
            } catch (error) {
              console.error('Erro ao apagar casa:', error);
              Alert.alert('Erro', 'Não foi possível apagar a casa');
            }
          },
        },
      ]
    );
  };

  const selectHouse = (house) => {
    navigation.navigate('Home', { 
      houseName: house.name,
      houseId: house.id 
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#e6e6e6" translucent={true} />
      <SafeAreaView style={styles.safeArea}>
        
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="home" size={28} color="#00B4D8" />
          </View>
          <Text style={styles.headerTitle}>Casas</Text>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={async () => {
              try {
                await signOut(auth);
              } catch (error) {
                Alert.alert('Erro', 'Não foi possível sair');
              }
            }}
          >
            <Ionicons name="log-out-outline" size={28} color="#666" />
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>A carregar casas...</Text>
            </View>
          ) : houses.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="home-outline" size={80} color="#CCC" />
              <Text style={styles.emptyTitle}>Nenhuma casa</Text>
              <Text style={styles.emptySubtitle}>Adiciona a tua primeira casa!</Text>
            </View>
          ) : (
            houses.map((house) => (
              <View key={house.id} style={styles.houseCardWrapper}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => openEditModal(house)}
                >
                  <Ionicons name="ellipsis-horizontal" size={24} color="#666" />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.houseCard}
                  onPress={() => selectHouse(house)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.houseName}>{house.name}</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>

        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setAddModalVisible(true)}
        >
          <Ionicons name="add" size={28} color="#00B4D8" />
          <Text style={styles.addButtonText}>Adicionar</Text>
        </TouchableOpacity>

        {/* MODAL ADICIONAR CASA */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={addModalVisible}
          onRequestClose={() => setAddModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity 
              style={styles.modalBackdrop}
              activeOpacity={1}
              onPress={() => setAddModalVisible(false)}
            />
            <View style={styles.modalContent}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Adicionar Casa</Text>
              
              <Text style={styles.label}>Nome da Casa</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Casa do Zé"
                value={houseName}
                onChangeText={setHouseName}
                placeholderTextColor="#999"
                autoFocus
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setHouseName('');
                    setAddModalVisible(false);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={addHouse}
                >
                  <Text style={styles.confirmButtonText}>Adicionar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* MODAL EDITAR CASA */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={editModalVisible}
          onRequestClose={() => setEditModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity 
              style={styles.modalBackdrop}
              activeOpacity={1}
              onPress={() => setEditModalVisible(false)}
            />
            <View style={styles.modalContent}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>Editar Casa</Text>
              
              <Text style={styles.label}>Nome da Casa</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Casa do Zé"
                value={houseName}
                onChangeText={setHouseName}
                placeholderTextColor="#999"
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setHouseName('');
                    setSelectedHouse(null);
                    setEditModalVisible(false);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={updateHouse}
                >
                  <Text style={styles.confirmButtonText}>Atualizar</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={deleteHouse}
              >
                <Ionicons name="trash-outline" size={20} color="#F44336" />
                <Text style={styles.deleteButtonText}>Apagar Casa</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e6e6e6',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 60,
    backgroundColor: '#e6e6e6',
  },
  logoContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  profileButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    marginTop: 20,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  houseCardWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  editButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  houseCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    justifyContent: 'center',
    minHeight: 70,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  houseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
  },
  addButton: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00B4D8',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#DDD',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
    marginBottom: 24,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  confirmButton: {
    backgroundColor: '#00B4D8',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFEBEE',
    borderWidth: 1,
    borderColor: '#F44336',
    marginTop: 12,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F44336',
  },
});
