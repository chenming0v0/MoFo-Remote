function Save-AuthenticodeEvidence([string]$File, [string]$Evidence, [string]$Label) {
    Assert-HostedAudioEnvironment
    $signature = Get-AuthenticodeSignature -LiteralPath $File
    $signature | Format-List * | Out-String -Width 240 | Set-Content (Join-Path $Evidence "$Label.authenticode.txt")
    $signature | Export-Clixml (Join-Path $Evidence "$Label.authenticode.clixml")
    if ($signature.SignerCertificate) {
        [IO.File]::WriteAllBytes((Join-Path $Evidence "$Label.signer.cer"), $signature.SignerCertificate.RawData)
    }
    if ($signature.TimeStamperCertificate) {
        [IO.File]::WriteAllBytes((Join-Path $Evidence "$Label.timestamp.cer"), $signature.TimeStamperCertificate.RawData)
    }
    return $signature
}

function Install-VerifiedCable($Source, [string]$Work, [string]$Evidence) {
    Assert-HostedAudioEnvironment
    $zip = Join-Path $Work 'VBCABLE.zip'
    Get-PinnedArchive $Source $zip (Join-Path $Evidence 'vb-cable-download.json')
    $package = Join-Path $Work 'vb-cable'
    Expand-Archive -LiteralPath $zip -DestinationPath $package
    Copy-Item (Join-Path $package 'readme.txt') (Join-Path $Evidence 'vb-cable-readme.txt')
    Copy-Item (Join-Path $package $Source.inf) (Join-Path $Evidence $Source.inf)
    Copy-Item (Join-Path $package $Source.catalog) (Join-Path $Evidence $Source.catalog)
    $installer = Join-Path $package $Source.installer
    $catalog = Join-Path $package $Source.catalog
    $installerSignature = Save-AuthenticodeEvidence $installer $Evidence 'installer'
    $catalogSignature = Save-AuthenticodeEvidence $catalog $Evidence 'catalog'
    $null = Save-AuthenticodeEvidence (Join-Path $package $Source.driver) $Evidence 'driver'
    if ($installerSignature.Status -ne 'Valid' -or
        $installerSignature.SignerCertificate.Thumbprint -ne $Source.installer_signer_thumbprint) {
        throw 'Installer Authenticode verification or pinned publisher check failed.'
    }
    if ($catalogSignature.Status -ne 'Valid' -or
        $catalogSignature.SignerCertificate.Thumbprint -ne $Source.catalog_signer_thumbprint) {
        throw 'Driver catalog Authenticode verification or pinned Microsoft publisher check failed.'
    }
    $signTools = @(Get-ChildItem "${env:ProgramFiles(x86)}/Windows Kits/10/bin/*/x64/signtool.exe" |
        Sort-Object FullName -Descending)
    if ($signTools.Count -eq 0) { throw 'Windows SDK SignTool is required; signature checking cannot be skipped.' }
    $signTool = $signTools[0].FullName
    $os = [Environment]::OSVersion.Version
    $targetOs = "2:$($os.Major).$($os.Minor).$($os.Build)"
    $checks = @(
        @{ name='installer'; args=@('verify', '/pa', '/v', '/all', $installer) },
        @{ name='catalog'; args=@('verify', '/kp', '/v', '/o', $targetOs, $catalog) },
        @{ name='inf-membership'; args=@('verify', '/kp', '/v', '/o', $targetOs, '/c', $catalog, (Join-Path $package $Source.inf)) },
        @{ name='driver-membership'; args=@('verify', '/kp', '/v', '/o', $targetOs, '/c', $catalog, (Join-Path $package $Source.driver)) }
    )
    foreach ($check in $checks) {
        $code = Invoke-LoggedProcess $signTool $check.args (Join-Path $Evidence "signtool-$($check.name)")
        if ($code -ne 0) { throw "SignTool $($check.name) failed ($code)." }
    }
    # 安装器可能等待系统确认框；超时即失败，不点击或绕过信任提示。
    $code = Invoke-LoggedProcess $installer $Source.silent_arguments (Join-Path $Evidence 'installer') 120 $package
    if ($code -in @(3010, 1641)) {
        throw "reboot-required: installer returned $code; this hosted job cannot continue across a reboot."
    }
    if ($code -ne 0) { throw "Installer returned $code; installation has not been accepted." }
}

function Prepare-AudioProbe($Sources, [string]$Work, [string]$Evidence) {
    Assert-HostedAudioEnvironment
    $dependencies = Join-Path $Work 'dependencies'
    New-Item -ItemType Directory -Path $dependencies | Out-Null
    Copy-Item (Join-Path $PSScriptRoot 'THIRD-PARTY-NOTICES.md') $dependencies
    Copy-Item (Join-Path $PSScriptRoot 'THIRD-PARTY-NOTICES.md') $Evidence
    foreach ($source in $Sources) {
        $zip = Join-Path $Work "$($source.id).zip"
        Get-PinnedArchive $source $zip (Join-Path $Evidence "$($source.id)-download.json")
        $package = Join-Path $Work $source.id
        Expand-Archive -LiteralPath $zip -DestinationPath $package
        Copy-Item (Join-Path $package $source.dll) $dependencies
        Copy-Item (Join-Path $package "$($source.id).nuspec") $Evidence
    }
    $project = Join-Path $PSScriptRoot 'probe/CloudAudio.csproj'
    $build = Join-Path $Work 'build'
    $code = Invoke-LoggedProcess 'dotnet' @('--info') (Join-Path $Evidence 'dotnet-info') 30 (Join-Path $PSScriptRoot 'probe')
    if ($code -ne 0) { throw 'Unable to record the cloud .NET SDK version.' }
    $restoreConfig = Join-Path $PSScriptRoot 'probe/NuGet.Config'
    $arguments = @('build', $project, '--configuration', 'Release', '--output', $build,
        "-p:RestoreConfigFile=$restoreConfig",
        "-p:AudioDependencies=$dependencies", "-p:BaseIntermediateOutputPath=$Work/obj/",
        '-p:NuGetAudit=false', '--nologo')
    $code = Invoke-LoggedProcess 'dotnet' $arguments (Join-Path $Evidence 'build') 180 (Join-Path $PSScriptRoot 'probe')
    if ($code -ne 0) { throw "Cloud probe compilation failed ($code)." }
    return (Join-Path $build 'CloudAudio.dll')
}
