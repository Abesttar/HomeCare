import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  StatusBar,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
// Library wajib untuk gradasi yang bagus
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function SplashScreen() {
  // 1. Setup Nilai Animasi
  // Untuk Logo (Skala dan Putaran)
  const logoAnim = useRef(new Animated.Value(0)).current;
  // Untuk Teks Judul (Muncul dan Geser ke atas)
  const titleAnim = useRef(new Animated.Value(0)).current;
  // Untuk Teks Subtitle (Muncul belakangan)
  const subAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Sequence: Jalankan animasi secara berurutan/bebarengan
    Animated.sequence([
      // Delay sedikit sebelum mulai
      Animated.delay(300),

      // STEP 1: Logo Muncul Berputar + Elastis
      Animated.parallel([
        // Animasi Skala (Membesar dengan efek karet)
        Animated.spring(logoAnim, {
          toValue: 1,
          friction: 4,   // Sedikit tahanan agar terasa premium
          tension: 20,   // Kekuatan pegas
          useNativeDriver: true,
        }),
        // Animasi Rotasi (Berputar sambil muncul)
        Animated.timing(logoAnim, {
          toValue: 1,
          duration: 1200, // Durasi putaran sedikit lama agar dramatis
          easing: Easing.out(Easing.exp), // Melambat di akhir
          useNativeDriver: true,
        }),
      ]),

      // STEP 2: Teks Judul Muncul (Geser dari bawah)
      Animated.timing(titleAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.back(1.5)), // Sedikit overshoot (melewati batas lalu kembali)
        useNativeDriver: true,
      }),

      // STEP 3: Subtitle Muncul (Fade in halus)
      Animated.timing(subAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Interpolasi untuk mengubah nilai 0-1 menjadi derajat putaran
  const spin = logoAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-180deg', '0deg'], // Berputar dari -180 ke 0
  });

  // Interpolasi untuk teks geser dari bawah
  const titleSlide = titleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [30, 0], // Geser 30 pixel dari bawah ke posisi asli
  });

  return (
    // Ganti View biasa dengan LinearGradient
    // Warna: Indigo Gelap ke Cyan Terang
    <LinearGradient
      colors={['#312A6C', '#00DBDE']} 
      start={{ x: 0, y: 0 }} // Pojok kiri atas
      end={{ x: 1, y: 1 }}   // Pojok kanan bawah
      style={styles.container}
    >
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      {/* Hiasan Background Lingkaran Tipis (Opsional, untuk kesan depth) */}
      <View style={styles.bgCircleTop} />
      <View style={styles.bgCircleBottom} />

      <View style={styles.contentContainer}>
        {/* ANIMASI LOGO: Gabungan Scale dan Rotate */}
        <Animated.View 
          style={{ 
            transform: [
              { scale: logoAnim }, 
              { rotate: spin }
            ],
            // Menambah bayangan agar logo "pop out"
            shadowColor: "#00DBDE",
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.5,
            shadowRadius: 20,
          }}
        >
          {/* Ikon diganti warnanya agar serasi dengan gradasi */}
          <MaterialCommunityIcons name="home-heart" size={110} color="#E0F7FA" />
        </Animated.View>

        {/* ANIMASI JUDUL: Geser naik dan fade in */}
        <Animated.View style={{ opacity: titleAnim, transform: [{ translateY: titleSlide }] }}>
          <Text style={styles.title}>HomeCare</Text>
        </Animated.View>
        
        {/* ANIMASI SUBTITLE: Fade in saja */}
        <Animated.View style={{ opacity: subAnim, marginTop: 8 }}>
          <Text style={styles.subtitle}>Smart Living, Easy Life.</Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.footer, { opacity: subAnim }]}>
        <Text style={styles.footerText}>Versi 1.0.0 • Premium Edition</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden', // Agar hiasan lingkaran tidak keluar layar
  },
  // Hiasan Background (Lingkaran transparan)
  bgCircleTop: {
    position: 'absolute',
    top: -width * 0.5,
    left: -width * 0.3,
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width * 0.6,
    backgroundColor: 'rgba(255,255,255,0.05)', // Sangat tipis
  },
  bgCircleBottom: {
    position: 'absolute',
    bottom: -width * 0.6,
    right: -width * 0.4,
    width: width * 1.5,
    height: width * 1.5,
    borderRadius: width * 0.75,
    backgroundColor: 'rgba(0,219,222,0.08)', // Warna cyan tipis
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10, // Pastikan konten di atas hiasan background
    marginBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: '900', // Font lebih tebal
    color: '#FFFFFF',
    letterSpacing: 1.5,
    marginTop: 25,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#B2EBF2', // Cyan sangat muda
    fontWeight: '400',
    letterSpacing: 0.5,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
  },
  footerText: {
    color: '#80DEEA',
    fontSize: 12,
    fontWeight: '300',
  },
});