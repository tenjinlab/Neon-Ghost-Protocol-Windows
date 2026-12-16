#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-only
# Copyright (C) 2026 Tenjin (tenjinlab)
# Neon Ghost Protocol — licensed under GNU GPL v3.0; see LICENSE and NOTICE.
"""Generate build/icon.ico (neon diamond) with Pillow."""
import os
from PIL import Image, ImageDraw

S = 256
img = Image.new('RGBA', (S, S), (5, 7, 13, 255))
d = ImageDraw.Draw(img)
d.rounded_rectangle([14, 14, S - 14, S - 14], radius=28, outline=(255, 214, 10, 255), width=10)
d.rounded_rectangle([30, 30, S - 30, S - 30], radius=20, outline=(125, 249, 255, 255), width=4)
cx = cy = S // 2
d.polygon([(cx, 52), (cx + 62, cy), (cx, S - 52), (cx - 62, cy)], outline=(255, 214, 10, 255), width=9)
d.ellipse([cx - 34, cy - 34, cx + 34, cy + 34], outline=(125, 249, 255, 255), width=8)
d.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=(255, 45, 85, 255))
out = os.path.join(os.path.dirname(__file__), '..', 'build')
os.makedirs(out, exist_ok=True)
img.save(os.path.join(out, 'icon.png'))
img.save(os.path.join(out, 'icon.ico'),
         sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print('icon ok')
