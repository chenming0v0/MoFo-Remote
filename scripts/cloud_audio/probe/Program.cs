namespace CloudAudio;

internal static class Program
{
    [MTAThread]
    private static int Main(string[] args)
    {
        // 门禁必须先于设备枚举、目录写入和任何音频调用。
        Evidence.RequireHosted();
        if (args.Length != 2 || (args[0] != "enumerate" && args[0] != "record"))
            throw new ArgumentException("Usage: CloudAudio <enumerate|record> <evidence-directory>");
        string directory = Path.GetFullPath(args[1]);
        Directory.CreateDirectory(directory);
        try
        {
            if (args[0] == "enumerate") Endpoints.Snapshot(directory, "endpoints-before.json");
            else Recording.Run(directory);
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error);
            Evidence.Write(directory, "probe-error.json", new
            {
                identity = Evidence.Identity(), phase = args[0], error = error.ToString(),
                hresult = $"0x{error.HResult:X8}", captured_utc = DateTimeOffset.UtcNow
            });
            return 1;
        }
    }
}
