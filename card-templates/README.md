# 武将卡指纹库

请按编号顺序为每张武将卡拍照，并放到对应文件夹。

## 文件命名规则（推荐）

- `{拼音}-1.jpg`  标准正面照（必拍）
- `{拼音}-2.jpg`  侧面照 +15°
- `{拼音}-3.jpg`  暗光环境

JPG / PNG 均可，单张 200KB-1MB 最佳。

## 当前进度

37 个文件夹已就位。

## 文件夹结构

- `01-liubei/`  ← 刘备
- `02-guanyu/`  ← 关羽
- `03-zhangfei/`  ← 张飞
- `04-zhugeliang/`  ← 诸葛亮
- `05-zhaoyun/`  ← 赵云
- `06-machao/`  ← 马超
- `07-huangyueying/`  ← 黄月英
- `08-sunquan/`  ← 孙权
- `09-ganning/`  ← 甘宁
- `10-lvmeng/`  ← 吕蒙
- `11-huanggai/`  ← 黄盖
- `12-zhouyu/`  ← 周瑜
- `13-daqiao/`  ← 大乔
- `14-luxun/`  ← 陆逊
- `15-caocao/`  ← 曹操
- `16-simayi/`  ← 司马懿
- `17-xiahoudun/`  ← 夏侯惇
- `18-zhangliao/`  ← 张辽
- `19-xuchu/`  ← 许褚
- `20-guojia/`  ← 郭嘉
- `21-zhenji/`  ← 甄姬
- `22-huatuo/`  ← 华佗
- `23-lvbu/`  ← 吕布
- `24-diaochan/`  ← 貂蝉
- `25-sunshangxiang/`  ← 孙尚香
- `26-huaxiong/`  ← 华雄
- `27-yuanshu/`  ← 袁术
- `28-feng-xiahouyuan/`  ← ★夏侯渊
- `29-feng-caoren/`  ← ★曹仁
- `30-feng-huangzhong/`  ← ★黄忠
- `31-feng-weiyan/`  ← ★魏延
- `32-feng-xiaoqiao/`  ← ★小乔
- `33-feng-zhoutai/`  ← ★周泰
- `34-feng-zhangjiao/`  ← ★张角
- `35-feng-yuji/`  ← ★于吉
- `36-feng-shenguangyu/`  ← ★神关羽
- `37-feng-shenglvmeng/`  ← ★神吕蒙

## 拍完告诉我

您全部拍好后，告诉我一声"图拍完了"，我会自动：
1. 扫描所有文件夹
2. 提取每张图的指纹（哈希值）
3. 生成 `fingerprints.json` 数据库
4. 嵌入到 App 的启动加载逻辑
