# Indonesia Football Manager (MVP)

## Jalankan di browser
    npm install
    npm run dev        # buka alamat yang tampil (juga bisa dari HP satu Wi-Fi)

## Jadikan APK Android (Capacitor)
    npm run build
    npx cap add android      # sekali saja (butuh Android Studio + JDK 17)
    npm run cap:sync         # build + sync tiap ada perubahan
    npx cap open android     # Build > Build APK(s) / Generate Signed Bundle (.aab)
Atau via terminal: `cd android && ./gradlew assembleDebug` (APK: android/app/build/outputs/apk/debug).

## Struktur
src/data/clubs.js (18 klub + generator pemain) · src/engine/match.js (match engine) · src/engine/league.js (jadwal, klasemen, proses pekan) · src/App.jsx (UI per tab)

## Memperbarui data
Tab Editor: Muat → ubah JSON → Terapkan. Save game tersimpan di localStorage.
