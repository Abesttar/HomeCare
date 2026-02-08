// screens/ProfileScreen.tsx
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  StatusBar,
  Switch,
  Image
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { db } from '../services/database';
import { showWarningAlert } from '../utils/alertManager';

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const [user, setUser] = useState(auth.currentUser); // Simpan user di state lokal
  
  const [stats, setStats] = useState({ total: 0, done: 0, pending: 0 });
  const [isNotifEnabled, setIsNotifEnabled] = useState(true);

  // useFocusEffect: Dijalankan setiap kali layar ini dibuka/difokuskan kembali
  useFocusEffect(
    useCallback(() => {
      // 1. Refresh Data User (agar foto/nama baru langsung muncul)
      const currentUser = auth.currentUser;
      if (currentUser) {
        currentUser.reload().then(() => {
          setUser({ ...currentUser } as any); // Force update state
        });
      }

      // 2. Refresh Statistik Tugas
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    try {
      const allRows = await db.getAllAsync(
        `SELECT status FROM care_records WHERE user_id = ? AND is_deleted = 0`,
        [currentUser.uid]
      );
      
      const total = allRows.length;
      const done = allRows.filter((r: any) => r.status === 'Selesai').length;
      const pending = total - done;

      setStats({ total, done, pending });
    } catch (e) {
      console.log("Error loading stats", e);
    }
  };

  const handleLogout = () => {
    showWarningAlert('Keluar', 'Yakin ingin keluar akun?', () => signOut(auth));
  };

  return (
    <ImageBackground
      source={require('../../assets/images/profile-bg.jpg')}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.7)' }}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        
        {/* HEADER NAVBAR KECIL */}
        <View style={styles.topNav}>
             <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
             </TouchableOpacity>
             <Text style={styles.screenTitle}>Profil Saya</Text>
             <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          
          {/* 1. HEADER PROFILE */}
          <View style={styles.headerSection}>
            <View style={styles.avatarContainer}>
              {user?.photoURL ? (
                 <Image source={{ uri: user.photoURL }} style={styles.avatarImage} />
              ) : (
                <LinearGradient
                  colors={['#3B82F6', '#2563EB']}
                  style={styles.avatarGradient}
                >
                  <Text style={styles.avatarText}>
                    {user?.email?.charAt(0).toUpperCase() || 'U'}
                  </Text>
                </LinearGradient>
              )}
              
              {/* TOMBOL PENSIL -> KE EDIT PROFILE */}
              <TouchableOpacity style={styles.editBadge} onPress={() => navigation.navigate('EditProfile')}>
                <MaterialCommunityIcons name="pencil" size={14} color="#FFF" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.userName}>{user?.displayName || 'User Tanpa Nama'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
          </View>

          {/* 2. STATS GRID */}
          <View style={styles.statsWrapper}>
            <BlurView intensity={60} tint="light" style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.total}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: '#10B981' }]}>{stats.done}</Text>
                <Text style={styles.statLabel}>Selesai</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: '#F59E0B' }]}>{stats.pending}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
            </BlurView>
          </View>

          {/* 3. MENU OPTIONS */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionTitle}>PENGATURAN</Text>
            
            <View style={styles.menuCard}>
              <View style={styles.menuItem}>
                <View style={[styles.iconBox, { backgroundColor: '#EFF6FF' }]}>
                  <MaterialCommunityIcons name="bell-outline" size={22} color="#3B82F6" />
                </View>
                <Text style={styles.menuText}>Notifikasi Tugas</Text>
                <Switch 
                  value={isNotifEnabled} 
                  onValueChange={setIsNotifEnabled}
                  trackColor={{ false: "#767577", true: "#3B82F6" }}
                  thumbColor={"#f4f3f4"}
                />
              </View>
              
              <View style={styles.menuDivider} />

              <TouchableOpacity style={styles.menuItem}>
                <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
                  <MaterialCommunityIcons name="cloud-check-outline" size={22} color="#10B981" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuText}>Status Sinkronisasi</Text>
                  <Text style={styles.menuSubText}>Data aman tersimpan</Text>
                </View>
              </TouchableOpacity>
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>AKUN</Text>
            <View style={styles.menuCard}>
              
              {/* NAVIGASI: EDIT PROFILE */}
              <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('EditProfile')}>
                <View style={[styles.iconBox, { backgroundColor: '#F1F5F9' }]}>
                  <MaterialCommunityIcons name="account-edit-outline" size={22} color="#64748B" />
                </View>
                <Text style={styles.menuText}>Edit Data Diri</Text>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#CBD5E1" />
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              {/* NAVIGASI: GANTI PASSWORD */}
              <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('ChangePassword')}>
                <View style={[styles.iconBox, { backgroundColor: '#F1F5F9' }]}>
                  <MaterialCommunityIcons name="lock-reset" size={22} color="#64748B" />
                </View>
                <Text style={styles.menuText}>Ganti Password</Text>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#CBD5E1" />
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              {/* NAVIGASI: BANTUAN */}
              <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Help')}>
                <View style={[styles.iconBox, { backgroundColor: '#F1F5F9' }]}>
                  <MaterialCommunityIcons name="lifebuoy" size={22} color="#64748B" />
                </View>
                <Text style={styles.menuText}>Bantuan & Support</Text>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#CBD5E1" />
              </TouchableOpacity>
            </View>

            {/* TOMBOL LOGOUT */}
            <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
              <Text style={styles.logoutText}>Keluar Aplikasi</Text>
              <MaterialCommunityIcons name="logout" size={20} color="#EF4444" />
            </TouchableOpacity>

            <Text style={styles.versionText}>Versi 1.0.0 (Beta)</Text>
          </View>

        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 50 },
  topNav: { 
    paddingTop: 60, paddingHorizontal: 20, paddingBottom: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'
  },
  backBtn: { 
    width: 40, height: 40, justifyContent: 'center', alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 
  },
  screenTitle: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  
  headerSection: { alignItems: 'center', paddingTop: 20, paddingBottom: 30 },
  avatarContainer: { marginBottom: 16, position: 'relative' },
  avatarGradient: {
    width: 100, height: 100, borderRadius: 50,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 4, borderColor: 'rgba(255,255,255,0.2)'
  },
  avatarImage: {
    width: 100, height: 100, borderRadius: 50,
    borderWidth: 4, borderColor: 'rgba(255,255,255,0.2)'
  },
  avatarText: { fontSize: 36, fontWeight: 'bold', color: '#FFF' },
  editBadge: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: '#1E293B', width: 32, height: 32, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF',
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 3, elevation: 5
  },
  userName: { fontSize: 24, fontWeight: '700', color: '#FFF', marginBottom: 4 },
  userEmail: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },

  statsWrapper: { paddingHorizontal: 20, marginBottom: 30 },
  statsContainer: {
    flexDirection: 'row', borderRadius: 20, padding: 20,
    backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)'
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', color: '#FFF', marginBottom: 4 },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: 1 },
  divider: { width: 1, height: '100%', backgroundColor: 'rgba(255,255,255,0.15)' },

  menuSection: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: '#94A3B8', marginBottom: 12, marginLeft: 4, letterSpacing: 1 },
  menuCard: {
    backgroundColor: '#FFF', borderRadius: 20, padding: 8,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 4
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  iconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  menuText: { flex: 1, fontSize: 15, fontWeight: '600', color: '#1E293B' },
  menuSubText: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  menuDivider: { height: 1, backgroundColor: '#F1F5F9', marginLeft: 68 },

  logoutButton: {
    marginTop: 30, flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#FEF2F2', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#FECACA'
  },
  logoutText: { color: '#EF4444', fontWeight: '700', marginRight: 8 },
  versionText: { textAlign: 'center', color: '#64748B', fontSize: 12, marginTop: 20, opacity: 0.6 }
});