# 5.6.5 launcher hotfix

Reported Windows error: `'1' is not recognized`, `'l.exe' is not recognized`.

Repacked **launcher scripts only**. Legacy BAT had UTF-8 non-BOM, LF line endings and a Chinese-named PowerShell script. New launcher uses ASCII filename `INSTALL.bat`/`RESTORE.bat`, CRLF BAT line endings, ASCII PowerShell filename and a UTF-8 BOM PowerShell script.

Use `INSTALL.bat` and `RESTORE.bat` from a directory containing the matching, version-locked `app.asar`. Installer checks SHA256 and backs up original. The browser-side diagnostic is unchanged.

This is a launcher compatibility fix; it does **not** prove independent Clash subscription works or Windows end-to-end testing was successful.
