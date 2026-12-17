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
  # Remaining animals
  @{ p = "animals/bird"; t = "European robin" },
  @{ p = "animals/frog"; t = "Frog" },
  @{ p = "animals/monkey"; t = "Rhesus macaque" },
  @{ p = "animals/bee"; t = "Western honey bee" },
  @{ p = "animals/fish"; t = "Goldfish" },
  @{ p = "animals/camel"; t = "Dromedary" },

  # Menu foods (Egyptian & kids favorites)
  @{ p = "food/egg"; t = "Boiled egg" },
  @{ p = "food/omelette"; t = "Omelette" },
  @{ p = "food/pancake"; t = "Pancake" },
  @{ p = "food/white_cheese"; t = "Feta" },
  @{ p = "food/triangle_cheese"; t = "Processed cheese" },
  @{ p = "food/toast"; t = "Toast (food)" },
  @{ p = "food/jam"; t = "Fruit preserves" },
  @{ p = "food/yoghurt"; t = "Yogurt" },
  @{ p = "food/honey"; t = "Honey" },
  @{ p = "food/rice"; t = "Cooked rice" },
  @{ p = "food/molokhia"; t = "Mulukhiyah" },
  @{ p = "food/peas"; t = "Pea" },
  @{ p = "food/pasta"; t = "Spaghetti" },
  @{ p = "food/koshary"; t = "Koshary" },
  @{ p = "food/potato"; t = "French fries" },
  @{ p = "food/chicken"; t = "Roast chicken" },
  @{ p = "food/soup"; t = "Chicken soup" },
  @{ p = "food/cheese_sandwich"; t = "Cheese sandwich" },
  @{ p = "food/milk"; t = "Milk" },
  @{ p = "food/fruit"; t = "Fruit salad" },
  @{ p = "food/biscuit"; t = "Biscuit" },
  @{ p = "food/cornflakes"; t = "Corn flakes" },
  @{ p = "food/banana"; t = "Banana" },
  @{ p = "food/cake"; t = "Chocolate cake" },
  @{ p = "food/chocolate"; t = "Chocolate" },
  @{ p = "food/icecream"; t = "Ice cream" },
  @{ p = "food/mehalabeya"; t = "Muhallebi" },
  @{ p = "food/rice_pudding"; t = "Rice pudding" },

  # Fruits, vehicles & objects
  @{ p = "objects/apple"; t = "Apple" },
  @{ p = "objects/banana"; t = "Banana" },
  @{ p = "objects/strawberry"; t = "Strawberry" },
  @{ p = "objects/grapes"; t = "Grape" },
  @{ p = "objects/watermelon"; t = "Watermelon" },
  @{ p = "objects/orange"; t = "Orange (fruit)" },
  @{ p = "objects/car"; t = "Fiat 500 (2007)" },
  @{ p = "objects/bus"; t = "School bus" },
  @{ p = "objects/bicycle"; t = "Bicycle" },
  @{ p = "objects/airplane"; t = "Airliner" },
  @{ p = "objects/train"; t = "Passenger train" },
  @{ p = "objects/ship"; t = "Sailboat" },
  @{ p = "objects/balloon"; t = "Toy balloon" },
  @{ p = "objects/flower"; t = "Common sunflower" },
  @{ p = "objects/teddy"; t = "Teddy bear" },
  @{ p = "objects/ball"; t = "Ball (association football)" },
  @{ p = "objects/book"; t = "Book" },
  @{ p = "objects/shoe"; t = "Sneakers" },
  @{ p = "objects/cup"; t = "Drinking glass" },
  @{ p = "objects/spoon"; t = "Spoon" },
  @{ p = "objects/chair"; t = "Chair" },
  @{ p = "objects/pencil"; t = "Pencil" },
  @{ p = "objects/backpack"; t = "Backpack" },
  @{ p = "objects/toothbrush"; t = "Toothbrush" },
  @{ p = "objects/bed"; t = "Bed" },
  @{ p = "objects/soap"; t = "Soap" },
  @{ p = "objects/tree"; t = "Oak" },
  @{ p = "objects/house"; t = "House" },
  @{ p = "objects/sea"; t = "Ocean" },
  @{ p = "objects/tshirt"; t = "T-shirt" },
  @{ p = "objects/pants"; t = "Jeans" },
  @{ p = "objects/socks"; t = "Sock" },
  @{ p = "objects/cap"; t = "Baseball cap" },
  @{ p = "objects/jacket"; t = "Jacket" },

  # Professions (الوظائف والمهن)
  @{ p = "jobs/doctor"; t = "Physician" },
  @{ p = "jobs/firefighter"; t = "Firefighter" },
  @{ p = "jobs/police"; t = "Police officer" },
  @{ p = "jobs/teacher"; t = "Teacher" },
  @{ p = "jobs/chef"; t = "Chef" },
  @{ p = "jobs/pilot"; t = "Aircraft pilot" },
  @{ p = "jobs/engineer"; t = "Civil engineer" },
  @{ p = "jobs/farmer"; t = "Farmer" },
  @{ p = "jobs/baker"; t = "Baker" },
  @{ p = "jobs/astronaut"; t = "Astronaut" },

  # Weather (الطقس)
  @{ p = "weather/sunny"; t = "Sun" },
  @{ p = "weather/rainy"; t = "Rain" },
  @{ p = "weather/snowy"; t = "Snow" },
  @{ p = "weather/rainbow"; t = "Rainbow" }
)

