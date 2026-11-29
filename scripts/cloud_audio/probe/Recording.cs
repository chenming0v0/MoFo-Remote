using System.Diagnostics;
using NAudio.CoreAudioApi;
using NAudio.Wave;

namespace CloudAudio;

internal static class Recording
{
    internal static void Run(string directory)
    {
        var selected = Endpoints.WaitForCable(directory);
        using var enumerator = new MMDeviceEnumerator();
        using var render = enumerator.GetDevice(selected.Render.id);
        using var capture = enumerator.GetDevice(selected.Capture.id);
        Evidence.Write(directory, "selected-endpoints.json", new
        {
            identity = Evidence.Identity(), render = selected.Render, capture = selected.Capture,
            capture_mode = "WASAPI capture endpoint (VB-CABLE Output)",
            initial_render_volume = render.AudioEndpointVolume.MasterVolumeLevelScalar,
            initial_capture_volume = capture.AudioEndpointVolume.MasterVolumeLevelScalar,
            initial_render_mute = render.AudioEndpointVolume.Mute,
            initial_capture_mute = capture.AudioEndpointVolume.Mute
        });
        render.AudioEndpointVolume.Mute = false;
        render.AudioEndpointVolume.MasterVolumeLevelScalar = 1;
        capture.AudioEndpointVolume.Mute = false;
        capture.AudioEndpointVolume.MasterVolumeLevelScalar = 1;
        var (nonce, tones) = Challenge.Create();
        string stimulus = Path.Combine(directory, "stimulus.wav");
        string recorded = Path.Combine(directory, "recorded.wav");
        Challenge.WriteWave(stimulus, tones);
        Evidence.Write(directory, "challenge.json", new
        {
            schema_version = 1, identity = Evidence.Identity(), nonce,
            created_utc = DateTimeOffset.UtcNow, tones,
            sample_rate = Challenge.SampleRate, channels = Challenge.Channels,
            lead_seconds = Challenge.LeadSeconds, gap_seconds = Challenge.GapSeconds,
            tail_seconds = Challenge.TailSeconds, fade_seconds = Challenge.FadeSeconds,
            stimulus_sha256 = Evidence.Hash(stimulus)
        });
        CaptureAndPlay(directory, stimulus, recorded, render, capture);
        Evidence.Write(directory, "recording-files.json", new
        {
            identity = Evidence.Identity(), nonce, stimulus_sha256 = Evidence.Hash(stimulus),
            recorded_sha256 = Evidence.Hash(recorded)
        });
    }

    private static void CaptureAndPlay(string directory, string stimulus, string recorded, MMDevice render, MMDevice capture)
    {
        using var recorder = new WasapiCapture(capture, false, 40)
        {
            WaveFormat = new WaveFormat(Challenge.SampleRate, 16, Challenge.Channels)
        };
        using var player = new WasapiOut(render, AudioClientShareMode.Shared, false, 80);
        using var reader = new WaveFileReader(stimulus);
        using var writer = new WaveFileWriter(recorded, recorder.WaveFormat);
        using var firstPacket = new ManualResetEventSlim();
        using var captureStopped = new ManualResetEventSlim();
        using var playbackStopped = new ManualResetEventSlim();
        var timer = Stopwatch.StartNew();
        var packets = new List<object>();
        Exception? captureError = null;
        Exception? playbackError = null;
        long totalBytes = 0;
        recorder.DataAvailable += (_, args) =>
        {
            if (args.BytesRecorded <= 0) return;
            writer.Write(args.Buffer, 0, args.BytesRecorded);
            totalBytes += args.BytesRecorded;
            packets.Add(new { elapsed_ms = timer.Elapsed.TotalMilliseconds, bytes = args.BytesRecorded, cumulative_bytes = totalBytes });
            firstPacket.Set();
        };
        recorder.RecordingStopped += (_, args) => { captureError = args.Exception; captureStopped.Set(); };
        player.PlaybackStopped += (_, args) => { playbackError = args.Exception; playbackStopped.Set(); };
        double? playbackStart = null;
        double? playbackEnd = null;
        bool recordingStarted = false;
        string? sessionError = null;
        try
        {
            player.Init(reader);
            recorder.StartRecording();
            recordingStarted = true;
            if (!firstPacket.Wait(TimeSpan.FromSeconds(5)))
                throw new TimeoutException("No real WASAPI capture packet before playback.");
            if (captureStopped.IsSet) throw new IOException("Capture stopped before playback.", captureError);
            playbackStart = timer.Elapsed.TotalMilliseconds;
            player.Play();
            if (!playbackStopped.Wait(TimeSpan.FromSeconds(20)))
                throw new TimeoutException("WASAPI playback did not finish.");
            playbackEnd = timer.Elapsed.TotalMilliseconds;
            if (playbackError != null) throw new IOException("WASAPI playback failed.", playbackError);
            if (captureStopped.IsSet) throw new IOException("WASAPI capture stopped during playback.", captureError);
            Thread.Sleep(1000);
        }
        catch (Exception error)
        {
            sessionError = error.ToString();
            throw;
        }
        finally
        {
            player.Stop();
            if (recordingStarted)
            {
                recorder.StopRecording();
                if (!captureStopped.Wait(TimeSpan.FromSeconds(10)))
                    throw new TimeoutException("WASAPI capture did not stop; inspect raw probe logs.");
            }
            writer.Flush();
            Evidence.Write(directory, "capture-log.json", new
            {
                identity = Evidence.Identity(), capture_api = "NAudio.WasapiCapture",
                playback_api = "NAudio.WasapiOut", format = recorder.WaveFormat.ToString(),
                total_bytes = totalBytes, elapsed_ms = timer.Elapsed.TotalMilliseconds,
                playback_start_ms = playbackStart, playback_end_ms = playbackEnd,
                capture_error = captureError?.ToString(), playback_error = playbackError?.ToString(),
                session_error = sessionError, packets
            });
        }
        if (captureError != null) throw new IOException("WASAPI capture failed.", captureError);
        if (totalBytes == 0) throw new IOException("WASAPI returned no recorded audio.");
    }
}
