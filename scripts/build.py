#!/usr/bin/env python3
"""build.py - 从 audio-source 复制 MP3 并按 {NNNN}{type}_{slug}-{i}.mp3 命名"""
import os
import shutil
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'audio-source')
DST = os.path.join(ROOT, 'app', 'audio')
GENERALS_JS = os.path.join(ROOT, 'app', 'js', 'generals.js')


def main():
    # 解析 generals.js 拿 id → slug + mp3 编号映射
    with open(GENERALS_JS, 'r', encoding='utf-8') as f:
        content = f.read()

    # 匹配每个武将对象
    pattern = r'\{\s*id:\s*(\d+),\s*slug:\s*"([^"]+)"[^}]*?mp3_skill1:\s*(\d+)[^}]*?mp3_skill2:\s*(\d+)[^}]*?mp3_skill3:\s*(\d+)[^}]*?mp3_die:\s*(\d+)[^}]*?\}'
    matches = re.finditer(pattern, content)
    general_map = {}
    for m in matches:
        gid, slug, s1, s2, s3, die = m.groups()
        general_map[slug] = {
            'id': int(gid),
            'mp3_skill1': int(s1),
            'mp3_skill2': int(s2),
            'mp3_skill3': int(s3),
            'mp3_die': int(die),
        }

    print(f"加载了 {len(general_map)} 个武将数据")

    # 清空目标目录
    if os.path.exists(DST):
        shutil.rmtree(DST)
    os.makedirs(DST, exist_ok=True)

    folders = sorted([d for d in os.listdir(SRC) if os.path.isdir(os.path.join(SRC, d))])
    copied = 0
    skipped = 0

    for folder in folders:
        parts = folder.split('-', 1)
        if len(parts) != 2 or not parts[0].isdigit():
            print(f"⚠️ 跳过非标准文件夹: {folder}")
            skipped += 1
            continue
        slug = parts[1]
        if slug not in general_map:
            print(f"⚠️ 跳过未识别武将: {folder}")
            skipped += 1
            continue

        g = general_map[slug]
        gdir = os.path.join(SRC, folder)

        for sub, mp3_num, type_label in [
            ('skill1', g['mp3_skill1'], 'skill1'),
            ('skill2', g['mp3_skill2'], 'skill2'),
            ('skill3', g['mp3_skill3'], 'skill3'),
            ('death', g['mp3_die'], 'die'),
        ]:
            if mp3_num == 0:
                continue
            sd = os.path.join(gdir, sub)
            if not os.path.isdir(sd):
                continue
            mp3s = sorted([f for f in os.listdir(sd) if f.endswith('.mp3')])
            for i, mp3_file in enumerate(mp3s, 1):
                src = os.path.join(sd, mp3_file)
                dst_name = f"{mp3_num:04d}{type_label}_{slug}-{i}.mp3"
                dst = os.path.join(DST, dst_name)
                shutil.copy2(src, dst)
                copied += 1

    print(f"\n✓ 完成：复制 {copied} 个 MP3 到 {DST}")
    print(f"  跳过: {skipped} 个")


if __name__ == '__main__':
    main()
