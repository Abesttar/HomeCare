// screens/HelpScreen.tsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, ImageBackground, StatusBar } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function HelpScreen({ navigation }: any) {

  const handleContactSupport = () => {
    // Contoh: Buka WhatsApp atau Email
    // Ganti nomor di bawah dengan nomor asli jika ada
    Linking.openURL('https://wa.me/6281234567890');
  };

  const FAQ_DATA = [
    { q: 'Bagaimana cara menambah tugas?', a: 'Klik tombol "+" di halaman utama atau menu bawah.' },
    { q: 'Apakah data saya aman?', a: 'Ya, data tersimpan di Cloud Server yang aman dan dienkripsi.' },
    { q: 'Apa itu status "Pending"?', a: 'Artinya data belum tersinkron ke cloud karena internet mati.' },
    { q: 'Bagaimana cara ganti password?', a: 'Pergi ke menu Profile > Akun > Ganti Password.' },
  ];

  return (
    <ImageBackground
      source={require('../../assets/images/detail-bg.jpg')}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.8)' }}>
        <StatusBar barStyle="light-content" />
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Bantuan & Support</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          
          {/* Contact Card */}
          <BlurView intensity={50} tint="light" style={styles.contactCard}>
            <MaterialCommunityIcons name="headset" size={40} color="#FFF" style={{ marginBottom: 10 }} />
            <Text style={styles.contactTitle}>Butuh Bantuan Mendesak?</Text>
            <Text style={styles.contactDesc}>Tim support kami siap membantu 24/7 untuk masalah teknis aplikasi.</Text>
            
            <TouchableOpacity onPress={handleContactSupport} style={styles.waButton}>
              <MaterialCommunityIcons name="whatsapp" size={20} color="#FFF" />
              <Text style={styles.waText}>Chat WhatsApp Support</Text>
            </TouchableOpacity>
          </BlurView>

          <Text style={styles.sectionTitle}>FAQ (Tanya Jawab)</Text>

          {FAQ_DATA.map((item, index) => (
            <View key={index} style={styles.faqItem}>
              <View style={styles.qRow}>
                <MaterialCommunityIcons name="help-circle-outline" size={20} color="#3B82F6" />
                <Text style={styles.question}>{item.q}</Text>
              </View>
              <Text style={styles.answer}>{item.a}</Text>
            </View>
          ))}

        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center', alignItems: 'center'
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  content: { padding: 20 },
  
  contactCard: {
    padding: 24, borderRadius: 20, alignItems: 'center',
    marginBottom: 30, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.1)'
  },
  contactTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFF', marginBottom: 8 },
  contactDesc: { fontSize: 14, color: '#E2E8F0', textAlign: 'center', marginBottom: 20 },
  waButton: {
    flexDirection: 'row', backgroundColor: '#25D366', paddingVertical: 12, paddingHorizontal: 24,
    borderRadius: 30, alignItems: 'center', gap: 8
  },
  waText: { color: '#FFF', fontWeight: 'bold' },

  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#94A3B8', marginBottom: 16, letterSpacing: 1 },
  faqItem: {
    backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 12
  },
  qRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 8 },
  question: { fontSize: 15, fontWeight: '600', color: '#1E293B', flex: 1 },
  answer: { fontSize: 14, color: '#64748B', marginLeft: 30, lineHeight: 20 }
});