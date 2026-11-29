using System.Security.Cryptography;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace CloudAudio;

internal static class Evidence
{
    internal static readonly JsonSerializerOptions Json = new() { WriteIndented = true };

    internal static Dictionary<string, string> Identity() => new()
    {
        ["repository"] = Env("GITHUB_REPOSITORY"), ["git_sha"] = Env("GITHUB_SHA"),
        ["run_id"] = Env("GITHUB_RUN_ID"), ["run_attempt"] = Env("GITHUB_RUN_ATTEMPT"),
        ["ref"] = Env("GITHUB_REF"), ["runner_environment"] = Env("RUNNER_ENVIRONMENT"),
        ["runner_os"] = Env("RUNNER_OS"), ["runner_arch"] = Env("RUNNER_ARCH")
    };

    private static string Env(string key) => Environment.GetEnvironmentVariable(key) ?? "";

    internal static void RequireHosted()
    {
        if (!OperatingSystem.IsWindows() || Env("GITHUB_ACTIONS") != "true" ||
            Env("RUNNER_ENVIRONMENT") != "github-hosted" || Env("RUNNER_OS") != "Windows" ||
            Env("RUNNER_ARCH") != "X64" || Env("GITHUB_REF") != "refs/heads/dev2" ||
            Env("GITHUB_REPOSITORY") != "chenming0v0/MoFo-Remote" ||
            !Regex.IsMatch(Env("GITHUB_SHA"), "^[a-f0-9]{40}$") ||
            !Regex.IsMatch(Env("GITHUB_RUN_ID"), "^[0-9]+$") ||
            !Regex.IsMatch(Env("GITHUB_RUN_ATTEMPT"), "^[1-9][0-9]*$"))
            throw new InvalidOperationException("Only authorized dev2 GitHub-hosted Windows execution is allowed.");
    }

    internal static void Write(string directory, string name, object value) =>
        File.WriteAllText(Path.Combine(directory, name), JsonSerializer.Serialize(value, Json));

    internal static string Hash(string path)
    {
        using var stream = File.OpenRead(path);
        return Convert.ToHexString(SHA256.HashData(stream)).ToLowerInvariant();
    }
}
