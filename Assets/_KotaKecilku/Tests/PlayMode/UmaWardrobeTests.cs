using System.Collections;
using SMCity.Test;
using NUnit.Framework;
using UMA.CharacterSystem;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

namespace SMCity.Tests
{
    /// <summary>
    /// Uji prompt #7: tiap tombol baju memasang recipe yang benar di slotnya
    /// dan karakter tetap terbangun tanpa error.
    /// </summary>
    public class UmaWardrobeTests
    {
        private const string ScenePath = "Assets/_KotaKecilku/Scenes/Test_UMA.unity";

        [UnityTest]
        public IEnumerator EachOutfit_SetsRecipesOnSlots()
        {
#if UNITY_EDITOR
            yield return UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
                ScenePath, new LoadSceneParameters(LoadSceneMode.Single));
#else
            yield return SceneManager.LoadSceneAsync("Test_UMA");
#endif
            var test = Object.FindAnyObjectByType<UmaWardrobeTest>();
            var avatar = Object.FindAnyObjectByType<DynamicCharacterAvatar>();
            Assert.IsNotNull(test, "UmaWardrobeTest tidak ada di scene");
            Assert.IsNotNull(avatar, "DynamicCharacterAvatar tidak ada di scene");
            Assert.AreEqual(3, test.Outfits.Count, "Harus ada 3 baju");

            // Tunggu karakter awal selesai dibangun.
            yield return WaitForBuild(avatar);

            for (int i = 0; i < test.Outfits.Count; i++)
            {
                test.ApplyOutfit(i);
                yield return WaitForBuild(avatar);

                foreach (var item in test.Outfits[i].items)
                {
                    string worn = avatar.GetWardrobeItemName(item.slot);
                    if (string.IsNullOrEmpty(item.recipe))
                        Assert.IsTrue(string.IsNullOrEmpty(worn), $"Slot {item.slot} harus kosong di baju {i}");
                    else
                        Assert.AreEqual(item.recipe, worn, $"Slot {item.slot} di baju {i}");
                }
                Assert.IsNotNull(avatar.umaData.GetRenderer(0), $"Renderer karakter hilang di baju {i}");
            }
        }

        // Tunggu sampai generator UMA tidak punya pekerjaan untuk avatar ini (maks 10 detik).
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
