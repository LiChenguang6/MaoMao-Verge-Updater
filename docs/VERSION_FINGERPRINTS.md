# Installer fingerprints

These SHA256 hashes are of original user-provided Windows NSIS installer files, **not** the installed Electron app.asar.

| Version | Size (bytes) | SHA256 |
|---|---:|---|
| 5.6.0 | 94134976 | `4d142f0f0d8e6b9eb491c5c4c2f91e0ed0264712eb5b1bd8a26842aaea375c01` |
| 5.6.5 | 94213056 | `19211873d8700f60178f39d6223e1db20125d5f685a128c2d81a2cbaeeb60d4b` |

2026-12-15: Received newer installer, but current environment lacks an NSIS extractor and cannot verify the newer app.asar runtime or functional changes. Do not patch by comparing only installer bytes; inspect extracted app.asar and protocol changes first.
