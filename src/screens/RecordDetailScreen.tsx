// screens/RecordDetailScreen.tsx
import React, { useState, useLayoutEffect, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ImageBackground, 
  ScrollView,
  StatusBar,
  Dimensions
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { updateStatus, softDeleteRecord } from '../services/database';
import { showErrorAlert, showSuccessAlert, showDeleteConfirmAlert } from '../utils/alertManager';

const { width } = Dimensions.get('window');

// FIX ERROR: Menambahkan tipe return [string, string] agar TypeScript tahu ini pasti berisi 2 warna
const getStatusColor = (status: string): [string, string] => {
  switch (status) {
    case 'Selesai': return ['#10B981', '#059669']; // Hijau
    case 'Sedang Dikerjakan': return ['#F59E0B', '#D97706']; // Orange
    case 'Darurat': return ['#EF4444', '#DC2626']; // Merah
    default: return ['#3B82F6', '#2563EB']; // Biru default
  }
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Kebersihan': return 'broom';
    case 'Renovasi': return 'hammer-screwdriver';
    case 'Listrik & Air': return 'lightning-bolt';
    case 'Keamanan': return 'shield-home';
    default: return 'clipboard-text-outline';
  }
};

export default function RecordDetailScreen({ route, navigation }: any) {
  // Gunakan state agar ketika diedit, tampilan langsung berubah
  const [record, setRecord] = useState(route.params.record);
  const [status, setStatus] = useState(route.params.record.status);

  const statusColors = getStatusColor(status);
  const categoryIcon = getCategoryIcon(record.category);

  // 1. UPDATE HEADER (Tombol Edit Pensil)
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity 
          onPress={() => navigation.navigate('RecordEdit', { record })}
          style={{ marginRight: 10 }}
        >
          <MaterialCommunityIcons name="pencil-circle" size={32} color="#3B82F6" />
        </TouchableOpacity>
      ),
      title: 'Detail Tugas'
    });
  }, [navigation, record]);

  // Handle Refresh saat kembali dari Edit Screen
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
       // Refresh data manual (opsional, jika ingin fetch ulang dari DB)
       // Di sini kita asumsikan data sudah diupdate via navigasi atau state management sederhana
    });
    return unsubscribe;
  }, [navigation]);

  // 2. FUNGSI GANTI STATUS (SLIDER LOGIC)
  const handleStatusChange = async (newStatus: string) => {
    try {
      setStatus(newStatus); // Update UI instant
      const success = await updateStatus(record.id, newStatus); // Update DB background
      if (!success) {
        showErrorAlert('Peringatan', 'Gagal mengupdate status, silakan coba lagi', () => setStatus(status));
      }
    } catch (error) {
      console.error('Status update error:', error);
      showErrorAlert('Error', 'Terjadi kesalahan saat mengupdate status', () => setStatus(status));
    }
  };

  // 3. FUNGSI DELETE
  const handleDelete = () => {
    showDeleteConfirmAlert(async () => {
      try {
        const success = await softDeleteRecord(record.id);
        if (success) {
          showSuccessAlert('Berhasil', 'Tugas berhasil dihapus', () => navigation.navigate('Home', { refresh: true }));
        } else {
          showErrorAlert('Gagal', 'Gagal menghapus tugas, silakan coba lagi');
        }
      } catch (error) {
        console.error('Delete error:', error);
        showErrorAlert('Error', 'Terjadi kesalahan saat menghapus tugas');
      }
    });
  };

  // Komponen Helper untuk Status Toggle
  const StatusButton = ({ label, value, color }: any) => {
    const isActive = status === value;
    return (
      <TouchableOpacity 
        style={[
          styles.statusOption, 
          isActive && { backgroundColor: color, borderColor: color }
        ]}
        onPress={() => handleStatusChange(value)}
      >
        <Text style={[styles.statusText, isActive && { color: '#FFF' }]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <ImageBackground 
      source={require('../../assets/images/detail-bg.jpg')} 
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      {/* Overlay Gelap agar tulisan putih terbaca jelas */}
      <View style={{ flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)' }}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 50 }}>
          
          {/* GLASS CARD CONTAINER */}
          <View style={styles.cardWrapper}>
            <BlurView intensity={80} tint="light" style={styles.blurContainer}>
              
              {/* DEKORASI: Watermark Icon Besar di Belakang */}
              <MaterialCommunityIcons 
                name={categoryIcon} 
                size={180} 
                color="rgba(0,0,0,0.03)" 
                style={styles.watermarkIcon} 
              />

              {/* STRIP WARNA STATUS (Top Border) */}
              <LinearGradient
                colors={statusColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.statusStrip}
              />

              <View style={styles.cardContent}>
                
                {/* Header Card */}
                <View style={styles.cardHeaderRow}>
                  <View style={[styles.iconBox, { backgroundColor: statusColors[0] + '20' }]}>
                    <MaterialCommunityIcons name={categoryIcon} size={28} color={statusColors[1]} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.categoryLabel}>{record.category || 'Umum'}</Text>
                    <Text style={[styles.statusText, { color: statusColors[1] }]}>
                      {status || 'Terjadwal'}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                {/* CUSTOM STATUS TOGGLE / SLIDER UI */}
                <Text style={styles.sectionLabel}>UPDATE STATUS</Text>
                <View style={styles.statusWrapper}>
                  <StatusButton label="Menunggu" value="Menunggu" color="#64748B" />
                  <StatusButton label="Dikerjakan" value="Sedang Dikerjakan" color="#F59E0B" />
                  <StatusButton label="Selesai" value="Selesai" color="#10B981" />
                </View>

                <View style={styles.divider} />

                {/* Judul & Deskripsi */}
                <Text style={styles.label}>TUGAS</Text>
                <Text style={styles.title}>{record.title}</Text>
                
                <Text style={styles.label}>DESKRIPSI</Text>
                <Text style={styles.desc}>
                  {record.description || 'Tidak ada catatan detail.'}
                </Text>

                {/* Info Grid (Tanggal & Sync) */}
                <View style={styles.gridContainer}>
                   <View style={styles.gridItem}>
                      <MaterialCommunityIcons name="calendar-month" size={20} color="#64748B" />
                      <View>
                        <Text style={styles.gridLabel}>Dibuat</Text>
                        <Text style={styles.gridValue}>{new Date(record.date).toLocaleDateString('id-ID')}</Text>
                      </View>
                   </View>
                   
                   <View style={styles.gridItem}>
                      <MaterialCommunityIcons name="calendar-check" size={20} color="#64748B" />
                      <View>
                        <Text style={styles.gridLabel}>Deadline</Text>
                        <Text style={[styles.gridValue, { color: '#334155' }]}>
                          {record.due_date && record.due_date !== 'Tidak ditentukan' ? new Date(record.due_date).toLocaleDateString('id-ID') : 'Belum ditentukan'}
                        </Text>
                      </View>
                   </View>
                </View>

                {/* DELETE BUTTON */}
                <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                  <MaterialCommunityIcons name="trash-can-outline" size={24} color="#EF4444" />
                  <Text style={styles.deleteText}>Hapus Tugas Ini</Text>
                </TouchableOpacity>

              </View>
            </BlurView>
          </View>

        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  // Card Wrapper Styles
  cardWrapper: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  blurContainer: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  statusStrip: {
    height: 6,
    width: '100%',
  },
  watermarkIcon: {
    position: 'absolute',
    bottom: -20,
    right: -20,
    transform: [{ rotate: '-15deg' }]
  },
  cardContent: {
    padding: 24,
  },
  
  cardHeaderRow: { flexDirection: 'row', gap: 16, alignItems: 'center', marginBottom: 20 },
  iconBox: {
    width: 50, height: 50, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center',
  },
  categoryLabel: { fontSize: 13, color: '#64748B', fontWeight: '600', textTransform: 'uppercase' },
  statusText: { fontSize: 16, fontWeight: '800' },

  divider: { height: 1, backgroundColor: 'rgba(0,0,0,0.05)', marginVertical: 20 },

  label: { fontSize: 11, fontWeight: '700', color: '#94A3B8', marginBottom: 6, letterSpacing: 1 },
  title: { fontSize: 22, fontWeight: '800', color: '#1E293B', marginBottom: 20, lineHeight: 30 },
  desc: { fontSize: 16, color: '#334155', lineHeight: 24, marginBottom: 24 },

  gridContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#FFF',
    marginBottom: 24,
  },
  gridItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  gridLabel: { fontSize: 10, color: '#94A3B8' },
  gridValue: { fontSize: 13, fontWeight: '700', color: '#334155' },

  // Status Toggle Styles
  sectionLabel: { fontSize: 12, fontWeight: '700', color: '#1E293B', marginBottom: 12, letterSpacing: 1 },
  statusWrapper: { 
    flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 12, padding: 4, marginBottom: 20
  },
  statusOption: { 
    flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: 'transparent' 
  },

  // Delete Button
  deleteBtn: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
    backgroundColor: '#FEF2F2', padding: 16, borderRadius: 16, 
    borderWidth: 1, borderColor: '#FECACA', gap: 10
  },
  deleteText: { color: '#EF4444', fontWeight: '700', fontSize: 16 }
});