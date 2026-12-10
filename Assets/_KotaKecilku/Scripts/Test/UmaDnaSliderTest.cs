using System;
using System.Collections.Generic;
using UMA.CharacterSystem;
using UnityEngine;
using UnityEngine.UIElements;

namespace SMCity.Test
{
    /// <summary>
    /// Uji slider DNA UMA (prompt #8): 4 slider UI Toolkit mengubah DNA
    /// tinggi, berat badan, ukuran kepala, dan lebar bahu.
    /// </summary>
    public class UmaDnaSliderTest : MonoBehaviour
    {
        // Sifat yang bisa diatur di layar uji.
        public enum Trait { Height, Weight, HeadSize, ShoulderWidth }

        [Serializable]
        public class TraitSlider
        {
            public Trait trait;
            // Nama elemen Slider di UXML.
            public string sliderName;
        }

        [SerializeField] private DynamicCharacterAvatar avatar;
        [SerializeField] private UIDocument uiDocument;
        // Rentang aman: di ujung 0 atau 1 badan keluar dari kamera dan kulit tembus lewat baju.
        [SerializeField, Range(0f, 1f)] private float minValue = 0.2f;
        [SerializeField, Range(0f, 1f)] private float maxValue = 0.8f;
        [SerializeField] private List<TraitSlider> sliders = new List<TraitSlider>
        {
            new TraitSlider { trait = Trait.Height, sliderName = "slider-height" },
            new TraitSlider { trait = Trait.Weight, sliderName = "slider-weight" },
            new TraitSlider { trait = Trait.HeadSize, sliderName = "slider-head" },
            new TraitSlider { trait = Trait.ShoulderWidth, sliderName = "slider-shoulder" },
        };

        // Nama DNA UMA untuk tiap sifat. Berat badan mengatur badan atas dan bawah sekaligus.
        private static readonly Dictionary<Trait, string[]> DnaNames = new Dictionary<Trait, string[]>
        {
            { Trait.Height, new[] { "height" } },
            { Trait.Weight, new[] { "upperWeight", "lowerWeight" } },
            { Trait.HeadSize, new[] { "headSize" } },
            { Trait.ShoulderWidth, new[] { "shoulderWidth" } },
        };

        public static IReadOnlyDictionary<Trait, string[]> TraitDnaNames => DnaNames;

        private void OnEnable()
        {
            if (uiDocument == null) return;
            var root = uiDocument.rootVisualElement;
            foreach (var s in sliders)
            {
                var slider = root.Q<Slider>(s.sliderName);
                if (slider == null) continue;
                var trait = s.trait; // salinan untuk closure
                slider.lowValue = minValue;
                slider.highValue = maxValue;
                slider.RegisterValueChangedCallback(e => SetTrait(trait, e.newValue));
            }
            if (avatar != null)
            {
                avatar.CharacterCreated.AddListener(OnCharacterBuilt);
                avatar.CharacterUpdated.AddListener(OnCharacterBuilt);
            }
        }

        private void OnDisable()
        {
            if (avatar != null)
            {
                avatar.CharacterCreated.RemoveListener(OnCharacterBuilt);
                avatar.CharacterUpdated.RemoveListener(OnCharacterBuilt);
            }
        }

        // Setelah karakter selesai dibangun (awal, ganti baju, atau Muat), samakan slider.
        private void OnCharacterBuilt(UMA.UMAData data)
        {
            RefreshSliders();
        }

        /// <summary>
        /// Ubah DNA satu sifat (dijepit ke rentang aman), lalu bangun ulang tulang saja (tanpa atlas baru).
        /// </summary>
        public void SetTrait(Trait trait, float value)
        {
            if (avatar == null) return;
            var dna = avatar.GetDNA();
            bool changed = false;
            foreach (var name in DnaNames[trait])
            {
                if (!dna.TryGetValue(name, out var setter)) continue;
                setter.Set(Mathf.Clamp(value, minValue, maxValue));
                changed = true;
            }
            if (changed)
                avatar.BuildCharacter(false);
        }

        /// <summary>Nilai DNA sekarang untuk satu sifat; -1 kalau DNA belum siap.</summary>
        public float GetTrait(Trait trait)
        {
            if (avatar == null) return -1f;
            var dna = avatar.GetDNA();
            return dna.TryGetValue(DnaNames[trait][0], out var setter) ? setter.Value : -1f;
        }

        /// <summary>Samakan posisi slider dengan DNA karakter (mis. setelah Muat).</summary>
        public void RefreshSliders()
        {
            if (uiDocument == null) return;
            var root = uiDocument.rootVisualElement;
            foreach (var s in sliders)
            {
                var slider = root.Q<Slider>(s.sliderName);
                float v = GetTrait(s.trait);
                if (slider != null && v >= 0f)
                    slider.SetValueWithoutNotify(v);
            }
        }
    }
}
