Unicode true
Name "Red UI GPUI Pilot"
OutFile "${InstallerExe}"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Red UI GPUI Pilot"
InstallDirRegKey HKCU "Software\RedDB\Red UI GPUI Pilot" "InstallDir"
SetCompressor /SOLID lzma

!include "MUI2.nsh"
!define MUI_ICON "..\..\desktop\src-tauri\icons\icon.ico"
!define MUI_UNICON "..\..\desktop\src-tauri\icons\icon.ico"
!define PROTOCOL "Software\Classes\red-ui-gpui-pilot"
!define UNINSTALL_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\RedUIGpuiPilot"

!insertmacro MUI_PAGE_LICENSE "..\..\..\LICENSE"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Install"
    SetShellVarContext current
    SetOutPath "$INSTDIR"
    File /oname=reddb-gpui-sql.pending "${DesktopExe}"
    IfFileExists "$INSTDIR\reddb-gpui-sql.exe" 0 replace
    ClearErrors
    Rename "$INSTDIR\reddb-gpui-sql.exe" "$INSTDIR\reddb-gpui-sql.previous"
    IfErrors failed

replace:
    ClearErrors
    Rename "$INSTDIR\reddb-gpui-sql.pending" "$INSTDIR\reddb-gpui-sql.exe"
    IfErrors restore
    Delete "$INSTDIR\reddb-gpui-sql.previous"

    WriteUninstaller "$INSTDIR\Uninstall.exe"
    WriteRegStr HKCU "Software\RedDB\Red UI GPUI Pilot" "InstallDir" "$INSTDIR"
    WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayName" "Red UI GPUI Pilot"
    WriteRegStr HKCU "${UNINSTALL_KEY}" "Publisher" "RedDB"
    WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayVersion" "0.1.0"
    WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayIcon" "$INSTDIR\reddb-gpui-sql.exe"
    WriteRegStr HKCU "${UNINSTALL_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
    WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoModify" 1
    WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoRepair" 1

    WriteRegStr HKCU "${PROTOCOL}" "" "URL:Red UI GPUI Pilot"
    WriteRegStr HKCU "${PROTOCOL}" "URL Protocol" ""
    WriteRegStr HKCU "${PROTOCOL}\shell\open\command" "" '"$INSTDIR\reddb-gpui-sql.exe" --open "%1"'
    CreateShortcut "$SMPROGRAMS\Red UI GPUI Pilot.lnk" "$INSTDIR\reddb-gpui-sql.exe"
    Goto complete

restore:
    Rename "$INSTDIR\reddb-gpui-sql.previous" "$INSTDIR\reddb-gpui-sql.exe"
failed:
    Delete "$INSTDIR\reddb-gpui-sql.pending"
    SetErrorLevel 1
    IfSilent +2
    MessageBox MB_OK|MB_ICONSTOP "Close Red UI GPUI Pilot and run setup again."
    Abort
complete:
SectionEnd

Section "Uninstall"
    SetShellVarContext current
    IfFileExists "$INSTDIR\reddb-gpui-sql.exe" 0 remove
    ClearErrors
    Delete "$INSTDIR\reddb-gpui-sql.exe"
    IfErrors 0 remove
    SetErrorLevel 1
    IfSilent +2
    MessageBox MB_OK|MB_ICONSTOP "Close Red UI GPUI Pilot and run uninstall again."
    Abort

remove:
    Delete "$SMPROGRAMS\Red UI GPUI Pilot.lnk"
    DeleteRegKey HKCU "${PROTOCOL}"
    DeleteRegKey HKCU "${UNINSTALL_KEY}"
    DeleteRegValue HKCU "Software\RedDB\Red UI GPUI Pilot" "InstallDir"
    DeleteRegKey /ifempty HKCU "Software\RedDB\Red UI GPUI Pilot"
    Delete "$INSTDIR\Uninstall.exe"
    RMDir "$INSTDIR"
SectionEnd
