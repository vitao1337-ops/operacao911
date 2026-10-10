@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Instale Node.js 22.12 ou superior e execute este arquivo novamente.
  pause
  exit /b 1
)
if not exist ".env.local" copy /y ".env.example" ".env.local" >nul
if not exist "node_modules" (
  echo Instalando as dependencias da Operacao911...
  call npm ci
  if errorlevel 1 (
    echo A instalacao falhou. Confira a conexao com a internet.
    pause
    exit /b 1
  )
)
echo Abra http://localhost:5173 no seu navegador.
echo Use Ctrl+C para encerrar o servidor.
call npm run dev
