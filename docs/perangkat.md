# Perangkat uji

## HP anak — Samsung Galaxy Note 8
| Item | Nilai |
|---|---|
| Model | SM-N950F (greatlte) |
| Android | 9 (API 28) |
| SoC / GPU | Exynos 8895 / Mali-G71 |
| RAM | 5,2 GB (MemTotal 5.467.264 kB) |
| Layar | 2960×1440 fisik, aktif 2220×1080 |
| Graphics API | Vulkan |

## Hasil uji
| Tanggal | Build | Scene | FPS | 1% low | Memori (MB) | Bukti |
|---|---|---|---|---|---|---|
| 2026-12-09 | KotaKecilku-dev.apk (dev, 42,9 MB) | Boot | 30,0 | 29,8 | 124 / 229 | docs/screenshots/p05-hp-overlay.png |
| 2026-12-10 | KotaKecilku-uma-dev.apk (dev, 449,9 MB) | Test_UMA | 30,0 | 28,2–29,5 | 2 010 (Unity) / PSS 1 583 | docs/screenshots/p09-hp-test-uma.png, docs/anggaran-performa.md |

Catatan: 30 fps di sini adalah batas bawaan Unity di Android (`Application.targetFrameRate` belum diatur), bukan batas kemampuan HP. Target 60 fps di setelan Sedang diatur nanti bersama setelan kualitas.
