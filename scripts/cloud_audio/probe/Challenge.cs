using System.Security.Cryptography;
using NAudio.Wave;

namespace CloudAudio;

internal record Tone(int index, int frequency_hz, double peak_amplitude, double duration_seconds);

internal static class Challenge
{
    internal const int SampleRate = 48000;
    internal const int Channels = 2;
    internal const double LeadSeconds = 0.75;
    internal const double GapSeconds = 0.25;
    internal const double TailSeconds = 0.75;
    internal const double FadeSeconds = 0.01;

    internal static (string Nonce, Tone[] Tones) Create()
    {
        var nonce = RandomNumberGenerator.GetBytes(32);
        var tones = Enumerable.Range(0, 6).Select(i => new Tone(i,
            600 + nonce[i] * 5,
            0.18 + (nonce[6 + i] % 5) * 0.04,
            0.60 + (nonce[12 + i] % 4) * 0.10)).ToArray();
        return (Convert.ToHexString(nonce).ToLowerInvariant(), tones);
    }

    internal static void WriteWave(string path, Tone[] tones)
    {
        using var writer = new WaveFileWriter(path, new WaveFormat(SampleRate, 16, Channels));
        WriteSilence(writer, LeadSeconds);
        foreach (var tone in tones)
        {
            int frames = (int)Math.Round(tone.duration_seconds * SampleRate);
            int fade = (int)(FadeSeconds * SampleRate);
            for (int i = 0; i < frames; i++)
            {
                double envelope = Math.Min(1, Math.Min(i / (double)fade, (frames - 1 - i) / (double)fade));
                float sample = (float)(tone.peak_amplitude * envelope * Math.Sin(2 * Math.PI * tone.frequency_hz * i / SampleRate));
                for (int c = 0; c < Channels; c++) writer.WriteSample(sample);
            }
            WriteSilence(writer, GapSeconds);
        }
        WriteSilence(writer, TailSeconds);
    }

    private static void WriteSilence(WaveFileWriter writer, double seconds)
    {
        for (int i = 0; i < (int)Math.Round(seconds * SampleRate) * Channels; i++) writer.WriteSample(0);
    }
}
