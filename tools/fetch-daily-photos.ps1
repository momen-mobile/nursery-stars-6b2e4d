param()
Add-Type -AssemblyName System.Drawing
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$root = "f:\nursery-tamim\app\public\assets\img"
$ua = "NurseryTamimApp/2.0 (https://github.com/momen-mobile/nursery-stars-6b2e4d; kids educational app)"

function Save-SquareJpg([byte[]]$bytes, [string]$outPath, [int]$size = 420) {
  $ms = New-Object System.IO.MemoryStream(,$bytes)
  $img = [System.Drawing.Image]::FromStream($ms)
  $side = [Math]::Min($img.Width, $img.Height)
  $sx = [int](($img.Width - $side) / 2)
  $sy = [int](($img.Height - $side) / 2)
  $res = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($res)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, $size, $size)), (New-Object System.Drawing.Rectangle($sx, $sy, $side, $side)), [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  $img.Dispose()
  $ms.Dispose()
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]83)
  $dir = Split-Path $outPath -Parent
  if (!(Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  $res.Save($outPath, $codec, $ep)
  $res.Dispose()
}

$items = @(
  # 14 Daily Story Covers
  @{ p = "daily/wudu"; t = "Wudu" },
  @{ p = "daily/salah"; t = "Salah" },
  @{ p = "daily/bath_in"; t = "Bathroom" },
  @{ p = "daily/bath_out"; t = "Hand washing" },
  @{ p = "daily/clothes_off"; t = "Children's clothing" },
  @{ p = "daily/clothes_away"; t = "Closet" },
  @{ p = "daily/tidy_mum"; t = "Mother" },
  @{ p = "daily/tidy_dad"; t = "Father" },
  @{ p = "daily/study_dad"; t = "Reading" },
  @{ p = "daily/toys_away"; t = "Toy" },
  @{ p = "daily/brush_teeth"; t = "Toothbrushing" },
  @{ p = "daily/eat_manners"; t = "Meal" },
  @{ p = "daily/bedtime"; t = "Sleep" },
  @{ p = "daily/sharing"; t = "Play (activity)" },

  # Daily Story Steps
  @{ p = "daily/wudu_1"; t = "Mosque" },
  @{ p = "daily/wudu_2"; t = "Hand washing" },
  @{ p = "daily/wudu_3"; t = "Water" },
  @{ p = "daily/wudu_4"; t = "Tap water" },
  @{ p = "daily/wudu_5"; t = "Wudu" },
  @{ p = "daily/wudu_6"; t = "Wudu" },
  @{ p = "daily/wudu_7"; t = "Wudu" },

  @{ p = "daily/salah_1"; t = "Kaaba" },
  @{ p = "daily/salah_2"; t = "Salah" },
  @{ p = "daily/salah_3"; t = "Quran" },
  @{ p = "daily/salah_4"; t = "Ruku" },
  @{ p = "daily/salah_5"; t = "Sujud" },
  @{ p = "daily/salah_6"; t = "Mosque" },

  @{ p = "daily/bath_in_1"; t = "Bathroom" },
  @{ p = "daily/bath_in_2"; t = "Door" },
  @{ p = "daily/bath_in_3"; t = "Toilet" },

  @{ p = "daily/bath_out_1"; t = "Door" },
  @{ p = "daily/bath_out_2"; t = "Hand washing" },
  @{ p = "daily/bath_out_3"; t = "Hand washing" },

  @{ p = "daily/clothes_away_1"; t = "Closet" },
  @{ p = "daily/clothes_away_2"; t = "Laundry" },
  @{ p = "daily/clothes_away_3"; t = "Closet" },

  @{ p = "daily/tidy_mum_2"; t = "Toy" },
  @{ p = "daily/tidy_mum_3"; t = "Hug" },

  @{ p = "daily/tidy_dad_2"; t = "Toy" },
  @{ p = "daily/tidy_dad_3"; t = "Father" },

  @{ p = "daily/study_dad_2"; t = "Desk" },
  @{ p = "daily/study_dad_3"; t = "Crayon" },

  @{ p = "daily/toys_away_2"; t = "Jigsaw puzzle" },
  @{ p = "daily/toys_away_3"; t = "Toy block" },
  @{ p = "daily/toys_away_4"; t = "Nursery (room)" },

  @{ p = "daily/brush_teeth_2"; t = "Toothbrushing" },
  @{ p = "daily/brush_teeth_3"; t = "Smile" },

  @{ p = "daily/eat_manners_1"; t = "Hand washing" },
  @{ p = "daily/eat_manners_2"; t = "Tableware" },
  @{ p = "daily/eat_manners_3"; t = "Meal" },

  @{ p = "daily/bedtime_1"; t = "Pajamas" },
  @{ p = "daily/bedtime_2"; t = "Bedtime story" },
  @{ p = "daily/bedtime_3"; t = "Night sky" },

  @{ p = "daily/sharing_1"; t = "Play (activity)" },
  @{ p = "daily/sharing_2"; t = "Friendship" },
  @{ p = "daily/sharing_3"; t = "Smile" },

  # 8 Duas
  @{ p = "duas/before_food"; t = "Meal" },
  @{ p = "duas/after_food"; t = "Tableware" },
  @{ p = "duas/bath_in"; t = "Door" },
  @{ p = "duas/bath_out"; t = "Hand washing" },
  @{ p = "duas/sleep"; t = "Night sky" },
  @{ p = "duas/wake"; t = "Sunrise" },
  @{ p = "duas/home_in"; t = "House" },
  @{ p = "duas/home_out"; t = "Garden" }
)

# Deduplicate article titles for API query
$uniqueTitles = ($items | ForEach-Object { $_.t } | Select-Object -Unique)
$thumbMap = @{}
$normMap = @{}
$redirMap = @{}

$batchSize = 40
for ($i = 0; $i -lt $uniqueTitles.Count; $i += $batchSize) {
  $end = [Math]::Min($i + $batchSize - 1, $uniqueTitles.Count - 1)
  $batch = $uniqueTitles[$i..$end]
  $titlesParam = $batch -join "|"
  $api = "https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=520&titles=" + [uri]::EscapeDataString($titlesParam)
  $resp = Invoke-RestMethod -Uri $api -Headers @{ "User-Agent" = $ua } -TimeoutSec 30
  if ($resp.query.normalized) {
    foreach ($n in $resp.query.normalized) { $normMap[$n.from] = $n.to }
  }
  if ($resp.query.redirects) {
    foreach ($r in $resp.query.redirects) { $redirMap[$r.from] = $r.to }
  }
  foreach ($p in $resp.query.pages.PSObject.Properties.Value) {
    if ($p.thumbnail -and $p.thumbnail.source) {
      $thumbMap[$p.title] = $p.thumbnail.source
    }
  }
}

# Cache downloaded bytes per URL so shared articles are only downloaded ONCE!
$bytesCache = @{}
$ok = 0; $miss = 0
foreach ($it in $items) {
  $outPath = Join-Path $root "$($it.p).jpg"
  if (Test-Path $outPath) { $ok++; continue }
  $key = $it.t
  if ($normMap.ContainsKey($key)) { $key = $normMap[$key] }
  if ($redirMap.ContainsKey($key)) { $key = $redirMap[$key] }
  $url = $thumbMap[$key]
  if (!$url) {
    Write-Output "MISS $($it.p) ($($it.t))"
    $miss++
    continue
  }
  try {
    if (!$bytesCache.ContainsKey($url)) {
      $wc = New-Object System.Net.WebClient
      $wc.Headers.Add("User-Agent", $ua)
      $bytesCache[$url] = $wc.DownloadData($url)
      Start-Sleep -Milliseconds 250
    }
    Save-SquareJpg $bytesCache[$url] $outPath 420
    Write-Output "OK   $($it.p)"
    $ok++
  } catch {
    Write-Output "ERR  $($it.p) : $($_.Exception.Message)"
    $miss++
  }
}
Write-Output "DONE. OK=$ok MISS=$miss"
