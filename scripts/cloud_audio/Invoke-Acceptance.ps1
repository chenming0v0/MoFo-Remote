[CmdletBinding()]
param()

. "$PSScriptRoot/Common.ps1"
Assert-HostedAudioEnvironment
. "$PSScriptRoot/Environment.ps1"
. "$PSScriptRoot/Tools.ps1"

$script:AcceptanceStarted = Get-Date
$evidence = Join-Path $env:RUNNER_TEMP 'control2-audio-evidence'
$work = Join-Path $env:RUNNER_TEMP "control2-audio-work-$($env:GITHUB_RUN_ID)-$($env:GITHUB_RUN_ATTEMPT)"
New-Item -ItemType Directory -Path $evidence, $work | Out-Null
$result = [ordered]@{
    schema_version = 1; identity = Get-RunIdentity; status = 'failed'; stage = 'initializing'
    scope = 'github-hosted-windows-vb-cable-wasapi-environment'; media_e2e = 'not-run'
    started_utc = [DateTime]::UtcNow.ToString('o'); finished_utc = $null; error = $null
    vendor_recommends_reboot = $true; reboot_performed = $false
}
Write-JsonFile $result (Join-Path $evidence 'result.json')
function Set-AcceptanceStage([string]$Stage) {
    $result.stage = $Stage
    Write-JsonFile $result (Join-Path $evidence 'result.json')
}
try {
    Copy-Item (Join-Path $PSScriptRoot 'sources.json') $evidence
    $sources = Get-Content (Join-Path $PSScriptRoot 'sources.json') -Raw | ConvertFrom-Json
    $sourceFiles = @(Get-ChildItem -LiteralPath $PSScriptRoot -Recurse -File |
        Where-Object { $_.Extension -in @('.ps1', '.py', '.cs', '.csproj', '.json', '.Config', '.md') } |
        ForEach-Object { [ordered]@{
            path = [IO.Path]::GetRelativePath($PSScriptRoot, $_.FullName).Replace('\', '/')
            sha256 = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        } })
    Write-JsonFile ([ordered]@{identity=Get-RunIdentity; files=$sourceFiles}) (Join-Path $evidence 'source-hashes.json')
    Set-AcceptanceStage 'baseline'
    $before = Save-AudioEnvironment $evidence 'before'
    Set-AcceptanceStage 'analyzer-checks'
    $code = Invoke-LoggedProcess 'python' @('-B', (Join-Path $PSScriptRoot 'check_analyzer.py'),
        (Join-Path $evidence 'analyzer-checks.json')) (Join-Path $evidence 'analyzer-checks') 120
    if ($code -ne 0) { throw "Analyzer rejection checks failed ($code)." }
    Set-AcceptanceStage 'cloud-build'
    $probe = Prepare-AudioProbe $sources.naudio $work $evidence
    Set-AcceptanceStage 'audio-services'
    Start-AudioServices
    $null = Save-AudioEnvironment $evidence 'services-started'
    $code = Invoke-LoggedProcess 'dotnet' @($probe, 'enumerate', $evidence) (Join-Path $evidence 'enumerate-before') 30
    if ($code -ne 0) { throw 'Initial real WASAPI enumeration failed.' }
    Set-AcceptanceStage 'verified-installation'
    Install-VerifiedCable $sources.vb_cable $work $evidence
    Start-AudioServices
    $after = Save-AudioEnvironment $evidence 'after-install'
    if (($after.reboot.component_servicing -and -not $before.reboot.component_servicing) -or
        ($after.reboot.windows_update -and -not $before.reboot.windows_update) -or
        @($after.reboot.pending_file_renames | Where-Object { $_ -notin $before.reboot.pending_file_renames }).Count -gt 0 -or
        @($after.reboot.cable_problem_codes | Where-Object { $_.ConfigManagerErrorCode -eq 14 }).Count -gt 0) {
        throw 'reboot-required: new reboot indicators appeared; this hosted job cannot persist across reboot.'
    }
    $cableDrivers = @($after.signed_drivers | Where-Object { $_.DeviceName -match 'VB-Audio Virtual Cable' })
    if ($cableDrivers.Count -ne 1 -or -not $cableDrivers[0].IsSigned -or
        $cableDrivers[0].DriverVersion -ne '3.5.2.0') {
        throw 'The expected signed VB-CABLE 3.5.2.0 device is not installed.'
    }
    Set-AcceptanceStage 'real-wasapi-recording'
    $code = Invoke-LoggedProcess 'dotnet' @($probe, 'record', $evidence) (Join-Path $evidence 'recording') 120
    if ($code -ne 0) { throw "Real WASAPI recording failed ($code); inspect endpoint/install/reboot evidence." }
    Set-AcceptanceStage 'recording-analysis'
    $code = Invoke-LoggedProcess 'python' @('-B', (Join-Path $PSScriptRoot 'analyze.py'), $evidence) `
        (Join-Path $evidence 'analysis') 90
    if ($code -ne 0) { throw "Recorded nonce challenge failed ($code)." }
    $analysis = Get-Content (Join-Path $evidence 'analysis.json') -Raw | ConvertFrom-Json
    if ($analysis.status -ne 'passed') { throw 'The recording analysis did not pass.' }
    Set-AcceptanceStage 'final-environment'
    $final = Save-AudioEnvironment $evidence 'final'
    if (@($final.services | Where-Object { $_.State -ne 'Running' }).Count -ne 0 -or $final.services.Count -ne 2 -or
        $final.reboot.cable_problem_codes.Count -ne 0) {
        throw 'Audio services or VB-CABLE devices are unhealthy after recording.'
    }
    $result.status = 'passed'
    $result.stage = 'complete'
} catch {
    $result.status = 'failed'
    $result.error = $_.Exception.ToString()
    $_ | Format-List * -Force | Out-String -Width 240 | Set-Content (Join-Path $evidence 'failure.txt')
} finally {
    try { $null = Save-AudioEnvironment $evidence 'exit'; Save-DriverDiagnostics $evidence }
    catch {
        $result.status = 'failed'
        $result.error = "$($result.error)`nFinal environment evidence failed: $($_.Exception.Message)"
    }
    $result.finished_utc = [DateTime]::UtcNow.ToString('o')
    Write-JsonFile $result (Join-Path $evidence 'result.json')
    $files = @(Get-ChildItem -LiteralPath $evidence -Recurse -File | ForEach-Object {
        [ordered]@{
            path = [IO.Path]::GetRelativePath($evidence, $_.FullName).Replace('\', '/')
            size = $_.Length; sha256 = (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
        }
    })
    Write-JsonFile ([ordered]@{identity=Get-RunIdentity; files=$files}) (Join-Path $evidence 'evidence-manifest.json')
    if ($env:GITHUB_STEP_SUMMARY) {
        @"
## Control2 Windows audio environment

Status: **$($result.status)** — stage: $($result.stage)

Git SHA: $env:GITHUB_SHA; run: $env:GITHUB_RUN_ID; attempt: $env:GITHUB_RUN_ATTEMPT.

Inspect result.json, analysis.json, environment snapshots and signature/install logs in the artifact.
Scope: VB-CABLE WASAPI environment. Sunshine/Moonlight media E2E: not-run.
"@ | Add-Content -LiteralPath $env:GITHUB_STEP_SUMMARY
    }
}
if ($result.status -ne 'passed') { throw "Cloud audio acceptance failed at $($result.stage): $($result.error)" }
