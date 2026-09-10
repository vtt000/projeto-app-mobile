import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Alert, TextInput } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export default function HomeScreen() {
  const [image, setImage] = useState(null);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [userRole, setUserRole] = useState('USER');

  useEffect(() => {
    async function loadRole() {
      const role = await AsyncStorage.getItem('@user_role');
      if (role) setUserRole(role);
    }
    loadRole();
  }, []);

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  }

  async function handleUpload() {
    if (!image) return Alert.alert('Atenção', 'Selecione uma imagem primeiro.');

    try {
      const token = await AsyncStorage.getItem('@token');
      const formData = new FormData();

      formData.append('title', title);
      formData.append('price', price);
      formData.append('image', {
        uri: image,
        name: 'upload.jpg',
        type: 'image/jpeg'
      });

      const response = await api.post('/products', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      Alert.alert('Sucesso!', 'Imagem e produto salvos no servidor com sucesso.');
    } catch (error) {
      const msg = error.response?.data?.error || 'Erro ao enviar imagem.';
      Alert.alert('Falha no Envio', msg);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.roleBadge}>Perfil Conectado: {userRole}</Text>

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {image ? (
          <Image source={{ uri: image }} style={styles.preview} />
        ) : (
          <Text style={styles.pickerText}>Clique para Selecionar uma Imagem</Text>
        )}
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        placeholder="Título do Item"
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        style={styles.input}
        placeholder="Preço"
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
      />

      <TouchableOpacity style={styles.uploadButton} onPress={handleUpload}>
        <Text style={styles.buttonText}>Cadastrar Item</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#f9f9f9' },
  roleBadge: { textAlign: 'center', fontWeight: 'bold', marginBottom: 15, fontSize: 16, color: '#333' },
  imagePicker: { height: 180, backgroundColor: '#e9ecef', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 15, borderWidth: 1, borderColor: '#ccc' },
  pickerText: { color: '#6c757d' },
  preview: { width: '100%', height: '100%', borderRadius: 8 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#ddd' },
  uploadButton: { backgroundColor: '#007bff', padding: 15, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});