$JAVA_HOME = "C:\Program Files\JetBrains\PyCharm 2023.2.4\jbr"
$PATH = "$JAVA_HOME\bin;$env:PATH"

# Add Maven from IntelliJ (it bundles Maven)
$MVN_PATH = "C:\Program Files\JetBrains\PyCharm 2023.2.4\plugins\maven\lib\maven"

if (Test-Path "$MVN_PATH\bin\mvn.cmd") {
    $env:PATH = "$MVN_PATH\bin;$PATH"
    Write-Host "Using Maven from PyCharm: $MVN_PATH"
} else {
    Write-Host "Maven not found in PyCharm. Trying system Maven..."
}

# Navigate to server
cd "c:\Users\jahnv\OneDrive\Desktop\skillSwap\server"

Write-Host "========================================"
Write-Host "Building SkillSwap Backend..."
Write-Host "========================================"
Write-Host ""

# Try to build
$env:JAVA_HOME = $JAVA_HOME
mvn clean package -DskipTests -U

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================"
    Write-Host "Build successful! JAR created."
    Write-Host "========================================"
    Write-Host ""
    Write-Host "Starting backend server..."
    Write-Host ""
    
    & "$JAVA_HOME\bin\java.exe" -jar "target\skillswap-server-1.0.0.jar"
} else {
    Write-Host ""
    Write-Host "Build failed with exit code: $LASTEXITCODE"
}
