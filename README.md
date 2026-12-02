# ENGLISH QUEST — English for Malayalam Beginners

An interactive English-learning app designed especially for Malayalam-speaking beginners. Practice vocabulary, grammar, speaking and writing, and track your learning progress.

**Developer:** Muhammed Nabeel  
**Version:** 1.0.0  
**Developer profile:** https://github.com/strikerstring-web

## Android APK
A GitHub Actions workflow builds a debug APK. Go to **Actions → Build Android APK**, open the latest successful run, and download the `english-quest-debug-apk` artifact. Extract the ZIP and install the APK.

The packaged app includes the web interface and local learning features. AI speaking and writing endpoints require the Express API server and a valid `GEMINI_API_KEY`; never put that secret inside the Android APK. Configure and host the backend separately to enable the AI endpoints in the installed app.

See [APP_INFO.md](APP_INFO.md) for app and developer details.
