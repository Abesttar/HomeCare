import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { showErrorAlert, showSuccessAlert } from '../utils/alertManager';

export default function RegisterScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  if (!fontsLoaded) return null;

  const register = async () => {
    if (!email || !password) {
      showErrorAlert('Registrasi Gagal', 'Silakan isi email dan password terlebih dahulu.');
      return;
    }
    setLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      showSuccessAlert('Selamat!', 'Akun berhasil dibuat. Silakan login dengan email dan password Anda.', () => {
        navigation.navigate('Login');
      });
    } catch (error: any) {
      showErrorAlert('Registrasi Tidak Berhasil', error.message || 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/logreg-bg.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <LinearGradient
        // Gradasi sedikit berbeda: Lebih kehijauan untuk kesan "Fresh Start"
        colors={['rgba(6, 78, 59, 0.8)', 'rgba(15, 118, 110, 0.6)']}
        style={styles.overlay}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            
            <Animated.View style={{ opacity: fadeAnim, width: '100%' }}>
              
              <View style={styles.headerContainer}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                   <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Buat Akun Baru</Text>
                <Text style={styles.subtitle}>Mulai perjalanan perawatan rumahmu.</Text>
              </View>

              <View style={styles.card}>
                
                {/* Email */}
                <Text style={styles.label}>Email Address</Text>
                <View style={styles.inputContainer}>
                  <MaterialCommunityIcons name="email-outline" size={20} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    placeholder="contoh@email.com"
                    placeholderTextColor="#94A3B8"
                    style={styles.input}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>

                {/* Password */}
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputContainer}>
                  <MaterialCommunityIcons name="lock-outline" size={20} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    placeholder="Minimal 6 karakter"
                    placeholderTextColor="#94A3B8"
                    style={styles.input}
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                  />
                </View>

                {/* Register Button */}
                <TouchableOpacity 
                  style={styles.buttonWrapper} 
                  onPress={register}
                  disabled={loading}
                >
                  <LinearGradient
                    // Gradasi Hijau - Teal
                    colors={['#059669', '#14B8A6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradientButton}
                  >
                     <Text style={styles.buttonText}>{loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}</Text>
                     <MaterialCommunityIcons name="account-plus-outline" size={20} color="#FFF" />
                  </LinearGradient>
                </TouchableOpacity>

                <View style={styles.footerRow}>
                   <Text style={styles.footerText}>Sudah punya akun?</Text>
                   <TouchableOpacity onPress={() => navigation.goBack()}>
                     <Text style={styles.linkText}>Login disini</Text>
                   </TouchableOpacity>
                </View>

              </View>

            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    paddingHorizontal: 24,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  headerContainer: {
    marginBottom: 30,
    marginTop: 20,
  },
  backButton: {
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', 
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 32,
    color: '#FFF',
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    color: '#E0F2FE',
  },

  // Card
  card: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: '#334155',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    height: 56,
  },
  inputIcon: {
    marginLeft: 16,
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    color: '#0F172A',
    paddingRight: 16,
  },

  // Button
  buttonWrapper: {
    marginTop: 10,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
  },
  gradientButton: {
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
  },

  // Footer
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
    gap: 6,
  },
  footerText: {
    fontFamily: 'Inter_400Regular',
    color: '#64748B',
  },
  linkText: {
    fontFamily: 'Inter_600SemiBold',
    color: '#059669', // Green/Teal text
  },
});