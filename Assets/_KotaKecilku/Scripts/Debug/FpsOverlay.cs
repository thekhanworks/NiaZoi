using UnityEngine;
using UnityEngine.Profiling;

namespace SMCity.DebugTools
{
    /// <summary>
    /// Overlay kecil di pojok kiri atas: fps rata-rata 1 detik, 1% low, dan memori terpakai.
    /// Dipakai untuk mengukur performa di HP asli (bukan Editor), sesuai batas teknis di CLAUDE.md.
    /// </summary>
    public class FpsOverlay : MonoBehaviour
    {
        // Jumlah frame yang disimpan untuk menghitung 1% low (sekitar 10 detik di 60 fps).
        const int HistorySize = 600;

        [SerializeField] int fontSize = 28;

        readonly float[] frameTimes = new float[HistorySize];
        readonly float[] sortBuffer = new float[HistorySize];
        int frameIndex;
        int frameCount;

        // Akumulator untuk fps rata-rata per 1 detik.
        float windowTime;
        int windowFrames;

        GUIStyle style;
        string text = "fps …";

        /// <summary>Fps rata-rata selama jendela 1 detik terakhir.</summary>
        public float AverageFps { get; private set; }

        /// <summary>Fps pada 1% frame terlambat dari riwayat frame.</summary>
        public float OnePercentLowFps { get; private set; }

        /// <summary>Memori yang dialokasikan Unity, dalam MB.</summary>
        public float AllocatedMB { get; private set; }

        /// <summary>Memori yang dicadangkan Unity, dalam MB.</summary>
        public float ReservedMB { get; private set; }

        void Update()
        {
            // Pakai waktu tanpa skala supaya pause atau slow-motion tidak mengacaukan angka.
            float dt = Time.unscaledDeltaTime;
            if (dt <= 0f) return;

            frameTimes[frameIndex] = dt;
            frameIndex = (frameIndex + 1) % HistorySize;
            if (frameCount < HistorySize) frameCount++;

            windowTime += dt;
            windowFrames++;
            if (windowTime < 1f) return;

            // Satu detik penuh: hitung ulang semua angka sekali, bukan tiap frame.
            AverageFps = windowFrames / windowTime;
            windowTime = 0f;
            windowFrames = 0;
            OnePercentLowFps = ComputeOnePercentLow(frameTimes, frameCount, sortBuffer);
            AllocatedMB = Profiler.GetTotalAllocatedMemoryLong() / (1024f * 1024f);
            ReservedMB = Profiler.GetTotalReservedMemoryLong() / (1024f * 1024f);
            text = $"FPS {AverageFps:0.0}\n1% low {OnePercentLowFps:0.0}\nMem {AllocatedMB:0} / {ReservedMB:0} MB";
        }

        /// <summary>
        /// 1% low = fps dari frame time persentil 99 (frame paling lambat 1%).
        /// Dibuat statis dan murni supaya mudah diuji di EditMode test.
        /// </summary>
        public static float ComputeOnePercentLow(float[] times, int count, float[] buffer)
        {
            if (count <= 0) return 0f;
            System.Array.Copy(times, buffer, count);
            System.Array.Sort(buffer, 0, count);
            int idx = Mathf.Clamp(Mathf.CeilToInt(count * 0.99f) - 1, 0, count - 1);
            float slowest = buffer[idx];
            return slowest > 0f ? 1f / slowest : 0f;
        }

        void OnGUI()
        {
            if (style == null)
            {
                style = new GUIStyle(GUI.skin.label) { fontSize = fontSize, fontStyle = FontStyle.Bold };
                style.normal.textColor = Color.white;
            }
            // Latar gelap tipis supaya teks terbaca di atas scene terang.
            var rect = new Rect(12, 12, fontSize * 9, fontSize * 4);
            GUI.color = new Color(0f, 0f, 0f, 0.55f);
            GUI.DrawTexture(rect, Texture2D.whiteTexture);
            GUI.color = Color.white;
            GUI.Label(new Rect(rect.x + 10, rect.y + 6, rect.width - 20, rect.height - 12), text, style);
        }
    }
}
