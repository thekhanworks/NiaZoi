---
name: character-pipeline
description: Pipeline karakter dan aset 3D SM City (UMA 3, Mixamo, Blender MCP, glTFast, material PBR). Pakai saat prompt menyentuh karakter, baju/wardrobe, DNA, animasi, impor model, atau tekstur.
---

# Pipeline karakter dan aset — SM City

## Karakter
- UMA 3 (3.1.7, Assets/UMA; penerus UMA 2, API sama): DynamicCharacterAvatar, ras "Human Female 3.0"/"Human Male 3.0", wardrobe recipe, DNA; satu kerangka bersama untuk semua usia.
- Atlas tekstur UMA maks 1024 di setelan Sedang.
- Resep karakter disimpan lokal (lihat ProfileStore bila sudah ada).

## Animasi
- Mixamo, rig Humanoid, Animator Controller CharacterBase.

## Aset 3D
- Blender lewat MCP for Blender (tidak aktif default di proyek ini; nyalakan hanya bila prompt butuh).
- GLB via glTFast untuk model ber-rig/PBR. FBX hanya dengan animation_type humanoid atau generic.
- Material PBR dari ambientCG dan Poly Haven (CC0). Catat sumber dan lisensi.
- Gaya semi-realistis terinspirasi inZOI, tanpa menyalin aset/nama/UI/logo.
- LOD Group untuk model kota dan karakter.

## Hemat token
- Jangan baca file .fbx/.glb/.png. Cek aset lewat Unity MCP (info importer, jumlah tris) saja.
- File .meta hanya dibaca bila memperbaiki referensi aset yang rusak.

Acuan: docs/GDD.md [GDD-04], [GDD-06], [GDD-10]; docs/tech-stack.md [TS-01].
