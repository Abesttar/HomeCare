import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Animated,
  StatusBar,
  ImageBackground,
} from 'react-native';
import { User } from 'firebase/auth';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { getRecords, softDeleteRecord } from '../services/database';
import { pullFromSupabase } from '../services/pull_sync';
import { syncToSupabase } from '../services/sync';
import { showAlert, showDeleteConfirmAlert, showSuccessAlert, showErrorAlert } from '../utils/alertManager';

// Warna Status
const getStatusColor = (status: string) => {
  switch (status) {
    case 'Selesai': return '#10B981'; // Hijau Emerald
    case 'Sedang Dikerjakan': return '#F59E0B'; // Kuning Amber
    case 'Darurat': return '#EF4444'; // Merah
    default: return '#64748B'; // Abu-abu Slate
  }
};

export default function HomeScreen({ user }: { user: User }) {
  const [data, setData] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  
  // Animasi Header
  const headerOpacity = useRef(new Animated.Value(0)).current;

  const loadData = () => {
    getRecords(user.uid, (records) => {
      setData(records);
    });
  };

  useEffect(() => {
    if (isFocused) {
      loadData();
      syncToSupabase(user.uid);
      
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }
  }, [isFocused]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    syncToSupabase(user.uid);
    await pullFromSupabase(user.uid);
    loadData();
    setRefreshing(false);
  }, []);

  // Fungsi untuk menangani Delete dari Home
  const handleDelete = (id: number) => {
    showDeleteConfirmAlert(async () => {
      try {
        const success = await softDeleteRecord(id);
        if (success) {
          showSuccessAlert('Berhasil', 'Tugas berhasil dihapus');
          // Refresh list after a delay to ensure alert is dismissed
          setTimeout(() => {
            loadData();
          }, 300);
        } else {
          showErrorAlert('Gagal', 'Gagal menghapus tugas, silakan coba lagi');
        }
      } catch (error) {
        console.error('Delete error:', error);
        showErrorAlert('Error', 'Terjadi kesalahan saat menghapus tugas');
      }
    });
  };

  // Fungsi menu opsi (Edit/Delete)
  const showOptions = (item: any) => {
    showAlert({
      title: 'Opsi Tugas',
      message: `Pilih tindakan untuk "${item.title}"`,
      buttons: [
        { text: 'Batal', style: 'cancel' },
        { text: 'Edit Data', onPress: () => navigation.navigate('RecordEdit', { record: item }) },
        { text: 'Hapus', style: 'destructive', onPress: () => handleDelete(item.id) },
      ],
      type: 'info'
    });
  };

  return (
    // 1. Menggunakan ImageBackground sesuai request
    <ImageBackground
      source={require('../../assets/images/home-bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      {/* Overlay tipis agar tulisan Header (Putih) terbaca jelas jika gambarnya terang */}
      <View style={styles.overlay}>
        
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

        {/* HEADER SECTION */}
        <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
          <View>
            <Text style={styles.greetingTitle}>Hello, {user.email?.split('@')[0]}</Text>
            <Text style={styles.greetingSub}>Your Home, Your Sanctuary.</Text>
          </View>
          
          {/* PROFILE BUTTON */}
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.avatarText}>
              {user.email?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* STATS SUMMARY */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Tugas</Text>
            <Text style={styles.summaryValue}>{data.length}</Text>
          </View>
          <View style={styles.verticalDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Pending</Text>
            {/* @ts-ignore */}
            <Text style={styles.summaryValue}>{data.filter(i => i.status !== 'Selesai').length}</Text>
          </View>
        </View>

        {/* TASK LIST */}
        <ScrollView
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh} 
              tintColor="#FFF"
              colors={['#2563EB']} 
            />
          }
        >
          {data.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="clipboard-text-outline" size={80} color="rgba(255,255,255,0.5)" />
              <Text style={styles.emptyText}>Tidak ada catatan.</Text>
              <Text style={styles.emptySubText}>Ayo buat rumahmu lebih terawat!</Text>
            </View>
          ) : (
            data.map((item, index) => (
              <CardItem key={item.id} item={item} navigation={navigation} index={index} onLongPress={() => showOptions(item)} />
            ))
          )}
        </ScrollView>

        {/* FLOATING ACTION BUTTON (FAB) */}
        <TouchableOpacity 
          style={styles.fab} 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('RecordForm')}
        >
          <LinearGradient
            colors={['#2563EB', '#00DBDE']} // Gradasi Biru ke Cyan
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabGradient}
          >
            <MaterialCommunityIcons name="plus" size={32} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>
        
      </View>
    </ImageBackground>
  );
}

// Komponen Card
const CardItem = ({ item, navigation, index, onLongPress }: any) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      delay: index * 100,
      useNativeDriver: true,
    }).start();
  }, []);

  const onPressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true }).start();
  };

  const onPressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate('RecordDetail', { record: item })}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onLongPress={onLongPress}
        style={styles.cardContainer}
      >
        {/* 2. CARD STYLE: Putih Transparan (Frosted White) */}
        <View style={styles.glassBackground}>
          <View style={styles.cardHeader}>
            <View style={styles.categoryTag}>
              <Text style={styles.categoryText}>{item.category || 'Umum'}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {item.is_synced === 0 && (
                <MaterialCommunityIcons name="cloud-upload" size={16} color="#F59E0B" />
              )}
              {/* Warna status menggunakan helper function */}
              <Text style={{ color: getStatusColor(item.status), fontWeight: '700', fontSize: 12 }}>
                {item.status || 'Menunggu'}
              </Text>
            </View>
          </View>

          {/* Warna Text gelap agar terbaca di card putih */}
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.cardDesc} numberOfLines={2}>
            {item.description || 'Tidak ada deskripsi tambahan.'}
          </Text>

          <View style={styles.cardFooter}>
            <View style={styles.dateRow}>
              <MaterialCommunityIcons name="calendar-clock" size={16} color="#64748B" />
              <Text style={styles.dateText}>{item.due_date || 'Tanpa Tenggat'}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.3)', // Overlay gelap transparan biar header terbaca
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  greetingSub: {
    fontSize: 14,
    color: '#E2E8F0',
    marginTop: 4,
    fontWeight: '500',
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  
  // Summary Panel
  summaryContainer: {
    flexDirection: 'row',
    marginHorizontal: 24,
    marginBottom: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Panel ringkasan tetap gelap biar kontras dengan card putih
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  verticalDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: 10,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#CBD5E1',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#00DBDE',
  },
  
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  
  // CARD STYLES
  cardContainer: {
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  glassBackground: {
    // STYLE PENTING: Card Putih Transparan
    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
    padding: 20,
    borderWidth: 1,
    borderColor: '#FFF',
    borderRadius: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryTag: {
    backgroundColor: '#EFF6FF', // Biru sangat muda
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  categoryText: {
    color: '#2563EB', // Biru Primer
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B', // Warna Gelap (Slate 800)
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 14,
    color: '#64748B', // Warna Abu (Slate 500)
    lineHeight: 20,
    marginBottom: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9', // Garis pemisah tipis
    paddingTop: 12,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },

  // EMPTY STATE
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowRadius: 5,
  },
  emptySubText: {
    color: '#E2E8F0',
    fontSize: 14,
    marginTop: 8,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowRadius: 5,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  fabGradient: {
    flex: 1,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
});