using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace KotaKecilku.EditorTools
{
    // Skrip build Android untuk pengujian di HP (prompt #5, #9).
    // Menu: KotaKecilku/Build Android Dev -> Builds/KotaKecilku-dev.apk
    //       KotaKecilku/Build Android Dev (Test_UMA) -> Builds/KotaKecilku-uma-dev.apk
    public static class BuildAndroid
    {
        public const string OutputPath = "Builds/KotaKecilku-dev.apk";
        public const string UmaOutputPath = "Builds/KotaKecilku-uma-dev.apk";
        public const string UmaScene = "Assets/_KotaKecilku/Scenes/Test_UMA.unity";

        [MenuItem("KotaKecilku/Build Android Dev")]
        public static void BuildDevMenu()
        {
            BuildDev();
        }

        [MenuItem("KotaKecilku/Build Android Dev (Test_UMA)")]
        public static void BuildUmaDevMenu()
        {
            BuildUmaDev();
        }

        // Bisa dipanggil dari batchmode: -executeMethod KotaKecilku.EditorTools.BuildAndroid.BuildDev
        public static bool BuildDev()
        {
            // Ambil scene yang aktif di Build Settings (Boot.unity = scene 0)
            return Build(EnabledScenes(), OutputPath);
        }

        // Build ukur UMA (prompt #9): Test_UMA jadi scene pertama supaya app langsung membukanya.
        public static bool BuildUmaDev()
        {
            var scenes = new[] { UmaScene }.Concat(EnabledScenes().Where(s => s != UmaScene)).ToArray();
            return Build(scenes, UmaOutputPath);
        }

        private static string[] EnabledScenes()
        {
            return EditorBuildSettings.scenes
                .Where(s => s.enabled)
                .Select(s => s.path)
                .ToArray();
        }

        private static bool Build(string[] scenes, string outputPath)
        {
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

            Directory.CreateDirectory(Path.GetDirectoryName(outputPath));

            var options = new BuildPlayerOptions
            {
                scenes = scenes,
                locationPathName = outputPath,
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
                double sizeMb = new FileInfo(outputPath).Length / (1024.0 * 1024.0);
                Debug.Log($"[BuildAndroid] Build selesai: {outputPath} ({sizeMb:F1} MB, {summary.totalTime.TotalSeconds:F0} dtk)");
                return true;
            }

            Debug.LogError($"[BuildAndroid] Build berhenti dengan hasil {summary.result}, error: {summary.totalErrors}");
            return false;
        }
    }
}
