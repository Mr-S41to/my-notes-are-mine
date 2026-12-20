Add-Type -AssemblyName System.Drawing
$destination = $PSScriptRoot

function New-ColorBrush([string]$hex) {
  return [System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($hex))
}

function New-RoundedPath([single]$x, [single]$y, [single]$w, [single]$h, [single]$r) {
  $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
  $d = 2 * $r
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-NoteMark($graphics, [single]$x, [single]$y, [single]$scale) {
  $state = $graphics.Save()
  $graphics.TranslateTransform($x, $y)
  $graphics.ScaleTransform($scale, $scale)
  $paper = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.PointF]::new(20, 42), [System.Drawing.PointF]::new(225, 294),
    [System.Drawing.ColorTranslator]::FromHtml('#FFFFFF'), [System.Drawing.ColorTranslator]::FromHtml('#BFCDF4'))
  $accent = [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.PointF]::new(58, 18), [System.Drawing.PointF]::new(266, 270),
    [System.Drawing.ColorTranslator]::FromHtml('#69B7FF'), [System.Drawing.ColorTranslator]::FromHtml('#2463D9'))
  $ink = New-ColorBrush '#353C83'
  $shadow = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(65, 5, 12, 42))
  try {
    $back = New-RoundedPath 58 18 208 252 26
    $front = New-RoundedPath 22 42 208 252 26
    $backShadow = New-RoundedPath 63 27 208 252 26
    $frontShadow = New-RoundedPath 27 50 208 252 26
    $graphics.FillPath($shadow, $backShadow)
    $graphics.FillPath($accent, $back)
    $graphics.FillPath($shadow, $frontShadow)
    $graphics.FillPath($paper, $front)
    $back.Dispose(); $front.Dispose(); $backShadow.Dispose(); $frontShadow.Dispose()
    foreach ($line in @(@(58, 105, 135, 12), @(58, 145, 135, 12), @(58, 185, 88, 12))) {
      $rule = New-RoundedPath $line[0] $line[1] $line[2] $line[3] 6
      $graphics.FillPath($ink, $rule)
      $rule.Dispose()
    }
  } finally {
    $paper.Dispose(); $accent.Dispose(); $ink.Dispose(); $shadow.Dispose()
    $graphics.Restore($state)
  }
}

function New-Canvas([int]$width, [int]$height) {
  $bitmap = [System.Drawing.Bitmap]::new($width, $height)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#151A3B'))
  return @{ Bitmap = $bitmap; Graphics = $graphics }
}

$icon = New-Canvas 1024 1024
Draw-NoteMark $icon.Graphics 270 225 1.85
$icon.Bitmap.Save((Join-Path $destination 'icon-draft.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$icon.Graphics.Dispose(); $icon.Bitmap.Dispose()

$splash = New-Canvas 1080 1920
Draw-NoteMark $splash.Graphics 365 655 1.3
$font = [System.Drawing.Font]::new('Segoe UI', 62, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$textBrush = New-ColorBrush '#F3F5FF'
$format = [System.Drawing.StringFormat]::new()
$format.Alignment = [System.Drawing.StringAlignment]::Center
$rect = [System.Drawing.RectangleF]::new(0, 1100, 1080, 120)
$splash.Graphics.DrawString('My Notes are Mine', $font, $textBrush, $rect, $format)
$splash.Bitmap.Save((Join-Path $destination 'splash-draft.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$font.Dispose(); $textBrush.Dispose(); $format.Dispose()
$splash.Graphics.Dispose(); $splash.Bitmap.Dispose()

function New-TransparentCanvas([int]$width, [int]$height) {
  $bitmap = [System.Drawing.Bitmap]::new($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  return @{ Bitmap = $bitmap; Graphics = $graphics }
}

$adaptive = New-TransparentCanvas 1024 1024
Draw-NoteMark $adaptive.Graphics 270 225 1.85
$adaptive.Bitmap.Save((Join-Path $destination 'adaptive-foreground.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$adaptive.Graphics.Dispose(); $adaptive.Bitmap.Dispose()

$nativeSplash = New-TransparentCanvas 1024 1024
Draw-NoteMark $nativeSplash.Graphics 385 280 0.95
$font = [System.Drawing.Font]::new('Segoe UI', 44, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$textBrush = New-ColorBrush '#F3F5FF'
$format = [System.Drawing.StringFormat]::new()
$format.Alignment = [System.Drawing.StringAlignment]::Center
$rect = [System.Drawing.RectangleF]::new(0, 595, 1024, 80)
$nativeSplash.Graphics.DrawString('My Notes are Mine', $font, $textBrush, $rect, $format)
$nativeSplash.Bitmap.Save((Join-Path $destination 'native-splash.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$font.Dispose(); $textBrush.Dispose(); $format.Dispose()
$nativeSplash.Graphics.Dispose(); $nativeSplash.Bitmap.Dispose()

$mono = New-TransparentCanvas 1024 1024
$white = New-ColorBrush '#FFFFFF'
$mono.Graphics.TranslateTransform(270, 225)
$mono.Graphics.ScaleTransform(1.85, 1.85)
$front = New-RoundedPath 22 42 208 252 26
$back = New-RoundedPath 58 18 208 252 26
$mono.Graphics.FillPath($white, $back)
$mono.Graphics.FillPath($white, $front)
$mono.Graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
$clear = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::Transparent)
foreach ($line in @(@(58, 105, 135, 12), @(58, 145, 135, 12), @(58, 185, 88, 12))) {
  $rule = New-RoundedPath $line[0] $line[1] $line[2] $line[3] 6
  $mono.Graphics.FillPath($clear, $rule)
  $rule.Dispose()
}
$mono.Bitmap.Save((Join-Path $destination 'adaptive-monochrome.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$front.Dispose(); $back.Dispose(); $white.Dispose(); $clear.Dispose()
$mono.Graphics.Dispose(); $mono.Bitmap.Dispose()

$source = [System.Drawing.Image]::FromFile((Join-Path $destination 'icon-draft.png'))
foreach ($dimension in @(64, 256)) {
  $resized = New-TransparentCanvas $dimension $dimension
  $resized.Graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $resized.Graphics.DrawImage($source, 0, 0, $dimension, $dimension)
  $name = if ($dimension -eq 64) { 'favicon-draft.png' } else { 'icon-256.png' }
  $resized.Bitmap.Save((Join-Path $destination $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $resized.Graphics.Dispose(); $resized.Bitmap.Dispose()
}
$source.Dispose()
$png = [System.IO.File]::ReadAllBytes((Join-Path $destination 'icon-256.png'))
$stream = [System.IO.File]::Create((Join-Path $destination 'icon-draft.ico'))
$writer = [System.IO.BinaryWriter]::new($stream)
$writer.Write([uint16]0); $writer.Write([uint16]1); $writer.Write([uint16]1)
$writer.Write([byte]0); $writer.Write([byte]0); $writer.Write([byte]0); $writer.Write([byte]0)
$writer.Write([uint16]1); $writer.Write([uint16]32)
$writer.Write([uint32]$png.Length); $writer.Write([uint32]22)
$writer.Write($png); $writer.Dispose(); $stream.Dispose()
