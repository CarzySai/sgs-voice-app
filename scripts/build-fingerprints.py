#!/usr/bin/env python3
"""build-fingerprints.py - 从 card-templates/ 构建指纹库 JSON（纯 Python 实现）"""
import os
import json
from PIL import Image

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARD_DIR = os.path.join(BASE, 'card-templates')
OUT_FILE = os.path.join(BASE, 'app', 'fingerprints.json')


def compute_dhash(image_path):
    """计算 64-bit dHash"""
    img = Image.open(image_path).convert('RGB')
    # 缩放到 9x8
    img = img.resize((9, 8), Image.LANCZOS)
    # 转灰度
    gray = img.convert('L')
    pixels = list(gray.getdata())

    # 计算 64-bit 差值哈希
    hash_str = ''
    for y in range(8):
        for x in range(8):
            left = pixels[y * 9 + x]
            right = pixels[y * 9 + x + 1]
            hash_str += '1' if left > right else '0'
    return hash_str


def main():
    fingerprints = []

    if not os.path.exists(CARD_DIR):
        print(f"❌ 目录不存在: {CARD_DIR}")
        return

    folders = sorted([
        d for d in os.listdir(CARD_DIR)
        if os.path.isdir(os.path.join(CARD_DIR, d))
    ])

    print(f"扫描 {len(folders)} 个武将文件夹")

    for folder in folders:
        # 提取 slug（去掉编号前缀 "01-"）
        parts = folder.split('-', 1)
        if len(parts) != 2 or not parts[0].isdigit():
            print(f"⚠️ 跳过非标准文件夹: {folder}")
            continue
        slug = parts[1]

        img_path = os.path.join(CARD_DIR, folder, f"{slug}-1.jpg")
        if not os.path.exists(img_path):
            print(f"⚠️ 跳过（无图）: {folder}")
            continue

        h = compute_dhash(img_path)
        fingerprints.append({
            "slug": slug,
            "hash": h
        })
        print(f"  ✓ {slug:<24} {h[:16]}...{h[-16:]} ({len(h)} bits)")

    os.makedirs(os.path.dirname(OUT_FILE), exist_ok=True)
    with open(OUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(fingerprints, f, ensure_ascii=False, indent=2)

    print(f"\n✅ 完成：{len(fingerprints)} 个指纹 → {OUT_FILE}")


if __name__ == '__main__':
    main()
