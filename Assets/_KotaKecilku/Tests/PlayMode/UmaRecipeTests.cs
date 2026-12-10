using System.Collections;
using System.IO;
using NUnit.Framework;
using SMCity.Test;
using UMA.CharacterSystem;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;
using Trait = SMCity.Test.UmaDnaSliderTest.Trait;

namespace SMCity.Tests
{
    /// <summary>
    /// Uji prompt #8: ubah DNA lewat slider, simpan resep ke file JSON,
    /// muat ulang, lalu bandingkan nilai DNA dan baju.
    /// </summary>
    public class UmaRecipeTests
    {
        private const string ScenePath = "Assets/_KotaKecilku/Scenes/Test_UMA.unity";
        private const string TestFileName = "uma-test-recipe.playmode-test.json";
        // DNA disimpan 1 byte (0..255) di resep pendek, jadi toleransi sedikit di atas 1/255.
        private const float Tolerance = 0.01f;

        private UmaRecipeStoreTest store;

        [UnityTest]
        public IEnumerator ChangeDna_SaveLoad_RestoresValues()
        {
#if UNITY_EDITOR
            yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
                ScenePath, new LoadSceneParameters(LoadSceneMode.Single));
#else
            yield return SceneManager.LoadSceneAsync("Test_UMA");
#endif
            var avatar = Object.FindAnyObjectByType<DynamicCharacterAvatar>();
            var sliders = Object.FindAnyObjectByType<UmaDnaSliderTest>();
            var wardrobe = Object.FindAnyObjectByType<UmaWardrobeTest>();
            store = Object.FindAnyObjectByType<UmaRecipeStoreTest>();
            Assert.IsNotNull(avatar, "DynamicCharacterAvatar tidak ada di scene");
            Assert.IsNotNull(sliders, "UmaDnaSliderTest tidak ada di scene");
            Assert.IsNotNull(store, "UmaRecipeStoreTest tidak ada di scene");
            store.FileName = TestFileName; // jangan timpa simpanan biasa
            yield return WaitForBuild(avatar);

            // 1. Ubah DNA dan baju.
            var target = new (Trait trait, float value)[]
            {
                (Trait.Height, 0.80f),
                (Trait.Weight, 0.25f),
                (Trait.HeadSize, 0.70f),
                (Trait.ShoulderWidth, 0.30f),
            };
            foreach (var t in target) sliders.SetTrait(t.trait, t.value);
            wardrobe.ApplyOutfit(2);
            yield return WaitForBuild(avatar);
            foreach (var t in target)
                Assert.AreEqual(t.value, sliders.GetTrait(t.trait), Tolerance, $"DNA {t.trait} sebelum simpan");
            string chest = avatar.GetWardrobeItemName("Chest");

            // 2. Simpan ke file JSON.
            Assert.IsTrue(store.Save(), "Simpan gagal");
            Assert.IsTrue(File.Exists(store.FilePath), "File resep tidak ada");
            StringAssert.Contains("\"recipe\"", File.ReadAllText(store.FilePath));

            // 3. Kacaukan karakter: DNA ke nilai lain dan ganti baju.
            foreach (var t in target) sliders.SetTrait(t.trait, 0.5f);
            wardrobe.ApplyOutfit(0);
            yield return WaitForBuild(avatar);
            Assert.AreEqual(0.5f, sliders.GetTrait(Trait.Height), Tolerance, "DNA harus berubah sebelum muat");

            // 4. Muat ulang dan bandingkan.
            Assert.IsTrue(store.Load(), "Muat gagal");
            yield return WaitForBuild(avatar);
            foreach (var t in target)
                Assert.AreEqual(t.value, sliders.GetTrait(t.trait), Tolerance, $"DNA {t.trait} setelah muat");
            Assert.AreEqual(chest, avatar.GetWardrobeItemName("Chest"), "Baju setelah muat");
        }

        [TearDown]
        public void DeleteTestFile()
        {
            if (store != null && File.Exists(store.FilePath))
                File.Delete(store.FilePath);
        }

        // Tunggu sampai generator UMA selesai membangun avatar ini (maks 10 detik).
        private static IEnumerator WaitForBuild(DynamicCharacterAvatar avatar)
        {
            float end = Time.realtimeSinceStartup + 10f;
            yield return null;
            while (Time.realtimeSinceStartup < end &&
                   (avatar.umaData == null || avatar.umaData.dirty || avatar.umaData.GetRenderer(0) == null))
                yield return null;
            yield return null;
        }
    }
}
