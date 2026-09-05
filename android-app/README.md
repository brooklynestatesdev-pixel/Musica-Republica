# Musica Republica Android

A standalone Android client for the existing Musica Republica production website.

This project does not contain a copy of the website, backend, database, authentication
system, payment secrets, SMTP credentials, or any other private server configuration.
It securely loads:

`https://musica-republica.replit.app`

## Project configuration

- Application ID: `com.musicarepublica.app`
- Language: Java
- Minimum Android version: Android 7.0 / API 24
- Compile SDK: API 35
- Target SDK: API 35
- Java/JDK: 17
- Android Gradle Plugin: 8.7.3
- Gradle: 8.9
- Release output: Android App Bundle (`.aab`)

## Included functionality

- Secure HTTPS-only WebView
- JavaScript, DOM storage and secure cookies
- Persistent website authentication sessions
- Android back-button browser history
- Branded launcher icon and splash screen
- Audio and video playback
- Fullscreen HTML5 video
- File selection and multiple-file upload
- Camera image capture
- Microphone/camera permission handling for trusted website pages
- Android Download Manager integration
- External link and app-scheme handling
- Loading progress bar
- Branded offline/network error screen with retry
- Safe Browsing where supported
- Release shrinking and signing configuration structure

## Open on Windows with Android Studio

1. Install the current stable Android Studio from:
   https://developer.android.com/studio
2. During setup, allow Android Studio to install:
   - Android SDK
   - Android SDK Platform 35
   - Android SDK Build-Tools
   - Android SDK Platform-Tools
   - Android Emulator (optional)
3. Android Studio includes a compatible JetBrains Runtime. Confirm the Gradle JDK:
   - Open **File > Settings > Build, Execution, Deployment > Build Tools > Gradle**
   - Set **Gradle JDK** to **Embedded JDK (17)** or another installed JDK 17
4. Download this project and extract it if necessary.
5. In Android Studio choose **Open**.
6. Select the `android-app` folder, not the website project root.
7. Allow Gradle Sync to download Gradle and Android dependencies.
8. If prompted to install Android SDK Platform 35, accept the installation.

## Test a debug build

Connect an Android phone with USB debugging enabled, or create an emulator in Device
Manager. Then choose the `app` run configuration and click **Run**.

From Windows Command Prompt in the `android-app` directory:

```bat
gradlew.bat assembleDebug
```

The debug APK is generated at:

```text
app\build\outputs\apk\debug\app-debug.apk
```

## Create a secure upload key

Google Play App Signing is recommended. You keep an upload key locally and Google
protects the app-signing key.

In Windows Command Prompt:

```bat
keytool -genkeypair -v ^
  -keystore C:\secure\musica-republica-upload.jks ^
  -alias musica-republica-upload ^
  -keyalg RSA ^
  -keysize 2048 ^
  -validity 10000
```

Choose strong passwords and store the `.jks` file somewhere secure. Back it up. Do not
place it in a public repository or send it in chat.

## Configure release signing

1. Copy `keystore.properties.example` to `keystore.properties`.
2. Enter the local Windows path and passwords:

```properties
storeFile=C:\\secure\\musica-republica-upload.jks
storePassword=YOUR_STORE_PASSWORD
keyAlias=musica-republica-upload
keyPassword=YOUR_KEY_PASSWORD
```

`keystore.properties` and all common keystore file extensions are excluded by
`.gitignore`.

Alternatively, use Android Studio:

1. Select **Build > Generate Signed Bundle / APK**.
2. Choose **Android App Bundle**.
3. Select the `app` module.
4. Choose or create the upload keystore.
5. Select the `release` build variant.
6. Complete the wizard.

## Build the signed release AAB

After creating `keystore.properties`, run:

```bat
gradlew.bat clean bundleRelease
```

The signed AAB is generated at:

```text
app\build\outputs\bundle\release\app-release.aab
```

If `keystore.properties` is absent, the release bundle is intentionally not signed.

## Upload to Google Play Console

1. Sign in at https://play.google.com/console.
2. Create a new app and enter the app name **Musica Republica**.
3. Choose the default language, app/game type and free/paid status.
4. Complete the required declarations:
   - App access instructions for login-protected areas
   - Ads declaration
   - Content rating questionnaire
   - Target audience
   - Data safety form
   - Privacy policy URL
5. Enable **Play App Signing** when prompted.
6. Create an **Internal testing** release first.
7. Upload `app-release.aab`.
8. Add release notes and save the release.
9. Resolve every Play Console warning or policy requirement.
10. Add testers and verify login, registration, uploads, audio, video and payments on
    real devices.
11. Promote the tested build to production after review.

## Important Google Play payment policy note

The website currently uses its server-side payment flow. Google Play may require Google
Play Billing for digital content purchased and consumed inside an Android application.
Before production submission, review the current Payments policy:

https://support.google.com/googleplay/android-developer/answer/9858738

External checkout pages are opened outside the embedded website. This technical behavior
does not by itself guarantee policy compliance.

## Updating the website URL

The production URL is stored only as a non-secret build constant in:

`app/build.gradle`

Do not add server secrets to this Android project.

## Troubleshooting

### Gradle cannot find Java

Set Android Studio's Gradle JDK to Embedded JDK 17.

### SDK Platform 35 is missing

Open **Tools > SDK Manager**, select **Android 15 (API 35)**, and install the SDK
Platform and current Build-Tools.

### Website is unavailable

Confirm the device has internet access and that
`https://musica-republica.replit.app` opens in Chrome.

### Google or another provider blocks embedded login

Some identity providers do not permit authentication inside embedded WebViews. Those
flows may require browser-based authentication and an Android App Link return path. That
cannot be completed entirely in this Android project unless the production website also
supports the return link.

### Audio pauses in the background

Android can suspend WebView media when the application is backgrounded. Continuous
background playback requires a native media service and notification. Foreground
playback remains supported.