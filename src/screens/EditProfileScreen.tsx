// screens/EditProfileScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ImageBackground, Image, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { updateProfile, updateEmail } from 'firebase/auth';
import { auth } from '../services/firebase';
import { showSuccessAlert, showErrorAlert } from '../utils/alertManager';

export default function EditProfileScreen({ navigation }: any) {
  const user = auth.currentUser;
  
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || null);
  const [loading, setLoading] = useState(false);

  // Fungsi Pilih Gambar
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setPhotoURL(result.assets[0].uri);
    }
  };

  // Fungsi Simpan Perubahan
  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Update Nama & Foto
      await updateProfile(user, {
        displayName: displayName,
        photoURL: photoURL // Note: Ini hanya URI lokal jika belum pakai Storage Cloud
      });

      // 2. Update Email (Jika berubah)
      if (email !== user.email) {
        await updateEmail(user, email);
      }

      showSuccessAlert('Sukses', 'Profil berhasil diperbarui!', () => navigation.goBack());
    } catch (error: any) {
      if (error.code === 'auth/requires-recent-login') {
        showErrorAlert('Gagal', 'Untuk mengganti Email, Anda harus login ulang terlebih dahulu.');
      } else {
        showErrorAlert('Gagal', error.message || 'Terjadi kesalahan');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={require('../../assets/images/profile-bg.jpg')} style={{ flex: 1 }}>
      <View style={{ flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.8)' }}>
        
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profil</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          <View style={styles.card}>
            
            {/* Avatar Section */}
            <View style={styles.avatarContainer}>
              <TouchableOpacity onPress={pickImage}>
                {photoURL ? (
                  <Image source={{ uri: photoURL }} style={styles.avatar} />
                ) : (
                  <View style={[styles.avatar, styles.avatarPlaceholder]}>
                    <Text style={styles.avatarText}>{displayName?.charAt(0) || 'U'}</Text>
                  </View>
                )}
                <View style={styles.cameraIcon}>
                  <MaterialCommunityIcons name="camera" size={16} color="#FFF" />
                </View>
              </TouchableOpacity>
            </View>

            {/* Input Form */}
            <Text style={styles.label}>NAMA LENGKAP</Text>
            <TextInput 
              style={styles.input} 
              value={displayName} 
              onChangeText={setDisplayName} 
            />

            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <TextInput 
              style={styles.input} 
              value={email} 
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveText}>Simpan Perubahan</Text>}
            </TouchableOpacity>

          </View>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  content: { padding: 20 },
  card: { backgroundColor: '#FFF', borderRadius: 24, padding: 24 },
  
  avatarContainer: { alignItems: 'center', marginBottom: 24 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  avatarPlaceholder: { backgroundColor: '#3B82F6', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 36, color: '#FFF', fontWeight: 'bold' },
  cameraIcon: {
    position: 'absolute', bottom: 0, right: 0, backgroundColor: '#1E293B',
    padding: 8, borderRadius: 20, borderWidth: 2, borderColor: '#FFF'
  },

  label: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 8, marginTop: 12 },
  input: {
    backgroundColor: '#F1F5F9', borderRadius: 12, padding: 14, fontSize: 16, color: '#1E293B', borderWidth: 1, borderColor: '#E2E8F0'
  },
  saveBtn: {
    backgroundColor: '#1E293B', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 30
  },
  saveText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});