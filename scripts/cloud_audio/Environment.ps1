function Save-AudioEnvironment([string]$Evidence, [string]$Phase) {
    Assert-HostedAudioEnvironment
    $services = @(Get-CimInstance Win32_Service -Filter "Name='AudioEndpointBuilder' OR Name='Audiosrv'" |
        Select-Object Name, State, StartMode, ExitCode, ProcessId)
    $devices = @(Get-CimInstance Win32_PnPEntity -Filter "PNPClass='MEDIA' OR PNPClass='AudioEndpoint'" |
        Select-Object Name, PNPDeviceID, Status, ConfigManagerErrorCode, Service)
    $deviceIds = @($devices | ForEach-Object {
        $property = $_.PSObject.Properties['PNPDeviceID']
        if ($property -and $property.Value) { $property.Value }
    })
    $drivers = if ($deviceIds.Count) {
        @(Get-CimInstance Win32_PnPSignedDriver | Where-Object { $deviceIds -contains $_.DeviceID } |
            Select-Object DeviceName, DeviceID, DriverVersion, DriverProviderName, IsSigned, Signer, InfName)
    } else { @() }
    $pending = Get-ItemProperty -LiteralPath 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager' `
        -Name PendingFileRenameOperations -ErrorAction SilentlyContinue
    $rename = @()
    if ($pending) { $rename = @($pending.PendingFileRenameOperations) }
    $reboot = [ordered]@{
        component_servicing = Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending'
        windows_update = Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired'
        pending_file_renames = $rename
        cable_problem_codes = @($devices | Where-Object { $_.Name -match 'VB-Audio|CABLE' -and $_.ConfigManagerErrorCode -ne 0 })
    }
    $snapshot = [ordered]@{
        identity = Get-RunIdentity; captured_utc = [DateTime]::UtcNow.ToString('o')
        session_id = [Diagnostics.Process]::GetCurrentProcess().SessionId
        user_interactive = [Environment]::UserInteractive
        os_version = [Environment]::OSVersion.VersionString
        image_os = $env:ImageOS; image_version = $env:ImageVersion
        services = $services; devices = $devices; signed_drivers = $drivers; reboot = $reboot
    }
    Write-JsonFile $snapshot (Join-Path $Evidence "environment-$Phase.json")
    return $snapshot
}

function Start-AudioServices {
    Assert-HostedAudioEnvironment
    foreach ($name in @('AudioEndpointBuilder', 'Audiosrv')) {
        Set-Service -Name $name -StartupType Automatic
        Start-Service -Name $name
        (Get-Service -Name $name).WaitForStatus('Running', [TimeSpan]::FromSeconds(30))
    }
}

function Enable-HostedMicrophoneAccess([string]$Evidence) {
    Assert-HostedAudioEnvironment
    $path = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\AppPrivacy'
    $allowName = 'LetAppsAccessMicrophone_ForceAllowUnsigned'
    $denyName = 'LetAppsAccessMicrophone_ForceDenyUnsigned'
    $keyExisted = Test-Path -LiteralPath $path
    $policy = if ($keyExisted) { Get-ItemProperty -LiteralPath $path } else { $null }
    $allow = if ($policy) { $policy.PSObject.Properties[$allowName] } else { $null }
    $deny = if ($policy) { $policy.PSObject.Properties[$denyName] } else { $null }
    $state = [ordered]@{
        registry_path = $path
        allow_value_name = $allowName
        allow_value_existed = ($null -ne $allow)
        allow_value_before = if ($allow) { [int]$allow.Value } else { $null }
        deny_value_before = if ($deny) { [int]$deny.Value } else { $null }
        registry_key_existed = $keyExisted
        purpose = 'temporary GitHub-hosted unsigned Win32 WASAPI capture probe'
    }
    Write-JsonFile $state (Join-Path $Evidence 'microphone-policy-before.json')
    if ($deny -and [int]$deny.Value -eq 1) {
        throw 'The hosted Windows image explicitly denies microphone access to unsigned apps; preserving that policy.'
    }
    if (-not $keyExisted) { New-Item -Path $path -Force | Out-Null }
    New-ItemProperty -LiteralPath $path -Name $allowName -Value 1 -PropertyType DWord -Force | Out-Null
    $effective = Get-ItemPropertyValue -LiteralPath $path -Name $allowName
    if ([int]$effective -ne 1) { throw 'Unable to enable the scoped hosted microphone policy.' }
    Write-JsonFile ([ordered]@{registry_path=$path; value_name=$allowName; value=$effective}) `
        (Join-Path $Evidence 'microphone-policy-enabled.json')
    return [pscustomobject]@{
        Path = $path; AllowName = $allowName; HadKey = $keyExisted
        HadAllowValue = ($null -ne $allow); OldAllowValue = if ($allow) { [int]$allow.Value } else { $null }
        Evidence = $Evidence
    }
}

function Restore-HostedMicrophoneAccess($State) {
    Assert-HostedAudioEnvironment
    if ($State.HadAllowValue) {
        Set-ItemProperty -LiteralPath $State.Path -Name $State.AllowName -Value $State.OldAllowValue
    } else {
        Remove-ItemProperty -LiteralPath $State.Path -Name $State.AllowName -ErrorAction SilentlyContinue
    }
    if (-not $State.HadKey) {
        $key = Get-Item -LiteralPath $State.Path -ErrorAction SilentlyContinue
        if ($key -and $key.Property.Count -eq 0 -and @(Get-ChildItem -LiteralPath $State.Path).Count -eq 0) {
            Remove-Item -LiteralPath $State.Path
        }
    }
    $restored = Get-ItemProperty -LiteralPath $State.Path -ErrorAction SilentlyContinue
    $remaining = if ($restored) { $restored.PSObject.Properties[$State.AllowName] } else { $null }
    Write-JsonFile ([ordered]@{registry_path=$State.Path; value_name=$State.AllowName;
        value_restored=if ($State.HadAllowValue) { $remaining -and [int]$remaining.Value -eq $State.OldAllowValue } else { $null -eq $remaining }}) `
        (Join-Path $State.Evidence 'microphone-policy-restored.json')
}

function Save-DriverDiagnostics([string]$Evidence) {
    Assert-HostedAudioEnvironment
    # 仅保存设备安装及代码完整性日志，不枚举环境变量或凭据。
    $setupLog = Join-Path $env:WINDIR 'INF/setupapi.dev.log'
    if (Test-Path $setupLog) { Copy-Item $setupLog (Join-Path $Evidence 'setupapi.dev.log') }
    foreach ($log in @('Microsoft-Windows-CodeIntegrity/Operational', 'Microsoft-Windows-DeviceSetupManager/Admin')) {
        $name = $log.Replace('/', '-').Replace('Microsoft-Windows-', '')
        try {
            $events = @(Get-WinEvent -FilterHashtable @{LogName=$log; StartTime=$script:AcceptanceStarted} -MaxEvents 100 -ErrorAction Stop |
                ForEach-Object { $_.ToXml() })
            Write-JsonFile $events (Join-Path $Evidence "$name.events.json")
        } catch {
            $_.Exception.Message | Set-Content (Join-Path $Evidence "$name.collection.txt")
        }
    }
}
