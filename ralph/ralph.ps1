# Autonomous Ralph Loop (Windows PowerShell)
param(
  [int]$MaxIterations = 15
)

$ErrorActionPreference = "Stop"
$PrdPath = Join-Path $PSScriptRoot "prd.json"
$ProgressPath = Join-Path $PSScriptRoot "progress.txt"

if (-not (Test-Path $PrdPath)) {
  Write-Error "Missing $PrdPath"
  exit 1
}

Write-Host "=== Starting Ralph Loop (Max Iterations: $MaxIterations) ===" -ForegroundColor Cyan

for ($i = 1; $i -le $MaxIterations; $i++) {
  $prd = Get-Content $PrdPath -Raw | ConvertFrom-Json
  $pending = @($prd.stories | Where-Object { -not $_.passes } | Sort-Object priority)

  if ($pending.Count -eq 0) {
    Write-Host "`nAll stories in ralph/prd.json pass! Exiting cleanly." -ForegroundColor Green
    exit 0
  }

  $story = $pending[0]
  Write-Host "`n--- Iteration $i/$MaxIterations | Story $($story.id): $($story.title) ---" -ForegroundColor Yellow

  # Run verification commands
  $allPassed = $true
  foreach ($cmd in $story.verificationCommands) {
    Write-Host "Running: $cmd" -ForegroundColor DarkGray
    Invoke-Expression $cmd
    if ($LASTEXITCODE -ne 0) {
      $allPassed = $false
      Write-Warning "Command failed: $cmd"
      break
    }
  }

  # Optional CodeRabbit CLI check if installed
  if ($allPassed -and (Get-Command coderabbit -ErrorAction SilentlyContinue)) {
    Write-Host "Running CodeRabbit review..." -ForegroundColor DarkGray
    coderabbit review --plain
  }

  if ($allPassed) {
    $timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
    Add-Content -Path $ProgressPath -Value "[$timestamp] PASSED $($story.id): $($story.title)"

    foreach ($s in $prd.stories) {
      if ($s.id -eq $story.id) { $s.passes = $true }
    }
    $prd | ConvertTo-Json -Depth 10 | Set-Content -Path $PrdPath -Encoding UTF8

    git add .
    git commit -m "ralph($($story.id)): $($story.title)" | Out-Null
    Write-Host "Story $($story.id) marked passes=true and committed." -ForegroundColor Green
  } else {
    $timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
    Add-Content -Path $ProgressPath -Value "[$timestamp] FAILED $($story.id): verification command exited non-zero"
    Write-Warning "Iteration $i did not pass verification. Fix issues and re-run."
    exit 1
  }
}

Write-Warning "Reached MaxIterations ($MaxIterations) with pending stories remaining."
exit 1
