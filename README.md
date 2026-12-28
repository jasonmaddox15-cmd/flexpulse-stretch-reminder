# FlexPulse — Daytime Hip PT & Shoulder Mobility Reminder

A React Native (Expo) mobile app for **Android & iOS** that sends native local notifications every **45 minutes** during your daytime window (default **7:00 AM – 9:00 PM**) with your personalized hip labral repair PT exercises (`2 × 10–15 reps`), timed shoulder mobility sessions, and daily streak tracking.

## Install on Your Google Pixel 10 Pro (Standalone App — Free)

The easiest way to install **FlexPulse** onto your Pixel 10 Pro with your custom app icon and reliable background notifications (no Android Studio required):

1. Install [Node.js](https://nodejs.org/) on your computer and open this `stretch-reminder` folder.
2. Run:
   ```bash
   npm install
   npx eas-cli login
   npx eas-cli build -p android --profile preview
   ```
   *(Create a free account at [expo.dev](https://expo.dev) if you don't have one yet. `eas.json` is already configured to output a direct `.apk` file.)*
3. When the cloud build finishes (~5 minutes), Expo prints a **QR code & download link**.
4. Scan the QR code with your **Pixel 10 Pro** camera, tap **Download**, open the `.apk`, and allow **Install unknown apps** if prompted.
5. Open **FlexPulse**, tap **Allow** when asked for notifications, and you're set!

> **Tip for Pixel 10 Pro notifications:** If Android delays reminders when the phone sits idle, long-press the FlexPulse icon → **App info** → **App battery usage** → **Allow background usage** → **Unrestricted**.

## Quick Test with Expo Go

```bash
npm install
npm start
```

Install **Expo Go** from the Google Play Store and scan the QR code shown in your terminal.

## Tests & Type Check

```bash
npm run typecheck
npm test
```
