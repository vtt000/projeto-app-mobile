import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('ADMIN'); // Alterna entre ADMIN e USER

  async function handleLogin() {
    try {
      const response = await api.post('/login', { email, role });
      const { token } = response.data;

      await AsyncStorage.setItem('@token', token);
      await AsyncStorage.setItem('@user_role', role);

      navigation.navigate('Home');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível realizar o login.');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Acesso ao App</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Digite seu e-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <View style={styles.roleContainer}>
        <TouchableOpacity
          style={[styles.roleButton, role === 'ADMIN' && styles.activeRole]}
          onPress={() => setRole('ADMIN')}
        >
          <Text style={styles.roleText}>ADMIN</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.roleButton, role === 'USER' && styles.activeRole]}
          onPress={() => setRole('USER')}
        >
          <Text style={styles.roleText}>USER</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  roleContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  roleButton: { flex: 0.48, padding: 12, borderRadius: 8, backgroundColor: '#e0e0e0', alignItems: 'center' },
  activeRole: { backgroundColor: '#007bff' },
  roleText: { color: '#fff', fontWeight: 'bold' },
  button: { backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});