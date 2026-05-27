import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

// Importações do Firebase (incluindo o signOut agora)
import { getAuth, updatePassword, signOut } from 'firebase/auth';

export default function ProfileScreen({ navigation }) {
  // Estados para o Perfil (Nome e Foto)
  const [name, setName] = useState('Usuário Viajante');
  const [image, setImage] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Estados para a Nova Senha
  const [novaSenha, setNovaSenha] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Carrega os dados locais do perfil ao abrir a tela
  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      const savedName = await AsyncStorage.getItem('@profile_name');
      const savedImage = await AsyncStorage.getItem('@profile_image');

      if (savedName) setName(savedName);
      if (savedImage) setImage(savedImage);
    } catch (error) {
      console.log('Erro ao carregar dados do perfil:', error);
    }
  };

  // Função para selecionar foto da galeria
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      alert('É necessário permissão para acessar suas fotos! 📸');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // Salva o Nome e Foto no AsyncStorage
  const saveProfile = async () => {
    if (!name.trim()) {
      alert('O nome não pode ficar em branco! ✍️');
      return;
    }

    setIsSavingProfile(true);
    try {
      await AsyncStorage.setItem('@profile_name', name);
      if (image) {
        await AsyncStorage.setItem('@profile_image', image);
      }
      alert('Dados básicos atualizados com sucesso! 🎉');
    } catch (error) {
      console.log('Erro ao salvar perfil:', error);
      alert('Houve um erro ao salvar o perfil.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Funcionalidade de alteração de senha utilizando o Firebase
  const handleAlterarSenha = async () => {
    if (!novaSenha.trim()) {
      alert('Digite uma nova senha antes de salvar! 🔑');
      return;
    }
    if (novaSenha.length < 6) {
      alert('A senha deve conter pelo menos 6 caracteres.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const auth = getAuth();
      const user = auth.currentUser;

      if (!user) {
        throw new Error('Usuário não autenticado no sistema.');
      }

      await updatePassword(user, novaSenha);
      
      alert('Senha alterada com sucesso! 🔒');
      setNovaSenha(''); 
    } catch (error) {
      console.log(error);
      alert(`Erro ao alterar senha: ${error.message}`);
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // Funcionalidade para deslogar do Firebase Auth
  const handleSignOut = async () => {
    try {
      const auth = getAuth();
      await signOut(auth);
      // O seu Listener de Autenticação na App.js deve redirecionar para a tela de Login automaticamente aqui
    } catch (error) {
      console.log('Erro ao sair:', error);
      alert('Não foi possível sair da conta.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#2c3e50" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Meu Perfil</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Foto de Perfil */}
      <View style={styles.avatarContainer}>
        <TouchableOpacity style={styles.avatarButton} onPress={pickImage} activeOpacity={0.8}>
          {image ? (
            <Image source={{ uri: image }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={60} color="#b2bec3" />
            </View>
          )}
          <View style={styles.cameraIconBadge}>
            <Ionicons name="camera" size={16} color="#fff" />
          </View>
        </TouchableOpacity>
        <Text style={styles.hintText}>Toque para alterar a foto</Text>
      </View>

      {/* Card 1: Dados do Perfil */}
      <View style={styles.formCard}>
        <Text style={styles.cardTitle}>Dados Pessoais</Text>
        <Text style={styles.inputLabel}>Nome do Usuário</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="pencil" size={18} color="#7f8c8d" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Digite seu nome..."
            maxLength={30}
          />
        </View>
        
        <TouchableOpacity 
          style={[styles.saveButton, isSavingProfile && { opacity: 0.7 }]} 
          onPress={saveProfile}
          disabled={isSavingProfile}
        >
          <Text style={styles.saveButtonText}>
            {isSavingProfile ? 'Salvando...' : 'Salvar Dados Pessoais'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Card 2: Segurança (Alterar Senha) */}
      <View style={styles.formCard}>
        <Text style={styles.cardTitle}>Segurança</Text>
        <Text style={styles.inputLabel}>Nova Senha</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed" size={18} color="#7f8c8d" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            value={novaSenha}
            onChangeText={setNovaSenha}
            placeholder="Digite a nova senha..."
            secureTextEntry={true}
          />
        </View>

        <TouchableOpacity 
          style={[styles.passwordButton, isUpdatingPassword && { opacity: 0.7 }]} 
          onPress={handleAlterarSenha}
          disabled={isUpdatingPassword}
        >
          <Ionicons name="shield-checkmark" size={18} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.saveButtonText}>
            {isUpdatingPassword ? 'Atualizando...' : 'Atualizar Senha'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Botão de Sair da Conta (Logout) */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
        <Ionicons name="log-out-outline" size={20} color="#e74c3c" style={{ marginRight: 8 }} />
        <Text style={styles.logoutButtonText}>Sair da Conta</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  backButton: { backgroundColor: '#fff', padding: 8, borderRadius: 50, elevation: 1 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  avatarContainer: { alignItems: 'center', marginBottom: 25 },
  avatarButton: { position: 'relative', elevation: 4 },
  avatarImage: { width: 110, height: 110, borderRadius: 55, borderWidth: 3, borderColor: '#fff' },
  avatarPlaceholder: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#e1e2e6', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#fff' },
  cameraIconBadge: { position: 'absolute', bottom: 0, right: 3, backgroundColor: '#0052cc', width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  hintText: { fontSize: 12, color: '#7f8c8d', marginTop: 8 },
  formCard: { backgroundColor: '#fff', padding: 18, borderRadius: 12, elevation: 1, marginBottom: 20 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#f1f2f6', paddingBottom: 5 },
  inputLabel: { fontSize: 13, fontWeight: 'bold', color: '#7f8c8d', marginBottom: 6 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#dcdde1', borderRadius: 8, paddingHorizontal: 12, backgroundColor: '#f9f9f9', marginBottom: 15 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 10, fontSize: 15, color: '#2c3e50' },
  saveButton: { backgroundColor: '#0052cc', padding: 12, borderRadius: 8, alignItems: 'center', elevation: 1 },
  passwordButton: { backgroundColor: '#2c3e50', flexDirection: 'row', padding: 12, borderRadius: 8, justifyContent: 'center', alignItems: 'center', elevation: 1 },
  saveButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  
  // Estilo do botão de Logout incorporado
  logoutButton: { flexDirection: 'row', borderWidth: 1.5, borderColor: '#e74c3c', padding: 14, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginTop: 10, backgroundColor: 'transparent' },
  logoutButtonText: { color: '#e74c3c', fontWeight: 'bold', fontSize: 15 }
});