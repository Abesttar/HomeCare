# 🚀 PANDUAN BUILD APK - HomeCare App

## ⚡ QUICK START (5 Menit)

Ikuti langkah-langkah ini dengan urutan yang benar:

### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
```
Tunggu sampai selesai (bisa 2-3 menit).

### Step 2: Login ke Expo Account
```bash
eas login
```
- Kapan ditanya email: masukkan email Anda
- Kapan ditanya password: masukkan password
- Jika belum punya akun: buat di https://expo.dev (gratis)

### Step 3: Inisialisasi Project
```bash
eas init
```
Pilih "Create a new EAS project" jika diminta.

### Step 4: Build APK
```bash
eas build --platform android --local
```

**Tunggu prosesnya selesai** (bisa 10-30 menit tergantung internet).

### Step 5: Download APK
APK akan otomatis disimpan di folder project dengan nama: `app-release.apk`

Selesai! 🎉

---

## 📲 Install ke Device Android

Setelah APK ready, install ke phone:

### Cara 1: Via ADB (Recommeded)
```bash
# Hubungkan phone via USB - pastikan USB Debugging ON

adb install -r app-release.apk
```

### Cara 2: Manual
1. Transfer `app-release.apk` ke phone
2. Buka File Manager di phone
3. Tap file APK → Tap Install
4. Accept permissions
5. Selesai!

---

## ❓ Troubleshooting

### ❌ "eas-cli not found"
**Fix:**
```bash
npm install -g eas-cli
# Tutup terminal, buka baru
eas --version
```

### ❌ "Build failed - Dependencies missing"
**Fix:**
```bash
npm install --legacy-peer-deps
npm install
```

### ❌ Mau build tanpa internet cloud?
**Fix:**
```bash
eas build --platform android --local
```
(Perlu Android SDK di komputer)

### ❌ APK size terlalu besar
**Fix kombinasi:**
1. `eas build --platform android --local` (lebih optimal)
2. Hapus unused packages: `npm prune`

---

## 📊 Informasi Penting

| Item | Value |
|------|-------|
| **Package Name** | com.anonymous.homecareapp |
| **Version** | 1.0.0 |
| **Version Code** | 1 |
| **Build Type** | APK |
| **Target API** | 33+ |

---

## 🎯 Proses Build Penjelasan

```
1. EAS CLI upload source code ke cloud Expo
   ↓
2. Cloud compile TypeScript → JavaScript
   ↓
3. Bundle dengan metro bundler
   ↓
4. Gradle build APK dengan native modules
   ↓
5. Sign APK (unsigned/debug)
   ↓
6. Download ke komputer (folder project)
   ↓
7. Ready install ke phone!
```

---

## 🔐 Untuk Production Release (Optional)

Jika mau distribute di Google Play Store:

### 1. Generate Signing Key
```bash
keytool -genkey -v -keystore my-release-key.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias my-key-alias
```

### 2. Update eas.json production
```json
{
  "build": {
    "production": {
      "android": {
        "buildType": "apk",
        "withoutCredentials": false,
        "android.package": "com.anonymous.homecareapp"
      }
    }
  }
}
```

### 3. Build & Sign
```bash
eas build --platform android --profile production
```

---

## 💡 Tips

✅ **Pertama kali:** Pakai `eas build --platform android` (cloud) - lebih reliable  
✅ **Testing:** Pakai `--local` untuk build lebih cepat  
✅ **Simpan APK:** Backup file APK di folder terpisah  
✅ **Version Code:** Increment setiap upload ke Play Store  
✅ **GitHub:** Already pushed! 🎉

---

## 📞 Bantuan Lebih Lanjut

Dokumentasi: https://docs.expo.dev/build/setup/
Support: https://expo.dev/support

---

## 🏁 Checklist Sebelum Build

- ✅ GitHub project sudah di-push
- ✅ app.json sudah ter-update
- ✅ eas.json sudah ada
- ✅ npm install sudah dijalankan
- ✅ Expo account sudah dibuat

**Ready to build! Jalankan: `eas build --platform android --local`**
