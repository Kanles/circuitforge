# Script de procesamiento de referencias locales y REF-02B — CircuitForge
$ErrorActionPreference = "Continue"
$Orig = "circuit-forge-branding/referencias/pinterest/originales"
$FramesPin = "circuit-forge-branding/referencias/pinterest/frames"
$FramesLoc = "circuit-forge-branding/referencias/locales/frames"

New-Item -ItemType Directory -Force -Path $Orig, $FramesPin, $FramesLoc | Out-Null

# 1. Descargar REF-02B (pin.it/1gQWmS0UQ)
yt-dlp --write-info-json --write-thumbnail -P $Orig -o "REF-02B-%(id)s.%(ext)s" "https://pin.it/1gQWmS0UQ"

# 2. Extraer frames a 2 fps de REF-02B
Get-ChildItem $Orig -Filter "REF-02B-*.mp4" | ForEach-Object {
  ffmpeg -y -i $_.FullName -vf fps=2 "$FramesPin/REF-02B-frame-%03d.png"
}

# 3. Extraer frames a 2 fps de referencias locales
ffmpeg -y -i "referenciasComponentes/Grabar_2026_12_01_13_58_00_244.mp4" -vf fps=2 "$FramesLoc/LOCAL-01-frame-%03d.png"
ffmpeg -y -i "referenciasComponentes/refPagInicio.mp4" -vf fps=2 "$FramesLoc/LOCAL-03-frame-%03d.png"
