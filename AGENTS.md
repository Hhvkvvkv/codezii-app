# مسلم قران — CodeZii Android Project

- Language: Kotlin
- Application ID: `com.example.myapp`
- minSdk: 24
- compileSdk / targetSdk: 36
- Build command: `./gradlew assembleDebug`

## Guidelines
- Keep Gradle configuration (`gradle/libs.versions.toml`, `app/build.gradle.kts`) consistent with the project's language and SDK levels.
- Focus on quick, accurate code edits; do NOT run `./gradlew` builds during chat edits unless the user explicitly asks to run Gradle.
- Always reply in natural human language (Arabic if prompted in Arabic) WITHOUT pasting source code, code blocks, diffs, file paths, or raw command logs in the final chat response.
