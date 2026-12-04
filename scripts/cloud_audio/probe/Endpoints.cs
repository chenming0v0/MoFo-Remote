using NAudio.CoreAudioApi;

namespace CloudAudio;

internal record Endpoint(string id, string name, string flow, string state, string? mix_format, string? error);

internal static class Endpoints
{
    internal static List<Endpoint> Snapshot(string directory, string filename)
    {
        using var enumerator = new MMDeviceEnumerator();
        var result = new List<Endpoint>();
        foreach (var flow in new[] { DataFlow.Render, DataFlow.Capture })
        {
            foreach (var device in enumerator.EnumerateAudioEndPoints(flow, DeviceState.All))
            {
                using (device)
                {
                    string? mix = null;
                    string? error = null;
                    if (device.State == DeviceState.Active)
                    {
                        try
                        {
                            using var client = device.AudioClient;
                            mix = client.MixFormat.ToString();
                        }
                        catch (Exception ex) { error = ex.ToString(); }
                    }
                    result.Add(new(device.ID, device.FriendlyName, flow.ToString(), device.State.ToString(), mix, error));
                }
            }
        }
        Evidence.Write(directory, filename, new
        {
            identity = Evidence.Identity(), captured_utc = DateTimeOffset.UtcNow,
            api = "WASAPI/MMDeviceEnumerator", endpoints = result
        });
        return result;
    }

    internal static (Endpoint Render, Endpoint Capture) WaitForCable(string directory)
    {
        var deadline = DateTime.UtcNow.AddSeconds(60);
        do
        {
            var devices = Snapshot(directory, "endpoints-after.json");
            var render = devices.Where(d => Match(d, "Render", "CABLE Input")).ToArray();
            var capture = devices.Where(d => Match(d, "Capture", "CABLE Output")).ToArray();
            if (render.Length == 1 && capture.Length == 1) return (render[0], capture[0]);
            if (render.Length > 1 || capture.Length > 1)
                throw new InvalidOperationException("Ambiguous VB-CABLE endpoints; explicit selection is required.");
            Thread.Sleep(1000);
        } while (DateTime.UtcNow < deadline);
        throw new InvalidOperationException("VB-CABLE render/capture endpoints unavailable after 60s. Inspect installation, reboot and service evidence.");
    }

    private static bool Match(Endpoint d, string flow, string prefix) =>
        d.flow == flow && d.state == "Active" &&
        (d.name.Equals(prefix, StringComparison.OrdinalIgnoreCase) ||
         d.name.StartsWith(prefix + " (", StringComparison.OrdinalIgnoreCase)) &&
        d.name.Contains("VB-Audio", StringComparison.OrdinalIgnoreCase);
}
