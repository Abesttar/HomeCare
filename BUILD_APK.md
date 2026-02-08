# 📱 Build APK - HomeCare App

Ada 2 cara untuk membuild APK dari project ini:

## ✅ Opsi 1: EAS Build (Recommended - Cloud-based)

### Requirements:
- Akun Expo (gratis di https://expo.dev)
- GitHub sudah ter-setup dengan project

### Step-by-Step:

#### 1. Install EAS CLI
```bash
npm install -g eas-cli
```

#### 2. Login ke Expo Account
```bash
eas login
```
- Masukkan email dan password akun Expo Anda
- Atau jika belum punya, daftar terlebih dahulu di https://expo.dev

#### 3. Inisialisasi EAS dalam Project
```bash
cd c:\Users\USER\project\homecare-app
eas init
```
- Pilih "Create a new project" atau link ke project yang ada
- Pilih Account yang ingin digunakan

#### 4. Build APK
```bash
eas build --platform android --local
```

Atau untuk preview build:
```bash
eas build --platform android
```

**Catatan:** 
- `--local` = Build di komputer lokal (lebih cepat)
- Tanpa `--local` = Build di cloud Expo (lebih stabil, bisa downgrade Anda setelah selesai)

#### 5. Download APK
- APK akan disimpan di folder project
- Atau download dari Expo dashboard di https://expo.dev

---

## 🔧 Opsi 2: Local Android Build (Advanced)

### Requirements:
- Android Studio terinstall
- Android SDK (API 33+)
- Java Development Kit (JDK) 11+

### Step-by-Step:

#### 1. Generate Android Production Build
```bash
eas build --platform android --local --clear
```

#### 2. Alternatively - Manual Gradel Build
```bash
# Pre-build setup
npm install
npx expo prebuild --clean --platform android

# Build APK
cd android
./gradlew assembleRelease
cd ..
```

APK akan tersimpan di: `android/app/build/outputs/apk/release/app-release.apk`

---

## 📥 Alternative: Development APK (Untuk Testing)

Jika hanya ingin test di device:

```bash
# Build development APK dengan Expo
eas build --platform android --profile preview --local
```

---

## 🚀 Testing APK

### Install di Android Device:
```bash
# Pastikan device terhubung via USB
adb install -r path/to/app.apk

# Atau jika ADB tidak ada di PATH
npx eas-cli device-install-apk ./app.apk
```

### Via Google Play Store (Optional):
1. Daftar akun Google Play Console (gratis)
2. Buat app listing baru
3. Upload APK signed (.aab format)
4. Dapatkan Beta testing link

---

## ⚠️ Common Issues & Solutions

### Issue: "eas-cli not found"
**Solution:**
```bash
npm install -g eas-cli
# Restart terminal
eas --version  # Verify installation
```

### Issue: Android SDK not found
**Solution:**
1. Install Android Studio
2. Set ANDROID_HOME environment variable:
```bash
setx ANDROID_HOME "C:\Users\USER\AppData\Local\Android\Sdk"
```
3. Restart terminal

### Issue: Build fails due to dependencies
**Solution:**
```bash
npm install --legacy-peer-deps
npm install --save exact @react-native-community/datetimepicker@14.0.1
```

### Issue: Gradle version mismatch
**Solution:**
```bash
# Clean gradle cache
cd android
gradlew clean
cd ..
```

---

## 📦 Configuration untuk Production

Sebelum production release, update di `app.json`:

```json
{
  "expo": {
    "version": "1.0.0",
    "android": {
      "versionCode": 1,
      "buildNumber": "1"
    }
  }
}
```

Untuk setiap update release:
- Increment `version` (e.g., 1.0.0 → 1.0.1)
- Increment `versionCode` (e.g., 1 → 2)

---

## 🎯 Quick Start Commands

**Fastest Option (Cloud Build):**
```bash
# First time only:
npm install -g eas-cli
eas login
eas init

# Then every build:
eas build --platform android
```

**Local Build (Jika punya Android SDK):**
```bash
eas build --platform android --local
```

---

## 📞 Support & Documentation

- Expo Docs: https://docs.expo.dev
- EAS Build Guide: https://docs.expo.dev/build/introduction/
- GitHub Project: https://github.com/Abesttar/HomeCare
