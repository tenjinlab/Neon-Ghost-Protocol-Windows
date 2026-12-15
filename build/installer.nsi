; Neon Ghost Protocol - assisted NSIS installer (per-user, choose install dir)
; Build: makensis build/installer.nsi   (expects dist/win-unpacked from electron-builder --dir)
Unicode True
!include "MUI2.nsh"

Name "Neon Ghost Protocol"
OutFile "..\dist\Neon-Ghost-Protocol-Setup-1.0.0.exe"
InstallDir "$LOCALAPPDATA\Programs\Neon Ghost Protocol"
InstallDirRegKey HKCU "Software\Neon Ghost Protocol" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "Neon Ghost Protocol"
VIAddVersionKey "FileDescription" "Neon Ghost Protocol Setup"
VIAddVersionKey "FileVersion" "1.0.0"

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Neon Ghost Protocol.exe"
!define MUI_FINISHPAGE_RUN_TEXT "啟動霓虹幽靈協議"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "TradChinese"
!insertmacro MUI_LANGUAGE "English"

Section "Neon Ghost Protocol" SecMain
  SectionIn RO
  SetOutPath "$INSTDIR"
  File /r "..\dist\win-unpacked\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\Neon Ghost Protocol" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Neon Ghost Protocol" "DisplayName" "Neon Ghost Protocol"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Neon Ghost Protocol" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Neon Ghost Protocol" "DisplayIcon" "$INSTDIR\Neon Ghost Protocol.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Neon Ghost Protocol" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Neon Ghost Protocol" "Publisher" "Tenjin"
  CreateShortcut "$DESKTOP\Neon Ghost Protocol.lnk" "$INSTDIR\Neon Ghost Protocol.exe"
  CreateDirectory "$SMPROGRAMS\Neon Ghost Protocol"
  CreateShortcut "$SMPROGRAMS\Neon Ghost Protocol\Neon Ghost Protocol.lnk" "$INSTDIR\Neon Ghost Protocol.exe"
  CreateShortcut "$SMPROGRAMS\Neon Ghost Protocol\Uninstall.lnk" "$INSTDIR\Uninstall.exe"
SectionEnd

Section "Uninstall"
  ; Save data in %APPDATA%\Neon Ghost Protocol is intentionally preserved.
  RMDir /r "$INSTDIR"
  Delete "$DESKTOP\Neon Ghost Protocol.lnk"
  RMDir /r "$SMPROGRAMS\Neon Ghost Protocol"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Neon Ghost Protocol"
  DeleteRegKey HKCU "Software\Neon Ghost Protocol"
SectionEnd
