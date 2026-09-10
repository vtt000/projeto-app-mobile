import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [isAdmin, setIsAdmin] = useState(false); // Toggle entre Admin e User

  function handleLogin() {
    if (!email) {
      Alert.alert('Atenção', 'Digite o seu e-mail para continuar.');
      return;
    }

    const role = isAdmin ? 'admin' : 'user';

    // Navega para a HomeScreen passando o perfil selecionado
    navigation.replace('Home', {
      userType: role,
      userEmail: email,
    });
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
        keyboardType="email-address"
      />

      {/* Seleção do Perfil (Admin x User) */}
      <View style={styles.roleContainer}>
        <Text style={styles.roleLabel}>Entrar como:</Text>
        <View style={styles.roleButtons}>
          <TouchableOpacity
            style={[styles.roleButton, !isAdmin && styles.roleActive]}
            onPress={() => setIsAdmin(false)}
          >
            <Text style={[styles.roleText, !isAdmin && styles.roleTextActive]}>Usuário</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleButton, isAdmin && styles.roleActive]}
            onPress={() => setIsAdmin(true)}
          >
            <Text style={[styles.roleText, isAdmin && styles.roleTextActive]}>Admin</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
        <Text style={styles.loginButtonText}>Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, textAlign: 'center', color: '#333' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginBottom: 20, fontSize: 16 },
  roleContainer: { marginBottom: 24 },
  roleLabel: { fontSize: 14, color: '#666', marginBottom: 8 },
  roleButtons: { flexDirection: 'row', gap: 10 },
  roleButton: { flex: 1, padding: 12, borderWidth: 1, borderColor: '#007bff', borderRadius: 8, alignItems: 'center' },
  roleActive: { backgroundColor: '#007bff' },
  roleText: { color: '#007bff', fontWeight: 'bold' },
  roleTextActive: { color: '#fff' },
  loginButton: { backgroundColor: '#28a745', padding: 14, borderRadius: 8, alignItems: 'center' },
  loginButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});