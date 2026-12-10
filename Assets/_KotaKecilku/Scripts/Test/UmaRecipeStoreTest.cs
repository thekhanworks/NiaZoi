using System;
using System.IO;
using UMA.CharacterSystem;
using UnityEngine;
using UnityEngine.UIElements;

namespace SMCity.Test
{
    /// <summary>
    /// Uji simpan/muat resep UMA (prompt #8): resep karakter disimpan sebagai
    /// string (compressed AvatarDefinition) di file JSON lokal
    /// Application.persistentDataPath. Tidak ada pengiriman jaringan.
    /// </summary>
    public class UmaRecipeStoreTest : MonoBehaviour
    {
        // Isi file JSON. Versi dipakai untuk migrasi format nanti.
        [Serializable]
        public class RecipeFile
        {
            public int version = 1;
            public string savedAt;
            public string recipe;
        }

        [SerializeField] private DynamicCharacterAvatar avatar;
        [SerializeField] private UIDocument uiDocument;
        [SerializeField] private UmaDnaSliderTest dnaSliders;
        [SerializeField] private string fileName = "uma-test-recipe.json";

        public string FilePath => Path.Combine(Application.persistentDataPath, fileName);

        /// <summary>Nama file bisa diganti (mis. oleh test) supaya tidak menimpa simpanan pemain.</summary>
        public string FileName
        {
            get => fileName;
            set => fileName = value;
        }

        private void OnEnable()
        {
            if (uiDocument == null) return;
            var root = uiDocument.rootVisualElement;
            var save = root.Q<Button>("btn-save");
            var load = root.Q<Button>("btn-load");
            if (save != null) save.clicked += () => Save();
            if (load != null) load.clicked += () => Load();
        }

        /// <summary>Resep karakter sekarang sebagai string pendek.</summary>
        public string GetRecipeString()
        {
            return avatar.GetAvatarDefinition(true).ToCompressedString();
        }

        /// <summary>Simpan resep ke file JSON. Ditulis ke file sementara dulu supaya tidak rusak kalau app mati.</summary>
        public bool Save()
        {
            if (avatar == null) return false;
            var data = new RecipeFile
            {
                savedAt = DateTime.Now.ToString("o"),
                recipe = GetRecipeString(),
            };
            string tmp = FilePath + ".tmp";
            File.WriteAllText(tmp, JsonUtility.ToJson(data, true));
            if (File.Exists(FilePath)) File.Delete(FilePath);
            File.Move(tmp, FilePath);
            Debug.Log($"[UmaRecipeStoreTest] Resep disimpan ({data.recipe.Length} karakter): {FilePath}");
            return true;
        }

        /// <summary>Muat resep dari file JSON lalu bangun ulang karakter. False kalau file belum ada.</summary>
        public bool Load()
        {
            if (avatar == null || !File.Exists(FilePath)) return false;
            var data = JsonUtility.FromJson<RecipeFile>(File.ReadAllText(FilePath));
            if (data == null || string.IsNullOrEmpty(data.recipe)) return false;

            avatar.LoadAvatarDefinition(data.recipe);
            avatar.BuildCharacter(true);
            if (dnaSliders != null) dnaSliders.RefreshSliders();
            Debug.Log($"[UmaRecipeStoreTest] Resep dimuat: {FilePath}");
            return true;
        }
    }
}
