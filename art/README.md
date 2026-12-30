# 101 Okey ve Batak görselleri

Hepsi kendi üretimimiz: 3B modeller Blender ile (Python, işlemcide) çizilir.

```
pip install bpy pillow numpy scikit-image svg.path
python art/masa.py ham          # ham renderlar, yaklaşık 5 dakika (ad vererek tek tek: ham K_kupa raf)
python art/build.py ham         # public/oyun/*.webp
```

Kartın arkası elle çizilmiş SVG'dir: `public/oyun/kart-arka.svg`.