# Filter out existing
$todo = @()
foreach ($it in $items) {
  $outPath = Join-Path $root "$($it.p).jpg"
  if (Test-Path $outPath) {
    Write-Output "SKIP $($it.p)"
  } else {
    $todo += $it
  }
}

# Batch query Wikipedia pageimages (40 per batch)
$batchSize = 40
for ($i = 0; $i -lt $todo.Count; $i += $batchSize) {
  $end = [Math]::Min($i + $batchSize - 1, $todo.Count - 1)
  $batch = $todo[$i..$end]
  $titles = ($batch | ForEach-Object { $_.t }) -join "|"
  $api = "https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=520&titles=" + [uri]::EscapeDataString($titles)
  $resp = Invoke-RestMethod -Uri $api -Headers @{ "User-Agent" = $ua } -TimeoutSec 30

  # Build lookup from normalized/redirected title -> thumb url
  $normMap = @{}
  if ($resp.query.normalized) {
    foreach ($n in $resp.query.normalized) { $normMap[$n.from] = $n.to }
  }
  $redirMap = @{}
  if ($resp.query.redirects) {
    foreach ($r in $resp.query.redirects) { $redirMap[$r.from] = $r.to }
  }
  $thumbMap = @{}
  foreach ($p in $resp.query.pages.PSObject.Properties.Value) {
    if ($p.thumbnail -and $p.thumbnail.source) {
      $thumbMap[$p.title] = $p.thumbnail.source
    }
  }

  foreach ($it in $batch) {
    $key = $it.t
    if ($normMap.ContainsKey($key)) { $key = $normMap[$key] }
    if ($redirMap.ContainsKey($key)) { $key = $redirMap[$key] }
    $url = $thumbMap[$key]
    if (!$url) {
      Write-Output "MISS $($it.p) ($($it.t))"
      continue
    }
    $outPath = Join-Path $root "$($it.p).jpg"
    try {
      $wc = New-Object System.Net.WebClient
      $wc.Headers.Add("User-Agent", $ua)
      $bytes = $wc.DownloadData($url)
      Save-SquareJpg $bytes $outPath 420
      Write-Output "OK   $($it.p)"
      Start-Sleep -Milliseconds 350
    } catch {
      Write-Output "ERR  $($it.p) : $($_.Exception.Message)"
    }
  }
}
Write-Output "DONE."
