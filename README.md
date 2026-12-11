# 河南经贸校园 · 独立外观重建

用户于2026-12-11要求全部重新制作。本分支从空场景开始，不依赖旧校园模型、旧材质或旧游戏代码；只继承原始资源地址、哈希和已知调查结论。旧版main及原试玩网址保持原状态。本工程与旧版不是同一个开发版本。

**当前交付是图书馆前立面局部三维样板，尚未达到全校精确1∶1或完整建筑验收。**

## 实际产物

- `models/LibraryExterior.blend`：新建、可编辑的Blender模型。
- `models/LibraryExterior.glb`、`.fbx`：已实际重新导入验证的导出文件。
- `models/textures/library-front-derived.jpg`：由用户给定VR照片裁切的衍生立面图集；原全景不公开再分发。
- 80处独立凹进窗洞、按照片约束的曲面前立面、上部玻璃带及挑檐测试结构。源光照保留在照片中，尚非可变光照的完整PBR模型。

实际Blender三维渲染，灰黑/透明部分是未制作区域；没有给缺失部分填充虚构校园：

![同源照片机位的实际模型渲染](previews/library-front-actual.png)

![偏转角度检查实际三维形态](previews/library-oblique-actual.png)

同源机位的吻合由照片投影产生，不是独立多视角验收。偏转视角可看出曲率、窗洞和挑檐，但也会暴露摄影纹理中的固定阴影、照片前景及缺失区域；不能以一张匹配图证明完整真实三维模型。

## 照片与尺度

源入口：https://www.ivrpano.com/p/2b89e1f8b87d40ad 。继承54站、324张方向图的索引；新环境实际恢复4个拍摄站的24张方向图，详见 `reports/source-recovery.json`。同站六面不是六个独立摄影测量机位。用户之前上传的ZIP与原两张人物照片未挂载到当前环境，本阶段仅使用可恢复的VR资源，不谎称重新读过缺失附件。

采用3.9米层高规则对照片窗带间距进行比例校准，曲率与相机高度由图像推断。此规则没有提供建筑真实测量数据；当前像素角点、镜头水平、墙面进深及屋顶深度仍有估算，**尺寸验收未通过**，不宣传测绘级1∶1。侧后面、遮挡区、下部两翼、入口台阶和完整楼体未完成。

## 工具与实际验证

Blender 4.3.2；官方COLMAP Python接口pycolmap 4.2.1，CPU；OpenCV透视处理与特征检查；Shapely约束三角剖分。没有使用旧网格或AI生成的虚构建筑替代学校。

1. 校验原图SHA-256、格式、尺寸及解码；原图留在忽略缓存。
2. 四个独立拍摄站进行COLMAP小样：未得到合格稀疏模型，停止稠密重建，不反复盲跑。报告为 `reports/colmap-pilot.json`。这只说明本次选取的四站没有通过，不证明全部54站永远不能重建。
3. 另建照片约束的局部外观网格。模型早期存在窗边缺面与屋顶天空误选，经过约束三角剖分和屋顶遮罩修正；失败不扩散到其他楼栋。
4. 生成可编辑工程及GLB、FBX，实际导入Blender检查纹理、非空三维坐标及导出边界。见 `reports/export-validation.json`；通过格式检查不等于通过建筑真实性验收。
5. Cycles CPU实际渲染正面及偏转角度。不是游戏运行截图，未开始人物、玩法或APK工作。

## 验收状态

| 项目 | 状态 |
| --- | --- |
| 新工程与旧工程隔离 | 已完成；独立根提交和rebuild分支 |
| 原图真实性、导出格式和纹理加载 | 已通过对应检查 |
| 图书馆前立面照片约束样板 | 已生成；含80处窗洞 |
| 首栋完整外观及独立角度一致性 | 未通过；不可扩大为全校生产样板 |
| 精确绝对尺寸及1∶1 | 未通过；没有真实尺度和完整空间约束 |
| 全校、入口台阶、楼后及屋顶完整结构 | 未完成 |
| 手机实际引擎预览及性能 | 未进行 |

用户补充要求已生效：当前图书馆更新后直接按39处外景清单整批执行，末尾统一验收，不再逐栋小样后推广。来源、模型、失败和缺失分开记录，不把批量运行等同于全校完成。优先复用现成公开尺寸与图纸，不要求手机用户拍摄、编程或手工建模。新增有效视角前，复用本次COLMAP失败原因；不把缺少数据变成重复计算。

## AI维护命令

手机用户无需安装或运行。AI在云环境中执行：

```bash
python -m venv --system-site-packages .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python tools/fetch_sources.py scene_ef8a1b1d35eefd7f scene_c5fd9763ca141592 scene_6d97932898a28489 scene_14639954a942a1c0
.venv/bin/python tools/reproject.py
.venv/bin/python tools/prepare_front.py
blender -b --python tools/build_front.py
blender -b --python tools/validate_exports.py
```

来源公开可见不代表CC0或无限商用授权。用户明确请求将提供的照片用于校园制作，衍生纹理记录其来源；原始全景及缺失附件不另行公开传播。当前不宣称获得学校原始模型、完成摄影测量网格或取得源照片的广泛再授权。

## 本轮原生高清更新与批量工作

通过原网页公开JSON中的krpano XML，取得原生地面3200px、图书馆航拍5760px分块图像。先前1536px仅为VR版本；没有AI放大。图书馆相关3个视角使用262张可见切片，逐片解码、记录哈希，原图仍为私有缓存。当前图书馆衍生图集从1380×690更新到2760×1380，实际几何未因此变成完整建筑。

相同镜头实际渲染：

![原1536px方向图来源材质](previews/library-detail-before.png)

![原生3200px切片来源材质](previews/library-detail-after.png)

高清三视角COLMAP试验同样未形成合格稀疏模型，见reports/colmap-highres.json，不再重复相同输入。原始OSM轮廓给出约82.6×80.4米的最小外包矩形参考，但其建筑身份、轮廓细节和精度仍需交叉核对，不将此写成实测长宽高。该数据仅为原始二维地图，未导入旧校园网格。

整批范围见configs/exterior-batch.json：39个外景/露天天井视角，15个室内或不确定场景不作为外墙输入。整批来源结果和COLMAP结果将分别写入reports/exterior-source-batch.json、reports/colmap-exterior-batch.json，只有实际产生的结果才能记为完成。
