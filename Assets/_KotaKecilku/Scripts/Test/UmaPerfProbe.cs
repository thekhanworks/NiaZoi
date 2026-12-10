using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Text;
using Unity.Profiling;
using UMA.CharacterSystem;
using UnityEngine;
using Debug = UnityEngine.Debug;

namespace SMCity.Test
{
    /// <summary>
    /// Pengukur performa UMA di HP (prompt #9). Mencatat ke log (adb logcat -s Unity):
    /// fps, draw call, batch, SetPass, segitiga, memori, dan waktu BuildCharacter.
    /// Angka sama dengan yang tampil di Profiler (dibaca lewat ProfilerRecorder).
    /// Semua baris log diawali "[UmaPerf]" supaya mudah disaring.
    /// </summary>
    public class UmaPerfProbe : MonoBehaviour
    {
        [SerializeField] private DynamicCharacterAvatar avatar;
        [SerializeField] private UmaWardrobeTest wardrobe;
        [SerializeField] private UmaDnaSliderTest dnaSliders;
        // Jeda sebelum benchmark supaya HP stabil (shader, atlas awal).
        [SerializeField] private float warmupSeconds = 5f;
        [SerializeField] private int benchmarkRounds = 3;
        [SerializeField] private bool runBenchmarkOnStart = true;
        // Interval laporan fps/draw call/memori.
        [SerializeField] private float reportInterval = 5f;

        private ProfilerRecorder drawCalls, batches, setPass, triangles;
        private ProfilerRecorder totalUsedMemory, textureMemory, meshMemory;

        private readonly List<float> frameTimes = new List<float>(1024);
        private float reportTimer;
        private bool buildFinished;
        private readonly Stopwatch firstBuild = new Stopwatch();

        private void Awake()
        {
            // Waktu bangun karakter pertama: dari scene mulai sampai CharacterCreated.
            firstBuild.Start();
        }

