# Script reproducible de descarga y extracción de referencias — CircuitForge
$ErrorActionPreference = "Continue"
$Orig = "circuit-forge-branding/referencias/pinterest/originales"
$Frames = "circuit-forge-branding/referencias/pinterest/frames"

New-Item -ItemType Directory -Force -Path $Orig, $Frames | Out-Null

$urls = @(
  @{ Tag = "REF-01"; Url = "https://pin.it/xEQ0pmIrG" },
  @{ Tag = "REF-02"; Url = "https://pin.it/7ztE26td6" },
  @{ Tag = "REF-03"; Url = "https://pin.it/1Owl4Goj4" }
)

foreach ($item in $urls) {
  Write-Host "Descargando $($item.Tag) ($($item.Url))..."
  yt-dlp --write-info-json --write-thumbnail -P $Orig -o "$($item.Tag)-%(id)s.%(ext)s" $item.Url
  if ($LASTEXITCODE -ne 0) {
    Write-Host "yt-dlp sin video para $($item.Tag); reintentando descarga de imagen y paleta..."
  }
}

# Descarga de pines que son imagen y extracción de paletas dominantes
python circuit-forge-branding/scripts/fetch_pinterest_images_and_palettes.py

# Extracción de frames a 2 fps para cualquier video descargado
Get-ChildItem $Orig -Filter "*.mp4" | ForEach-Object {
  $prefix = ($_.BaseName -split "-")[0..1] -join "-"
  ffmpeg -y -i $_.FullName -vf fps=2 "$Frames/$prefix-frame-%03d.png"
}
