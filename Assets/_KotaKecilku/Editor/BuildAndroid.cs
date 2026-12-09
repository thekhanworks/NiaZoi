using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace KotaKecilku.EditorTools
{
    // Skrip build Android untuk pengujian di HP (prompt #5).
    // Menu: KotaKecilku/Build Android Dev -> Builds/KotaKecilku-dev.apk
    public static class BuildAndroid
    {
        public const string OutputPath = "Builds/KotaKecilku-dev.apk";

        [MenuItem("KotaKecilku/Build Android Dev")]
        public static void BuildDevMenu()
        {
            BuildDev();
        }

        // Bisa dipanggil dari batchmode: -executeMethod KotaKecilku.EditorTools.BuildAndroid.BuildDev
        public static bool BuildDev()
        {
            // Ambil scene yang aktif di Build Settings (Boot.unity = scene 0)
            string[] scenes = EditorBuildSettings.scenes
                .Where(s => s.enabled)
                .Select(s => s.path)
                .ToArray();

            if (scenes.Length == 0)
            {
                Debug.LogError("[BuildAndroid] Tidak ada scene aktif di Build Settings.");
                return false;
            }

            // Pastikan target Android dan keluaran APK (bukan AAB)
            if (EditorUserBuildSettings.activeBuildTarget != BuildTarget.Android)
            {
                EditorUserBuildSettings.SwitchActiveBuildTarget(BuildTargetGroup.Android, BuildTarget.Android);
            }
            EditorUserBuildSettings.buildAppBundle = false;

            Directory.CreateDirectory(Path.GetDirectoryName(OutputPath));

            var options = new BuildPlayerOptions
            {
                scenes = scenes,
                locationPathName = OutputPath,
                target = BuildTarget.Android,
                targetGroup = BuildTargetGroup.Android,
                // Development Build + Autoconnect Profiler
                options = BuildOptions.Development | BuildOptions.ConnectWithProfiler
            };

            BuildReport report = BuildPipeline.BuildPlayer(options);
            BuildSummary summary = report.summary;

            if (summary.result == BuildResult.Succeeded)
            {
                // Ukuran file APK di disk (summary.totalSize = total data sebelum dikompres)
                double sizeMb = new FileInfo(OutputPath).Length / (1024.0 * 1024.0);
                Debug.Log($"[BuildAndroid] Build selesai: {OutputPath} ({sizeMb:F1} MB, {summary.totalTime.TotalSeconds:F0} dtk)");
                return true;
            }

            Debug.LogError($"[BuildAndroid] Build berhenti dengan hasil {summary.result}, error: {summary.totalErrors}");
            return false;
        }
    }
}
