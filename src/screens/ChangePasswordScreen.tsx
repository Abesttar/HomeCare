// screens/ChangePasswordScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ImageBackground, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { updatePassword, signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { showErrorAlert, showSuccessAlert, showWarningAlert } from '../utils/alertManager';

export default function ChangePasswordScreen({ navigation }: any) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      showErrorAlert('Gagal', 'Password minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showErrorAlert('Gagal', 'Konfirmasi password tidak cocok.');
      return;
    }

    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);
    try {
      await updatePassword(user, newPassword);
      showSuccessAlert('Sukses', 'Password berhasil diganti. Silakan login ulang.', () => signOut(auth));
    } catch (error: any) {
      if (error.code === 'auth/requires-recent-login') {
        showWarningAlert('Keamanan', 'Demi keamanan, silakan logout dan login kembali sebelum mengganti password.');
      } else {
        showErrorAlert('Error', error.message || 'Terjadi kesalahan');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={require('../../assets/images/profile-bg.jpg')} style={{ flex: 1 }}>
      <View style={{ flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.8)' }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Ganti Password</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.content}>
            <View style={styles.card}>
              <MaterialCommunityIcons name="shield-key" size={60} color="#3B82F6" style={{ alignSelf: 'center', marginBottom: 20 }} />
              
              <Text style={styles.label}>PASSWORD BARU</Text>
              <TextInput 
                style={styles.input} 
                secureTextEntry 
                value={newPassword} 
                onChangeText={setNewPassword}
                placeholder="Minimal 6 karakter"
              />

              <Text style={styles.label}>KONFIRMASI PASSWORD</Text>
              <TextInput 
                style={styles.input} 
                secureTextEntry 
                value={confirmPassword} 
                onChangeText={setConfirmPassword}
                placeholder="Ulangi password baru"
              />

              <TouchableOpacity 
                style={styles.saveBtn} 
                onPress={handleChangePassword}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.saveText}>Update Password</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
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
  content: { padding: 20, flex: 1, justifyContent: 'center' },
  card: { backgroundColor: '#FFF', borderRadius: 24, padding: 24 },
  label: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 8, marginTop: 12 },
  input: {
    backgroundColor: '#F1F5F9', borderRadius: 12, padding: 14, fontSize: 16, color: '#1E293B', borderWidth: 1, borderColor: '#E2E8F0'
  },
  saveBtn: {
    backgroundColor: '#1E293B', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 30
  },
  saveText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});