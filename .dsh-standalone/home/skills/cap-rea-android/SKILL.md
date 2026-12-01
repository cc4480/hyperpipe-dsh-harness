---
name: cap-rea-android
description: 'Trigger: "rea android", "reverse this apk", "analyze this android app". Android-only work: APK/DEX structure, ADB, Frida, JADX, native .so analysis. Skip when: Any non-Android target (use rea); the two catalogues are otherwise identical.'
---

# rea-android — android-reverse-engineering

Android-only work: APK/DEX structure, ADB, Frida, JADX, native .so analysis.

## Order of operations

1. `binary_session` — confirm the Android target and provider
2. `open_binary` — bind the APK
3. `inspect_android_package` — manifest, SDK, permissions, components
4. `inspect_apk_signature` — signers, fingerprints, rotation
5. `decode_android_resources` — apktool decode: resources and locales
6. `list_adb_devices` — then read_adb_logcat / install_adb_package / start_adb_app / capture_adb_screen
7. `list_frida_processes` — then start_frida_session -> load_frida_script -> resume_frida_session
8. `close_binary` — close the target

## Start here

| tool | what it does |
|---|---|
| `inspect_android_package` | Inspect a local APK's package, SDK and permission declarations, decoded manifest and class/resource counts, with a bounded static component projection |
| `inspect_apk_signature` | Inspect declared v1/v2/v3/v3.1 APK signers, certificate fingerprints, algorithm IDs, content digests, SDK ranges, rotation lineage and source stamp without exec |
| `decode_android_resources` | Decode one local APK's resources with `apktool d --no-src` in a provider-owned workspace that is removed after projection: the readable AndroidManifest.xml, apk |
| `list_adb_devices` | List attached devices exactly as `adb devices -l` reports them: serial, state, transport, model metadata, and an inferred emulator/physical kind with its eviden |
| `read_adb_logcat` | Read a bounded dump of the device log (`logcat -d -t`) for one buffer, optionally restricted to a process id |
| `start_frida_session` | Attach Frida to one selected process or spawn one selected target |

## Gates

- ADB and Frida steps need an attached device or emulator.
- Signature inspection is not signature verification.
- Use rea.* for non-Android targets.

## Rules

- Do not use this app when: Any non-Android target (use rea); the two catalogues are otherwise identical.
- 117 tools, all sharing names with rea; 43 are Android-scoped: android_* (package/class/method/JNI/resources), adb_* (devices/packages/logcat/screen/push/pull/settings), frida_* (devices/processes/session/script) and apk (signature, apktool client).
- The names are shared but the engine is not: rea-android binds them to ADB/JADX/apktool/Frida and scopes the catalogue to Android, so call rea-android.* for Android targets even when the tool name exists under rea.*.
- Packaging still carries rea's npm/MCP identity, so never infer the tool's capability from its name alone.
- Use rea.* for non-Android binaries, firmware, desktop apps and the other 64 domains.

## Wiring

- upstream `rea-android` — 117 tools, 0 unique names
- docs: `/home/celos/anything-suite/REA-ReverseEngineerAndroid/README.md`
- discover: `codemode.search("rea-android")` -> `describe` -> `execute`
- overlaps: `rea` — same or overlapping tool names; choose by server prefix
