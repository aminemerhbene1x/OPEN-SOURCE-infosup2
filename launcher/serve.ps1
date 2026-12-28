# serve.ps1 - a tiny local web server for this site, so the PhotoCraft demo can run.
# Browsers refuse WebAssembly and JavaScript modules on pages opened as files (file://),
# so the site has to be served over http://. This needs nothing installed: it runs on the
# Windows PowerShell 5.1 that ships with Windows 10 and 11. Started by "Start site.bat".
# It only listens on this computer (127.0.0.1); close the window to stop it.

$ErrorActionPreference = 'Stop'
$Root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$RootPrefix = $Root.TrimEnd('\') + '\'

$Types = @{
  '.html' = 'text/html; charset=utf-8';   '.htm'  = 'text/html; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'; '.mjs' = 'text/javascript; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8';    '.json' = 'application/json; charset=utf-8'
  '.wasm' = 'application/wasm';           '.txt'  = 'text/plain; charset=utf-8'
  '.md'   = 'text/plain; charset=utf-8';  '.webmanifest' = 'application/manifest+json'
  '.svg'  = 'image/svg+xml';  '.png' = 'image/png';  '.jpg' = 'image/jpeg';  '.jpeg' = 'image/jpeg'
  '.gif'  = 'image/gif';      '.webp' = 'image/webp'; '.ico' = 'image/x-icon'
  '.woff' = 'font/woff';      '.woff2' = 'font/woff2'; '.ttf' = 'font/ttf'; '.otf' = 'font/otf'
  '.eot'  = 'application/vnd.ms-fontobject'
  '.mp3'  = 'audio/mpeg';     '.ogg' = 'audio/ogg';   '.wav' = 'audio/wav'
}

# First free port from 8080 to 8099, on the loopback address only (no firewall prompt, no admin rights).
$Listener = $null
foreach ($p in 8080..8099) {
  try {
    $l = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $p)
    $l.Start()
    $Listener = $l; $Port = $p; break
  } catch { }
}
if (-not $Listener) { Write-Host 'Could not find a free port between 8080 and 8099.' -ForegroundColor Red; exit 1 }

function Send-Head($stream, [int]$code, [string]$reason, [string]$type, [long]$length, [string]$extra) {
  $h = "HTTP/1.1 $code $reason`r`nContent-Type: $type`r`nContent-Length: $length`r`n" +
       "Cache-Control: no-cache`r`nX-Content-Type-Options: nosniff`r`nConnection: close`r`n$extra`r`n"
  $bytes = [System.Text.Encoding]::ASCII.GetBytes($h)
  $stream.Write($bytes, 0, $bytes.Length)
}

function Send-Text($stream, [int]$code, [string]$reason, [string]$text, [string]$extra) {
  $body = [System.Text.Encoding]::UTF8.GetBytes($text)
  Send-Head $stream $code $reason 'text/plain; charset=utf-8' $body.Length $extra
  $stream.Write($body, 0, $body.Length)
}

function Serve-Client($client) {
  # Browsers open spare connections and may never use them; don't let one block everyone else.
  if (-not $client.Client.Poll(1000000, [System.Net.Sockets.SelectMode]::SelectRead)) { return }   # 1 s
  $client.ReceiveTimeout = 2000
  $client.SendTimeout = 30000
  $stream = $client.GetStream()
  $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 8192, $true)
  $requestLine = $reader.ReadLine()
  if ([string]::IsNullOrEmpty($requestLine)) { return }
  while ($true) { $line = $reader.ReadLine(); if ([string]::IsNullOrEmpty($line)) { break } }   # skip headers

  $parts = $requestLine.Split(' ')
  if ($parts.Length -lt 2) { Send-Text $stream 400 'Bad Request' 'Bad request' ''; return }
  $method = $parts[0]
  if ($method -ne 'GET' -and $method -ne 'HEAD') { Send-Text $stream 405 'Method Not Allowed' 'Only GET and HEAD' 'Allow: GET, HEAD'; return }

  $urlPath = [System.Uri]::UnescapeDataString(($parts[1] -split '[?#]')[0])
  if ($urlPath.EndsWith('/')) { $urlPath += 'index.html' }
  $relative = $urlPath.TrimStart('/').Replace('/', '\')
  $full = [System.IO.Path]::GetFullPath((Join-Path $Root $relative))

  if (-not $full.StartsWith($RootPrefix, [System.StringComparison]::OrdinalIgnoreCase) -and $full -ne $Root) {
    Send-Text $stream 403 'Forbidden' 'Forbidden' ''; return
  }
  if (Test-Path -LiteralPath $full -PathType Container) {
    Send-Text $stream 301 'Moved Permanently' 'Moved' ("Location: " + $urlPath + "/`r`n"); return
  }
  if (-not (Test-Path -LiteralPath $full -PathType Leaf)) {
    Send-Text $stream 404 'Not Found' 'Not found' ''; return
  }

  $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
  $type = $Types[$ext]; if (-not $type) { $type = 'application/octet-stream' }   # PhotoCraft's .part-* files must stay as-is
  $file = [System.IO.File]::OpenRead($full)
  try {
    Send-Head $stream 200 'OK' $type $file.Length ''
    if ($method -eq 'GET') { $file.CopyTo($stream, 65536) }
  } finally { $file.Dispose() }
}

$url = "http://localhost:$Port/"
Write-Host ''
Write-Host "  The site is running at $url" -ForegroundColor Green
Write-Host '  Keep this window open while you use it. Close it to stop.'
Write-Host ''
Start-Process ($url + 'index.html')

try {
  while ($true) {
    $client = $Listener.AcceptTcpClient()
    try { Serve-Client $client } catch { } finally { $client.Close() }
  }
} finally {
  $Listener.Stop()
}
