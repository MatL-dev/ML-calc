#!/usr/bin/env pwsh
<#
.SYNOPSIS
  API edge-case tests for ML-calc (/api/v1/evaluate and /api/v1/calculate).

.PARAMETER BaseUrl
  API origin (default http://localhost:8081). Use http://localhost:8088 for prod nginx.
#>
param(
  [string]$BaseUrl = $(if ($env:ML_CALC_API) { $env:ML_CALC_API } else { "http://localhost:8081" })
)

$ErrorActionPreference = "Stop"
$fail = 0
$pass = 0

function Write-Case([string]$name, [bool]$ok, [string]$detail = "") {
  if ($ok) {
    $script:pass++
    Write-Host "PASS  $name" -ForegroundColor Green
  } else {
    $script:fail++
    Write-Host "FAIL  $name  $detail" -ForegroundColor Red
  }
}

function Invoke-JsonPost([string]$path, [hashtable]$body) {
  $uri = "$BaseUrl$path"
  $json = $body | ConvertTo-Json -Compress
  try {
    $resp = Invoke-WebRequest -Uri $uri -Method POST -ContentType "application/json" -Body $json -UseBasicParsing
    return @{
      Status = [int]$resp.StatusCode
      Body   = ($resp.Content | ConvertFrom-Json)
      Raw    = $resp.Content
    }
  } catch {
    $ex = $_.Exception
    $status = $null
    $raw = $_.ErrorDetails.Message
    if ($ex.Response) {
      $status = [int]$ex.Response.StatusCode
      if (-not $raw) {
        try {
          $reader = New-Object System.IO.StreamReader($ex.Response.GetResponseStream())
          $raw = $reader.ReadToEnd()
        } catch { }
      }
    }
    $parsed = $null
    if ($raw) {
      try { $parsed = $raw | ConvertFrom-Json } catch { }
    }
    return @{
      Status = $status
      Body   = $parsed
      Raw    = $raw
      Error  = $ex.Message
    }
  }
}

function Expect-Result([string]$name, [string]$expression, [double]$want) {
  $r = Invoke-JsonPost "/api/v1/evaluate" @{ expression = $expression }
  $ok = ($r.Status -eq 200) -and ($null -ne $r.Body.result) -and ([math]::Abs([double]$r.Body.result - $want) -lt 1e-9)
  Write-Case $name $ok "status=$($r.Status) body=$($r.Raw) want=$want"
}

function Expect-Error([string]$name, [string]$expression, [string]$errorSubstring, [int]$status = 400) {
  $r = Invoke-JsonPost "/api/v1/evaluate" @{ expression = $expression }
  $msg = ""
  if ($r.Body -and $r.Body.error) { $msg = [string]$r.Body.error }
  $ok = ($r.Status -eq $status) -and ($msg -match [regex]::Escape($errorSubstring))
  Write-Case $name $ok "status=$($r.Status) body=$($r.Raw) want~=$errorSubstring"
}

Write-Host "ML-calc API edge cases"
Write-Host "BaseUrl: $BaseUrl"
Write-Host ""

# Health
try {
  $h = Invoke-WebRequest -Uri "$BaseUrl/health" -UseBasicParsing
  $ok = ($h.StatusCode -eq 200) -and ($h.Content -match '"ok"')
  Write-Case "GET /health" $ok $h.Content
} catch {
  Write-Case "GET /health" $false $_.Exception.Message
  Write-Host "`nAborting: API not reachable. Start docker compose first." -ForegroundColor Yellow
  exit 1
}

Write-Host "`n-- evaluate happy / edge --"
Expect-Result "precedence 2+3*4" "2+3*4" 14
Expect-Result "parens (2+3)*4" "(2+3)*4" 20
Expect-Result "power 2^8" "2^8" 256
Expect-Result "power right-assoc 2^3^2" "2^3^2" 512
Expect-Result "unary 2*-3" "2*-3" -6
Expect-Result "nested unary -(1+2)" "-(1+2)" -3
Expect-Result "sqrt(16)" "sqrt(16)" 4
Expect-Result "percent 200*50%" "200*50%" 100
Expect-Result "whitespace" " 1 + 2 " 3
Expect-Result "decimal 0.5*4" "0.5*4" 2
Expect-Result "complex (2+3)*4^2" "(2+3)*4^2" 80
Expect-Result "deep parens" "(((1+2)*3)-4)" 5
Expect-Result "unary after paren" "(-2)+5" 3

Write-Host "`n-- evaluate errors --"
Expect-Error "empty expression" "" "expression is required"
Expect-Error "division by zero" "1/0" "division by zero"
Expect-Error "negative sqrt" "sqrt(-1)" "square root of negative number"
Expect-Error "open parens" "(((1+2)" "unexpected"
Expect-Error "extra close paren" "1+2)" "mismatched"
Expect-Error "invalid token" "2&3" "invalid token"

Write-Host "`n-- evaluate validation --"
$rBadJson = Invoke-JsonPost "/api/v1/evaluate" @{ }
# empty expression field
$rMissing = Invoke-JsonPost "/api/v1/evaluate" @{ expression = "   " }
Write-Case "evaluate blank expression" (($rMissing.Status -eq 400) -and ($rMissing.Body.error -match "expression is required")) $rMissing.Raw

Write-Host "`n-- legacy calculate --"
$add = Invoke-JsonPost "/api/v1/calculate" @{ operation = "add"; a = 2; b = 3 }
Write-Case "calculate add" (($add.Status -eq 200) -and ([double]$add.Body.result -eq 5)) $add.Raw

$div0 = Invoke-JsonPost "/api/v1/calculate" @{ operation = "divide"; a = 1; b = 0 }
Write-Case "calculate div0" (($div0.Status -eq 400) -and ($div0.Body.error -match "division by zero")) $div0.Raw

$sqrtNeg = Invoke-JsonPost "/api/v1/calculate" @{ operation = "sqrt"; a = -4 }
Write-Case "calculate sqrt neg" (($sqrtNeg.Status -eq 400) -and ($sqrtNeg.Body.error -match "square root")) $sqrtNeg.Raw

$missB = Invoke-JsonPost "/api/v1/calculate" @{ operation = "add"; a = 1 }
Write-Case "calculate missing b" (($missB.Status -eq 400) -and ($missB.Body.error -match "b is required")) $missB.Raw

Write-Host ""
Write-Host "Passed: $pass  Failed: $fail"
if ($fail -gt 0) { exit 1 }
exit 0
