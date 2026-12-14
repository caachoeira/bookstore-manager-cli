Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
projectDir = fso.GetParentFolderName(scriptDir)

' Inicia o servidor Node (API + React compilado) em segundo plano sem janela de terminal
WshShell.CurrentDirectory = projectDir
WshShell.Run "cmd /c node dist\api\server.js", 0, False

' Aguarda 2 segundos para o servidor subir e abre em modo janela de aplicativo
WScript.Sleep 2000

edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"

If fso.FileExists(edgePath) Then
  WshShell.Run """" & edgePath & """ --app=http://localhost:3333", 1, False
ElseIf fso.FileExists(chromePath) Then
  WshShell.Run """" & chromePath & """ --app=http://localhost:3333", 1, False
Else
  WshShell.Run "http://localhost:3333", 1, False
End If
