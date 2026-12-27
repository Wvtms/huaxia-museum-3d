@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul 2>&1
title 华夏历史三维数字博物馆 V32.0 - 本地启动器
cd /d "%~dp0"

if not exist "index.html" (
  echo [错误] 未在当前目录找到 index.html，请确认已完整解压压缩包后再运行。
  pause
  exit /b 1
)

set "PORT=8765"
:FIND_PORT
netstat -ano 2>nul | findstr /R /C:":!PORT! .*LISTENING" >nul
if not errorlevel 1 (
  set /a PORT+=1
  if !PORT! GTR 8799 (
    echo [错误] 端口 8765-8799 均被占用，请关闭其他本地服务后重试。
    pause
    exit /b 1
  )
  goto FIND_PORT
)

set "URL=http://127.0.0.1:!PORT!/index.html"
echo ========================================================
echo   华夏历史三维数字博物馆 V32.0 · 九州踏云 · 百工入画终极典藏版
echo   本机访问地址: !URL!
echo   平板/手机同Wi-Fi访问: 用 ipconfig 查看 IPv4 后打开 http://电脑IP:!PORT!/index.html
echo   提示: 浏览期间请保持本窗口开启，关闭窗口即停止服务
echo ========================================================

rem 优先检测可用的 Python 3（自动避开 Windows Store 伪装存根）
py -3 -c "import http.server" >nul 2>&1
if not errorlevel 1 (
  echo [引擎] 使用 Python 3 (py -3) 启动本地静态服务...
  start "" /b cmd /c "timeout /t 2 /nobreak >nul && start "" "!URL!""
  py -3 -m http.server !PORT! --bind 0.0.0.0
  goto END
)

python -c "import http.server" >nul 2>&1
if not errorlevel 1 (
  echo [引擎] 使用 Python 3 (python) 启动本地静态服务...
  start "" /b cmd /c "timeout /t 2 /nobreak >nul && start "" "!URL!""
  python -m http.server !PORT! --bind 0.0.0.0
  goto END
)

rem 次选检测 Node.js 内置静态服务（零依赖、自动匹配 ESM JS MIME）
where node >nul 2>&1
if not errorlevel 1 (
  echo [引擎] 使用 Node.js 启动本地静态服务...
  start "" /b cmd /c "timeout /t 2 /nobreak >nul && start "" "!URL!""
  node -e "const http=require('http'),fs=require('fs'),path=require('path');const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript;charset=utf-8','.mjs':'application/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.json':'application/json;charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.wav':'audio/wav','.woff2':'font/woff2'};const root=process.cwd();http.createServer((req,res)=>{let u=decodeURIComponent((req.url||'/').split('?')[0]);if(u==='/')u='/index.html';const fp=path.normalize(path.join(root,u));if(!fp.startsWith(root)||!fs.existsSync(fp)||fs.statSync(fp).isDirectory()){res.writeHead(404);res.end('Not Found');return;}const ext=path.extname(fp).toLowerCase();res.writeHead(200,{'Content-Type':mime[ext]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(fp).pipe(res);}).listen(Number(process.argv[1]),'0.0.0.0',()=>console.log('Ready on http://127.0.0.1:'+process.argv[1]));" !PORT!
  goto END
)

rem 兜底方案：Windows 系统自带 PowerShell HttpListener（无需安装任何环境）
echo [引擎] 未检测到 Python/Node，自动启用 Windows 内置 PowerShell 本地服务...
start "" /b cmd /c "timeout /t 2 /nobreak >nul && start "" "!URL!""
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$port = !PORT!; $root = (Get-Location).Path; ^
   $mime = @{ '.html'='text/html; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.mjs'='application/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json; charset=utf-8'; '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml'; '.wav'='audio/wav'; '.ico'='image/x-icon' }; ^
   $listener = New-Object System.Net.HttpListener; ^
   $listener.Prefixes.Add('http://127.0.0.1:' + $port + '/'); ^
   $listener.Start(); ^
   Write-Host ('PowerShell 服务已就绪: http://127.0.0.1:' + $port + '/index.html'); ^
   try { while ($listener.IsListening) { ^
     $ctx = $listener.GetContext(); ^
     $rel = [System.Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/')); ^
     if ([string]::IsNullOrEmpty($rel)) { $rel = 'index.html'; } ^
     $full = [System.IO.Path]::GetFullPath((Join-Path $root $rel)); ^
     if ($full.StartsWith($root) -and (Test-Path $full -PathType Leaf)) { ^
       $ext = [System.IO.Path]::GetExtension($full).ToLower(); ^
       $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }; ^
       $bytes = [System.IO.File]::ReadAllBytes($full); ^
       $ctx.Response.ContentLength64 = $bytes.Length; ^
       $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length); ^
     } else { $ctx.Response.StatusCode = 404; } ^
     $ctx.Response.Close(); ^
   } } finally { $listener.Stop(); }"

:END
echo.
echo 服务已退出。如遇异常请截图反馈。
pause
