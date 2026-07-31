@echo off
setlocal enabledelayedexpansion

REM Set Java path from PyCharm JBR
set "JAVA_HOME=C:\Program Files\JetBrains\PyCharm 2023.2.4\jbr"
set "PATH=!JAVA_HOME!\bin;!PATH!"

REM Go to server directory
cd /d "c:\Users\jahnv\OneDrive\Desktop\skillSwap\server"

echo.
echo ========================================
echo Building SkillSwap Backend with Java...
echo ========================================
echo.

REM Use Maven wrapper if available, otherwise direct compilation
if exist mvnw.cmd (
    call mvnw.cmd clean package -DskipTests
) else (
    REM If Maven is not available, we'll use javac to compile
    echo Maven wrapper not found. Please install Maven or use the wrapper.
    pause
    exit /b 1
)

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo Build successful! Starting backend...
    echo ========================================
    echo.
    
    REM Run the JAR
    java -jar "target\skillswap-server-1.0.0.jar"
) else (
    echo.
    echo Build failed!
    pause
)
