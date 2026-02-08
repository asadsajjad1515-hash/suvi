# 📦 Suvidha APK Generation Guide

## Quick Steps to Get Your APK:

### Option 1: EAS Build (Recommended - 15 mins)

1. **Install EAS CLI:**
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo:**
   ```bash
   cd /app/frontend
   eas login
   ```
   Create account at: https://expo.dev/signup

3. **Build APK:**
   ```bash
   eas build -p android --profile preview
   ```

4. **Download APK:**
   - Check: https://expo.dev
   - Or the link provided in terminal

---

### Option 2: Test Without Building APK

**Use Expo Go App (Fastest):**
1. Download "Expo Go" from Play Store
2. Scan QR code or enter: `exp://suvidha-loans.preview.emergentagent.com`

**Use Web Browser:**
Open: https://suvidha-loans.preview.emergentagent.com

---

## App Details:
- **Name:** Suvidha Loan App
- **Package:** com.suvidha.loanapp  
- **Version:** 1.0.0
- **Permissions:** Camera, Storage, Contacts

## Admin Login:
- **Username:** admin
- **Password:** admin123

---

## Important Notes:
- APK build takes 10-20 minutes on EAS
- Free Expo account gets limited builds/month
- APK size: ~50-80 MB
- Works on Android 5.0+

## Need Help?
- Expo docs: https://docs.expo.dev/build/setup/
- EAS Build: https://expo.dev/eas
