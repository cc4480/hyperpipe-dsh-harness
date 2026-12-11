<p align="center"><img src="../../brand/png/anything-mark-512.png" width="56" alt="Anything"></p>

# rea-android

**android-reverse-engineering** · 117 tools (0 unique) · skill `cap-rea-android`

**Trigger:** "rea android", "reverse this apk", "analyze this android app"

Android-only work: APK/DEX structure, ADB, Frida, JADX, native .so analysis.

> Not for: Any non-Android target (use rea); the two catalogues are otherwise identical.

## Start here

| tool | what it does |
|---|---|
| `inspect_android_package` | Inspect a local APK's package, SDK and permission declarations, decoded manifest and class/resource counts, with a bounded static component projection |
| `inspect_apk_signature` | Inspect declared v1/v2/v3/v3.1 APK signers, certificate fingerprints, algorithm IDs, content digests, SDK ranges, rotation lineage and source stamp without exec |
| `decode_android_resources` | Decode one local APK's resources with `apktool d --no-src` in a provider-owned workspace that is removed after projection: the readable AndroidManifest.xml, apk |
| `list_adb_devices` | List attached devices exactly as `adb devices -l` reports them: serial, state, transport, model metadata, and an inferred emulator/physical kind with its eviden |
| `read_adb_logcat` | Read a bounded dump of the device log (`logcat -d -t`) for one buffer, optionally restricted to a process id |
| `start_frida_session` | Attach Frida to one selected process or spawn one selected target |

## Rules

- 117 tools, all sharing names with rea; 43 are Android-scoped: android_* (package/class/method/JNI/resources), adb_* (devices/packages/logcat/screen/push/pull/settings), frida_* (devices/processes/session/script) and apk (signature, apktool client).
- The names are shared but the engine is not: rea-android binds them to ADB/JADX/apktool/Frida and scopes the catalogue to Android, so call rea-android.* for Android targets even when the tool name exists under rea.*.
- Packaging still carries rea's npm/MCP identity, so never infer the tool's capability from its name alone.
- Use rea.* for non-Android binaries, firmware, desktop apps and the other 64 domains.

## Gates

- ADB and Frida steps need an attached device or emulator.
- Signature inspection is not signature verification.
- Use rea.* for non-Android targets.

## Wiring

- server prefix: `rea-android.`
- docs: `/home/celos/anything-suite/REA-ReverseEngineerAndroid/README.md`
- discover: `codemode.search("rea-android")` then `describe` then `execute`
- overlaps: `rea`

---

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
