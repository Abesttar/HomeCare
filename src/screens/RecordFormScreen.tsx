// screens/RecordFormScreen.tsx
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StatusBar
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { insertRecord } from '../services/database';
import { auth } from '../services/firebase';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { showErrorAlert, showSuccessAlert } from '../utils/alertManager';

const CATEGORIES = [
  'Maintenance Rutin', 'Kebersihan', 'Renovasi', 
  'Listrik & Air', 'Keamanan', 'Darurat'
];
const STATUSES = ['Terjadwal', 'Sedang Dikerjakan', 'Selesai'];

// Helper untuk ikon status
const getStatusIcon = (status: string) => {
  switch (status) {
    case 'Terjadwal': return 'calendar-clock';
    case 'Sedang Dikerjakan': return 'hammer-wrench';
    case 'Selesai': return 'check-circle-outline';
    default: return 'circle-outline';
  }
};

export default function RecordFormScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [status, setStatus] = useState(STATUSES[0]);
  const [dueDate, setDueDate] = useState<Date>(new Date());
  const [showPicker, setShowPicker] = useState(false);

  const navigation = useNavigation<any>();
  const slideAnim = useRef(new Animated.Value(50)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleSave = async () => {
    if (!title.trim()) {
      showErrorAlert('Gagal', 'Judul tidak boleh kosong. Silakan isi nama tugas.');
      return;
    }
    const user = auth.currentUser;
    if (!user) return;

    await insertRecord(
      user.uid,
      title,
      description,
      category,
      dueDate.toISOString(),
      status
    );
    showSuccessAlert('Berhasil', 'Tugas berhasil dibuat.', () => navigation.goBack());
  };

  return (
    <ImageBackground
      source={require('../../assets/images/task-bg.jpg')}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(30, 41, 59, 0.7)' }}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={22} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Buat Catatan</Text>
            <View style={{ width: 40 }} /> 
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <Animated.View style={[{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              
              {/* GLASS CARD FORM */}
              <View style={styles.glassCardWrapper}>
                <BlurView intensity={90} tint="systemThickMaterialLight" style={styles.blurContainer}>
                  
                  {/* DEKORASI: Gradient Corner & Icon */}
                  <LinearGradient
                    colors={['rgba(37, 99, 235, 0.1)', 'transparent']}
                    style={styles.cornerGradient}
                  />
                  <MaterialCommunityIcons 
                    name="playlist-edit" 
                    size={120} 
                    color="rgba(37, 99, 235, 0.05)" 
                    style={styles.watermarkIcon} 
                  />

                  {/* FORM CONTENT */}
                  <View style={styles.formContent}>
                    
                    {/* Input Judul */}
                    <Text style={styles.label}>NAMA TUGAS</Text>
                    <View style={styles.inputContainer}>
                      <TextInput
                        placeholder="Contoh: Perbaiki pagar depan"
                        value={title}
                        onChangeText={setTitle}
                        style={styles.inputTitle}
                        placeholderTextColor="#94A3B8"
                      />
                    </View>

                    {/* Kategori */}
                    <Text style={styles.label}>KATEGORI</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
                      {CATEGORIES.map((cat) => (
                        <TouchableOpacity
                          key={cat}
                          style={[styles.chip, category === cat && styles.chipActive]}
                          onPress={() => setCategory(cat)}
                        >
                          <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>

                    {/* Target & Deskripsi */}
                    <View style={styles.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.label}>TARGET SELESAI</Text>
                        <View style={styles.smallInputContainer}>
                          <MaterialCommunityIcons name="calendar-clock" size={18} color="#64748B" />
                          <TouchableOpacity style={styles.smallInput} onPress={() => setShowPicker(true)}>
                            <Text style={{ color: '#0F172A' }}>
                              {dueDate.toLocaleDateString('id-ID')}
                            </Text>
                          </TouchableOpacity>
                        </View>
                        {showPicker && (
                      <DateTimePickerModal
                        isVisible={true}
                        mode="date"
                        date={dueDate}
                        onConfirm={(date: Date) => {
                          setDueDate(date);
                          setShowPicker(false);
                        }}
                        onCancel={() => setShowPicker(false)}
                        locale="id_ID"
                        buttonTextColorIOS="#3B82F6"
                      />
                    )}
                      </View>
                    </View>

                    <Text style={[styles.label, { marginTop: 16 }]}>CATATAN TAMBAHAN</Text>
                    <View style={styles.textAreaContainer}>
                      <TextInput
                        placeholder="Tulis detail pekerjaan di sini..."
                        value={description}
                        onChangeText={setDescription}
                        style={styles.textArea}
                        multiline
                        textAlignVertical="top"
                        placeholderTextColor="#CBD5E1"
                      />
                    </View>

                    {/* Status - FIXED SEGMENT CONTROL (Tidak Geser) */}
                    <Text style={[styles.label, { marginTop: 16 }]}>STATUS AWAL</Text>
                    <View style={styles.segmentContainer}>
                      {STATUSES.map((st) => {
                        const isActive = status === st;
                        return (
                          <TouchableOpacity
                            key={st}
                            activeOpacity={0.8}
                            style={[styles.segmentButton, isActive && styles.segmentActive]}
                            onPress={() => setStatus(st)}
                          >
                            <MaterialCommunityIcons 
                              name={getStatusIcon(st)} 
                              size={18} 
                              color={isActive ? '#2563EB' : '#94A3B8'} 
                              style={{ marginBottom: 4 }}
                            />
                            <Text 
                              style={[styles.segmentText, isActive && styles.segmentTextActive]}
                              numberOfLines={1}
                              adjustsFontSizeToFit
                            >
                              {st}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    {/* Tombol Simpan */}
                    <TouchableOpacity onPress={handleSave} activeOpacity={0.9} style={styles.btnShadow}>
                      <LinearGradient
                        colors={['#1E293B', '#334155']} // Dark premium button
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.saveButton}
                      >
                        <Text style={styles.saveText}>Simpan Tugas</Text>
                        <MaterialCommunityIcons name="check-circle" size={20} color="#FFF" />
                      </LinearGradient>
                    </TouchableOpacity>

                  </View>
                </BlurView>
              </View>

            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '600', letterSpacing: 0.5 },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)'
  },
  scrollContent: { padding: 20, paddingBottom: 50 },

  // GLASS CARD STYLES
  glassCardWrapper: {
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
  },
  blurContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
  },
  cornerGradient: {
    position: 'absolute', top: 0, right: 0, width: 150, height: 150,
    borderBottomLeftRadius: 150,
  },
  watermarkIcon: {
    position: 'absolute', top: -20, right: -20,
    transform: [{ rotate: '15deg' }]
  },
  formContent: { padding: 24 },

  label: { fontSize: 11, fontWeight: '700', color: '#64748B', marginBottom: 8, letterSpacing: 0.5 },
  
  // Custom Inputs
  inputContainer: {
    backgroundColor: '#FFF', borderRadius: 16, marginBottom: 16,
    borderWidth: 1, borderColor: '#E2E8F0',
    shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1
  },
  inputTitle: { fontSize: 16, fontWeight: '600', color: '#1E293B', padding: 16 },

  // Category (Masih Scroll karena banyak)
  chipScroll: { flexDirection: 'row', marginBottom: 20 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.5)', borderWidth: 1, borderColor: '#CBD5E1',
    marginRight: 8,
  },
  chipActive: { backgroundColor: '#EFF6FF', borderColor: '#3B82F6' },
  chipText: { fontSize: 13, color: '#64748B' },
  chipTextActive: { color: '#2563EB', fontWeight: '700' },

  row: { flexDirection: 'row', gap: 16 },
  smallInputContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 12,
    borderWidth: 1, borderColor: '#E2E8F0', height: 48
  },
  smallInput: { flex: 1, fontSize: 14, color: '#1E293B' },

  textAreaContainer: {
    backgroundColor: '#FFF', borderRadius: 16,
    borderWidth: 1, borderColor: '#E2E8F0', height: 100, padding: 12
  },
  textArea: { flex: 1, fontSize: 14, color: '#1E293B' },

  // STATUS: Segmented Control Style (Fixed)
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    padding: 4,
    height: 60, // Tinggi fix
  },
  segmentButton: {
    flex: 1, // Bagi rata 3 kolom
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  segmentActive: {
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: { fontSize: 11, color: '#94A3B8', fontWeight: '600', marginTop: 2 },
  segmentTextActive: { color: '#2563EB', fontWeight: '700' },

  btnShadow: { 
    marginTop: 32, 
    shadowColor: '#1E293B', shadowOffset: {width: 0, height: 8}, 
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 
  },
  saveButton: {
    borderRadius: 18, paddingVertical: 16,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10
  },
  saveText: { color: '#FFF', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
});