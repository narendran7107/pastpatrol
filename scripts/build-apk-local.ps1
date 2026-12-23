# ==============================================================================
# PestPatrol – Local Android APK Builder (Windows PowerShell)
# Downloads portable JDK 21 + Android SDK CLI tools outside OneDrive (with
# automatic HTTP resume) and builds PestPatrol-debug.apk in the workspace root.
# ==============================================================================
$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$clientDir = Join-Path $root "client"
$androidDir = Join-Path $clientDir "android"
$toolsDir = Join-Path $env:USERPROFILE ".pestpatrol-android-tools"
$downloadsDir = Join-Path $toolsDir "downloads"
$jdkDir = Join-Path $toolsDir "jdk21"
$sdkDir = Join-Path $toolsDir "android-sdk"

New-Item -ItemType Directory -Force -Path $downloadsDir, $jdkDir, $sdkDir | Out-Null

function Download-WithResume {
    param(
        [string]$Url,
        [string]$OutFile,
        [int]$MaxRetries = 10
    )
    for ($i = 1; $i -le $MaxRetries; $i++) {
        Write-Host "[$i/$MaxRetries] Downloading $(Split-Path $OutFile -Leaf)..." -ForegroundColor Cyan
        curl.exe -fL -C - --retry 5 --retry-delay 3 -o $OutFile $Url
        if ($LASTEXITCODE -eq 0) { return }
        Write-Warning "Download interrupted (exit $LASTEXITCODE). Resuming in 5 seconds..."
        Start-Sleep -Seconds 5
    }
    throw "Failed to download $Url after $MaxRetries attempts."
}

# 1. Portable JDK 21
$javaExe = Get-ChildItem -Path $jdkDir -Recurse -Filter "java.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $javaExe) {
    $jdkZip = Join-Path $downloadsDir "microsoft-jdk-21.zip"
    Download-WithResume -Url "https://aka.ms/download-jdk/microsoft-jdk-21-windows-x64.zip" -OutFile $jdkZip
    Write-Host "Extracting JDK 21..." -ForegroundColor Cyan
    Expand-Archive -Path $jdkZip -DestinationPath $jdkDir -Force
    $javaExe = Get-ChildItem -Path $jdkDir -Recurse -Filter "java.exe" | Select-Object -First 1
}
$env:JAVA_HOME = Split-Path (Split-Path $javaExe.FullName -Parent) -Parent
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
Write-Host "Using JAVA_HOME=$env:JAVA_HOME" -ForegroundColor Green

# 2. Android SDK Command-Line Tools
$sdkManager = Join-Path $sdkDir "cmdline-tools\latest\bin\sdkmanager.bat"
if (-not (Test-Path $sdkManager)) {
    $sdkZip = Join-Path $downloadsDir "cmdline-tools.zip"
    Download-WithResume -Url "https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip" -OutFile $sdkZip
    Write-Host "Extracting Android Command-Line Tools..." -ForegroundColor Cyan
    $tempExtract = Join-Path $toolsDir "cmdline-temp"
    if (Test-Path $tempExtract) { Remove-Item -Recurse -Force $tempExtract }
    Expand-Archive -Path $sdkZip -DestinationPath $tempExtract -Force
    $targetLatest = Join-Path $sdkDir "cmdline-tools\latest"
    New-Item -ItemType Directory -Force -Path (Split-Path $targetLatest -Parent) | Out-Null
    if (Test-Path $targetLatest) { Remove-Item -Recurse -Force $targetLatest }
    Move-Item -Path (Join-Path $tempExtract "cmdline-tools") -Destination $targetLatest
    Remove-Item -Recurse -Force $tempExtract
}

$env:ANDROID_HOME = $sdkDir
$env:ANDROID_SDK_ROOT = $sdkDir

# 3. Install SDK Platform 35 & Build Tools 35.0.0
Write-Host "Installing Android SDK packages (API 35)..." -ForegroundColor Cyan
$yes = ("y`n" * 20)
$yes | & $sdkManager --sdk_root=$sdkDir --licenses | Out-Null
& $sdkManager --sdk_root=$sdkDir "platform-tools" "platforms;android-35" "build-tools;35.0.0"

# 4. Write local.properties for Gradle
$escapedSdk = $sdkDir.Replace("\", "\\")
Set-Content -Path (Join-Path $androidDir "local.properties") -Value "sdk.dir=$escapedSdk" -Encoding ASCII

# 5. Build React app & sync Capacitor
Write-Host "Building React production bundle..." -ForegroundColor Cyan
npm.cmd run build --prefix $clientDir
if ($LASTEXITCODE -ne 0) { throw "Client build failed." }

Push-Location $clientDir
try {
    npx.cmd cap sync android
    if ($LASTEXITCODE -ne 0) { throw "Capacitor sync failed." }
} finally {
    Pop-Location
}

# 6. Build APK with Gradle
Write-Host "Compiling Debug APK with Gradle..." -ForegroundColor Cyan
Push-Location $androidDir
try {
    .\gradlew.bat assembleDebug --no-daemon
    if ($LASTEXITCODE -ne 0) { throw "Gradle build failed." }
} finally {
    Pop-Location
}

$builtApk = Join-Path $androidDir "app\build\outputs\apk\debug\app-debug.apk"
$outputApk = Join-Path $root "PestPatrol-debug.apk"
Copy-Item -Path $builtApk -Destination $outputApk -Force

$sizeMB = [math]::Round((Get-Item $outputApk).Length / 1MB, 2)
Write-Host ""
Write-Host "SUCCESS! APK created at:" -ForegroundColor Green
Write-Host "  $outputApk ($sizeMB MB)" -ForegroundColor Yellow
