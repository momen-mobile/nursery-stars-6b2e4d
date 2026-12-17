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

function Batch-Fetch([string]$lang, [array]$items) {
  $uniqueTitles = ($items | ForEach-Object { $_.t } | Select-Object -Unique)
  $thumbMap = @{}
  $normMap = @{}
  $redirMap = @{}
  $titlesParam = $uniqueTitles -join "|"
  $api = "https://$lang.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=520&titles=" + [uri]::EscapeDataString($titlesParam)
  $resp = Invoke-RestMethod -Uri $api -Headers @{ "User-Agent" = $ua } -TimeoutSec 30
  if ($resp.query.normalized) { foreach ($n in $resp.query.normalized) { $normMap[$n.from] = $n.to } }
  if ($resp.query.redirects) { foreach ($r in $resp.query.redirects) { $redirMap[$r.from] = $r.to } }
  foreach ($p in $resp.query.pages.PSObject.Properties.Value) {
    if ($p.thumbnail -and $p.thumbnail.source) { $thumbMap[$p.title] = $p.thumbnail.source }
  }
  $cache = @{}
  foreach ($it in $items) {
    $key = $it.t
    if ($normMap.ContainsKey($key)) { $key = $normMap[$key] }
    if ($redirMap.ContainsKey($key)) { $key = $redirMap[$key] }
    $url = $thumbMap[$key]
    if (!$url) { Write-Output "MISS [$lang] $($it.p) ($($it.t))"; continue }
    try {
      if (!$cache.ContainsKey($url)) {
        $wc = New-Object System.Net.WebClient
        $wc.Headers.Add("User-Agent", $ua)
        $cache[$url] = $wc.DownloadData($url)
        Start-Sleep -Milliseconds 250
      }
      foreach ($p in $it.p) {
        Save-SquareJpg $cache[$url] (Join-Path $root "$p.jpg") 420
        Write-Output "OK   [$lang] $p"
      }
    } catch {
      Write-Output "ERR  [$lang] $($it.p) : $($_.Exception.Message)"
    }
  }
}

# Arabic Wikipedia (authentic Egyptian / Islamic / Arab photos!)
$arItems = @(
  @{ p = @("daily/salah", "daily/salah_2"); t = "سجادة صلاة" },
  @{ p = @("daily/salah_3"); t = "مصحف" },
  @{ p = @("daily/salah_5"); t = "سجود" },
  @{ p = @("daily/wudu", "daily/wudu_1", "daily/wudu_5"); t = "وضوء" },
  @{ p = @("jobs/farmer"); t = "فلاح" },
  @{ p = @("jobs/police"); t = "الشرطة المصرية" },
  @{ p = @("daily/eat_manners", "daily/eat_manners_3", "duas/before_food"); t = "مطبخ مصري" },
  @{ p = @("objects/house", "duas/home_in"); t = "منزل" }
)

# English Wikipedia exact modern photo articles (zero paintings/diagrams!)
$enItems = @(
  @{ p = @("food/pasta"); t = "Spaghetti alla napoletana" },
  @{ p = @("food/peas"); t = "Peas and carrots" },
  @{ p = @("objects/ship"); t = "Yacht" },
  @{ p = @("objects/sea"); t = "Beach" },
  @{ p = @("objects/tree"); t = "Date palm" },
  @{ p = @("objects/bed", "daily/bedtime"); t = "Bedroom" },
  @{ p = @("objects/book", "daily/study_dad"); t = "Picture book" },
  @{ p = @("weather/sunny"); t = "Sunshine" },
  @{ p = @("weather/rainy"); t = "Umbrella" },
  @{ p = @("jobs/doctor"); t = "Pediatrician" },
  @{ p = @("jobs/chef"); t = "Chef's uniform" },
  @{ p = @("jobs/engineer"); t = "Hard hat" },
  @{ p = @("jobs/pilot"); t = "Cockpit" },
  @{ p = @("jobs/teacher"); t = "Kindergarten" },
  @{ p = @("daily/bath_in", "daily/bath_in_1"); t = "Sink" },
  @{ p = @("daily/clothes_away", "daily/clothes_away_1", "daily/clothes_away_3"); t = "Clothes hanger" },
  @{ p = @("daily/clothes_away_2"); t = "Laundry basket" },
  @{ p = @("daily/brush_teeth", "daily/brush_teeth_2"); t = "Toothpaste" },
  @{ p = @("daily/eat_manners_2", "duas/after_food"); t = "Breakfast" },
  @{ p = @("duas/home_out"); t = "Park" }
)

Batch-Fetch "ar" $arItems
Batch-Fetch "en" $enItems
Write-Output "DONE."
