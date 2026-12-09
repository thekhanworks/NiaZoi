using System;
using System.Collections.Generic;
using UMA.CharacterSystem;
using UnityEngine;
using UnityEngine.UIElements;

namespace SMCity.Test
{
    /// <summary>
    /// Uji lemari UMA (prompt #7): tiap tombol memasang satu set baju bawaan UMA
    /// lewat SetSlot, lalu memanggil BuildCharacter.
    /// </summary>
    public class UmaWardrobeTest : MonoBehaviour
    {
        [Serializable]
        public class OutfitItem
        {
            // Nama slot lemari UMA, mis. Chest, Legs, Feet.
            public string slot;
            // Nama wardrobe recipe; kosong berarti slot dikosongkan.
            public string recipe;
        }

        [Serializable]
        public class Outfit
        {
            public string label;
            public Color color = Color.white;
            public List<OutfitItem> items = new List<OutfitItem>();
        }

        [SerializeField] private DynamicCharacterAvatar avatar;
        [SerializeField] private UIDocument uiDocument;
        [SerializeField] private List<Outfit> outfits = new List<Outfit>();

        public IReadOnlyList<Outfit> Outfits => outfits;
        public int CurrentOutfit { get; private set; } = -1;

        private void OnEnable()
        {
            if (uiDocument == null) return;
            var root = uiDocument.rootVisualElement;
            for (int i = 0; i < outfits.Count; i++)
            {
                var button = root.Q<Button>("btn-outfit-" + i);
                if (button == null) continue;
                int index = i; // salinan untuk closure
                button.text = outfits[i].label;
                button.style.backgroundColor = outfits[i].color;
                button.clicked += () => ApplyOutfit(index);
            }
        }

        /// <summary>
        /// Pasang set baju ke avatar: SetSlot/ClearSlot per slot, lalu BuildCharacter.
        /// </summary>
        public void ApplyOutfit(int index)
        {
            if (avatar == null || index < 0 || index >= outfits.Count) return;

            foreach (var item in outfits[index].items)
            {
                if (string.IsNullOrEmpty(item.recipe))
                    avatar.ClearSlot(item.slot);
                else
                    avatar.SetSlot(item.slot, item.recipe);
            }

            avatar.BuildCharacter();
            CurrentOutfit = index;
            HighlightButton(index);
        }

        // Tandai tombol yang sedang dipakai supaya anak tahu pilihannya.
        private void HighlightButton(int index)
        {
            if (uiDocument == null) return;
            var root = uiDocument.rootVisualElement;
            for (int i = 0; i < outfits.Count; i++)
            {
                var button = root.Q<Button>("btn-outfit-" + i);
                button?.EnableInClassList("selected", i == index);
            }
        }
    }
}
