Set WshShell = CreateObject("WScript.Shell")

' 启动服务器
WshShell.Run "cmd /c ""cd /d C:\Users\Jue\Desktop\俱乐部\server && set NODE_ENV=production && node app.js""", 0, False
WScript.Sleep 3000

' 打开浏览器
WshShell.Run "http://localhost:3001"
WshShell.Run "http://localhost:3001/admin"

MsgBox "已启动！" & vbCrLf & vbCrLf & "H5页面：http://localhost:3001" & vbCrLf & "管理后台：http://localhost:3001/admin" & vbCrLf & "密码：admin123", 64, "无畏契约获客系统"
