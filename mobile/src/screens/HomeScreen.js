import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  FlatList, 
  StyleSheet, 
  Alert, 
  ActivityIndicator,
  TextInput,
  Modal
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import api from '../services/api';

export default function HomeScreen({ route, navigation }) {
  const { userType, userEmail } = route.params || { userType: 'user', userEmail: '' };
  const isAdmin = userType === 'admin';

  const [image, setImage] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null); // Modal para o usuário visualizar foto ampliada

  useEffect(() => {
    loadPosts();
  }, []);

  async function loadPosts() {
    try {
      setLoading(true);
      const response = await api.get('/posts');
      setPosts(response.data);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar as imagens.');
    } finally {
      setLoading(false);
    }
  }

  async function pickImage() {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permissão necessária', 'É preciso permitir acesso às fotos!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  }

  async function handleUpload() {
    if (!image) {
      Alert.alert('Atenção', 'Selecione uma imagem primeiro.');
      return;
    }
    if (!title.trim()) {
      Alert.alert('Atenção', 'Informe o título/nome da foto.');
      return;
    }

    const formData = new FormData();
    const filename = image.split('/').pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : `image`;

    formData.append('file', { uri: image, name: filename, type: type });
    formData.append('title', title);
    formData.append('description', description);

    try {
      setLoading(true);
      await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Sucesso', 'Imagem publicada com sucesso!');
      setImage(null);
      setTitle('');
      setDescription('');
      loadPosts();
    } catch (error) {
      Alert.alert('Erro', 'Falha ao enviar a imagem.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    Alert.alert('Confirmar', 'Deseja excluir esta imagem?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/posts/${id}`);
            loadPosts();
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível deletar a imagem.');
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <View>
          <Text style={styles.roleText}>
            Perfil: <Text style={{ fontWeight: 'bold' }}>{isAdmin ? 'Administrador' : 'Usuário'}</Text>
          </Text>
          <Text style={styles.emailText}>{userEmail}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={() => navigation.replace('Login')}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* Formulário de Upload (Apenas para Admin) */}
      {isAdmin ? (
        <View style={styles.uploadArea}>
          <TextInput 
            style={styles.input} 
            placeholder="Título da Imagem / Parte da Foto" 
            value={title} 
            onChangeText={setTitle} 
          />
          <TextInput 
            style={styles.input} 
            placeholder="Descrição ou observações adicionais" 
            value={description} 
            onChangeText={setDescription} 
          />

          {image && <Image source={{ uri: image }} style={styles.previewImage} />}

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.button} onPress={pickImage}>
              <Text style={styles.buttonText}>Selecionar Foto</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.sendButton]} onPress={handleUpload}>
              <Text style={styles.buttonText}>Publicar</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>💡 Clique em qualquer foto da galeria para visualizar em detalhes.</Text>
        </View>
      )}

      {/* Galeria de Fotos */}
      <Text style={styles.sectionTitle}>Galeria de Fotos</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => String(item.id || item._id)}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => setSelectedPost(item)}>
              <Image source={{ uri: item.url }} style={styles.cardImage} />
              <View style={styles.cardFooter}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.title || item.name}</Text>
                  {item.description ? <Text style={styles.cardDesc}>{item.description}</Text> : null}
                </View>
                {isAdmin && (
                  <TouchableOpacity onPress={() => handleDelete(item.id || item._id)}>
                    <Text style={styles.deleteText}>Excluir</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Modal de Detalhes da Foto (Clique do Usuário) */}
      <Modal visible={!!selectedPost} transparent animationType="slide">
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            {selectedPost && (
              <>
                <Image source={{ uri: selectedPost.url }} style={styles.modalImage} resizeMode="contain" />
                <Text style={styles.modalTitle}>{selectedPost.title || selectedPost.name}</Text>
                <Text style={styles.modalDesc}>{selectedPost.description || 'Sem descrição cadastrada.'}</Text>
                <TouchableOpacity style={styles.closeButton} onPress={() => setSelectedPost(null)}>
                  <Text style={styles.closeButtonText}>Fechar</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f6', padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#ccc' },
  roleText: { fontSize: 16, color: '#333' },
  emailText: { fontSize: 12, color: '#666' },
  logoutButton: { backgroundColor: '#dc3545', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 4 },
  logoutText: { color: '#fff', fontWeight: 'bold' },
  uploadArea: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 8, marginBottom: 8 },
  previewImage: { width: 100, height: 100, borderRadius: 6, alignSelf: 'center', marginBottom: 8 },
  buttonRow: { flexDirection: 'row', gap: 10 },
  button: { backgroundColor: '#6c757d', padding: 10, borderRadius: 6, flex: 1, alignItems: 'center' },
  sendButton: { backgroundColor: '#28a745' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  noticeBox: { backgroundColor: '#d1ecf1', padding: 12, borderRadius: 8, marginBottom: 16 },
  noticeText: { color: '#0c5460', textAlign: 'center', fontSize: 13 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8, color: '#333' },
  card: { backgroundColor: '#fff', borderRadius: 8, marginBottom: 12, overflow: 'hidden' },
  cardImage: { width: '100%', height: 180 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', padding: 10, alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  cardDesc: { fontSize: 12, color: '#666', marginTop: 2 },
  deleteText: { color: '#dc3545', fontWeight: 'bold', marginLeft: 10 },
  modalBackground: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#fff', borderRadius: 10, padding: 16, alignItems: 'center' },
  modalImage: { width: '100%', height: 300, borderRadius: 8, marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  modalDesc: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 16 },
  closeButton: { backgroundColor: '#007bff', paddingVertical: 10, paddingHorizontal: 24, borderRadius: 6 },
  closeButtonText: { color: '#fff', fontWeight: 'bold' }
});