        private void OnEnable()
        {
            drawCalls = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Draw Calls Count");
            batches = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Batches Count");
            setPass = ProfilerRecorder.StartNew(ProfilerCategory.Render, "SetPass Calls Count");
            triangles = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Triangles Count");
            totalUsedMemory = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "Total Used Memory");
            textureMemory = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "Texture Memory");
            meshMemory = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "Mesh Memory");
            if (avatar != null)
            {
                avatar.CharacterCreated.AddListener(OnBuilt);
                avatar.CharacterUpdated.AddListener(OnBuilt);
            }
        }

        private void OnDisable()
        {
            drawCalls.Dispose(); batches.Dispose(); setPass.Dispose(); triangles.Dispose();
            totalUsedMemory.Dispose(); textureMemory.Dispose(); meshMemory.Dispose();
            if (avatar != null)
            {
                avatar.CharacterCreated.RemoveListener(OnBuilt);
                avatar.CharacterUpdated.RemoveListener(OnBuilt);
            }
        }

        private IEnumerator Start()
        {
            Debug.Log($"[UmaPerf] device model={SystemInfo.deviceModel} gpu={SystemInfo.graphicsDeviceName} " +
                      $"api={SystemInfo.graphicsDeviceType} ram={SystemInfo.systemMemorySize}MB vram={SystemInfo.graphicsMemorySize}MB " +
                      $"screen={Screen.width}x{Screen.height} quality={QualitySettings.names[QualitySettings.GetQualityLevel()]}");
            if (!runBenchmarkOnStart || avatar == null) yield break;
            yield return new WaitForSeconds(warmupSeconds);
            yield return RunBenchmark();
        }

        private void OnBuilt(UMA.UMAData data)
        {
            buildFinished = true;
            if (firstBuild.IsRunning)
            {
                firstBuild.Stop();
                Debug.Log($"[UmaPerf] build first ms={firstBuild.Elapsed.TotalMilliseconds:F0} (scene mulai → karakter jadi)");
                LogUmaStats();
            }
        }

        private void Update()
        {
            frameTimes.Add(Time.unscaledDeltaTime);
            reportTimer += Time.unscaledDeltaTime;
            if (reportTimer < reportInterval) return;
            reportTimer = 0f;
            LogFrameReport();
        }

        // Laporan berkala: fps rata-rata, 1% low, dan angka render/memori frame terakhir.
        private void LogFrameReport()
        {
            if (frameTimes.Count == 0) return;
            float avgDt = frameTimes.Average();
            var sorted = frameTimes.OrderByDescending(t => t).ToList();
            int worstCount = Mathf.Max(1, sorted.Count / 100);
            float lowDt = sorted.Take(worstCount).Average();
            frameTimes.Clear();
            const double mb = 1024.0 * 1024.0;
            Debug.Log($"[UmaPerf] frame fps={1f / avgDt:F1} low1={1f / lowDt:F1} " +
                      $"drawCalls={drawCalls.LastValue} batches={batches.LastValue} setPass={setPass.LastValue} tris={triangles.LastValue} " +
                      $"memTotal={totalUsedMemory.LastValue / mb:F0}MB tex={textureMemory.LastValue / mb:F0}MB mesh={meshMemory.LastValue / mb:F0}MB");
        }

        // Ukuran hasil UMA: jumlah tulang, vertex, dan ukuran atlas.
        private void LogUmaStats()
        {
            var smr = avatar.umaData != null ? avatar.umaData.GetRenderer(0) : null;
            if (smr == null) return;
            var sb = new StringBuilder("[UmaPerf] uma ");
            sb.Append($"bones={smr.bones.Length} verts={(smr.sharedMesh != null ? smr.sharedMesh.vertexCount : 0)} materials={smr.sharedMaterials.Length}");
            foreach (var m in smr.sharedMaterials)
            {
                var tex = m != null ? m.mainTexture : null;
                if (tex != null) sb.Append($" atlas={tex.width}x{tex.height}");
            }
            Debug.Log(sb.ToString());
        }

        /// <summary>Ukur ganti baju dan ubah DNA beberapa putaran, lalu laporkan min/rata/maks.</summary>
        public IEnumerator RunBenchmark()
        {
            var outfitMs = new List<double>();
            var dnaMs = new List<double>();
            for (int round = 0; round < benchmarkRounds; round++)
            {
                if (wardrobe != null)
                {
                    for (int i = 0; i < wardrobe.Outfits.Count; i++)
                    {
                        int index = i;
                        yield return Measure(() => wardrobe.ApplyOutfit(index), outfitMs, $"outfit{index}");
                    }
                }
                if (dnaSliders != null)
                {
                    float v = round % 2 == 0 ? 0.7f : 0.3f;
                    yield return Measure(() => dnaSliders.SetTrait(UmaDnaSliderTest.Trait.Height, v), dnaMs, "dna");
                }
            }
            Debug.Log($"[UmaPerf] summary outfit(BuildCharacter penuh) {Stats(outfitMs)} | dna(BuildCharacter tanpa atlas) {Stats(dnaMs)}");
            LogUmaStats();
        }

        private IEnumerator Measure(Action request, List<double> results, string label)
        {
            buildFinished = false;
            int startFrame = Time.frameCount;
            var sw = Stopwatch.StartNew();
            request();
            float timeout = Time.realtimeSinceStartup + 15f;
            while (!buildFinished && Time.realtimeSinceStartup < timeout)
                yield return null;
            sw.Stop();
            if (!buildFinished)
            {
                Debug.LogWarning($"[UmaPerf] build {label} tidak selesai dalam 15 dtk");
                yield break;
            }
            results.Add(sw.Elapsed.TotalMilliseconds);
            Debug.Log($"[UmaPerf] build {label} ms={sw.Elapsed.TotalMilliseconds:F0} frames={Time.frameCount - startFrame}");
            // Jeda singkat supaya frame berikutnya tidak tercampur.
            yield return new WaitForSeconds(0.5f);
        }

        private static string Stats(List<double> v)
        {
            if (v.Count == 0) return "n=0";
            return $"n={v.Count} min={v.Min():F0}ms avg={v.Average():F0}ms max={v.Max():F0}ms";
        }
    }
}
