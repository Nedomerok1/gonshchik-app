; Установщик «Гонщик» (собирается makensis без wine). Версию передаёт build.sh: -DVERSION=1.290.0
Unicode true
!include "MUI2.nsh"
!ifndef VERSION
  !define VERSION "0.0.0"
!endif
!define APPNAME "Гонщик"
!define EXE "Gonshchik.exe"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Gonshchik"

Name "${APPNAME}"
OutFile "dist\Gonshchik-Setup-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\Gonshchik"
InstallDirRegKey HKCU "Software\Gonshchik" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "Гонщик ${VERSION}"
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "Гонщик"
VIAddVersionKey "FileDescription" "Установщик игры Гонщик"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "Nedomerok"

!define MUI_ICON "build\icon.ico"
!define MUI_UNICON "build\icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Запустить Гонщик"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"

Section "Install"
  ; закрыть запущенную игру перед обновлением
  nsExec::Exec 'taskkill /F /IM ${EXE}'
  Sleep 500
  ; старые файлы программы удаляем (сохранения лежат отдельно в %APPDATA%\Gonshchik и не трогаются)
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  SetOutPath "$INSTDIR"
  File /r "dist\win-unpacked\*.*"
  File "/oname=gonshchik.ico" "build\icon.ico"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$DESKTOP\Гонщик.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\gonshchik.ico" 0
  CreateDirectory "$SMPROGRAMS\Гонщик"
  CreateShortCut "$SMPROGRAMS\Гонщик\Гонщик.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\gonshchik.ico" 0
  CreateShortCut "$SMPROGRAMS\Гонщик\Удалить Гонщик.lnk" "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\Gonshchik" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "Гонщик"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "Nedomerok"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\gonshchik.ico"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM ${EXE}'
  Sleep 500
  Delete "$DESKTOP\Гонщик.lnk"
  RMDir /r "$SMPROGRAMS\Гонщик"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
  DeleteRegKey HKCU "Software\Gonshchik"
  ; сохранения (%APPDATA%\Gonshchik) специально НЕ удаляем
SectionEnd
