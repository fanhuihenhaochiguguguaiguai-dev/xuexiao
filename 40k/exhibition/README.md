# 余烬圣堂

余烬圣堂是一个战锤 40K 粉丝自由探索场景。外庭、圣堂大门、建筑外侧、中殿与玫瑰窗展区相连。星际战士和人类战士共用第三人称操控，可在行走中切换。内厅展出星际战士原始模型和 Holokat 锁子甲。

## 启动

在仓库的 `40k/exhibition` 目录执行以下命令。需要 Node.js 22.12 或更新版本。

```sh
npm ci
npm run build
npm run preview
```

打开终端显示的本地地址。首次加载包含 GLB 模型、HDR 环境贴图和物理 WASM，请等待「进入世界」按钮可用。部署时以 HTTP 或 HTTPS 提供 `dist/` 中的静态文件。WebGPU 需要 HTTPS 或 localhost。

| 操作 | 按键 |
| --- | --- |
| 移动 | WASD 或方向键 |
| 环绕视角和拉近镜头 | 移动鼠标和滚轮 |
| 疾跑、跳跃 | Shift、空格 |
| 切换角色 | 1、2，或点击角色按钮 |
| 释放鼠标 | Esc |

触屏使用左右虚拟摇杆，双击右侧区域跳跃。可以手动切换「高画质」和「流畅」。网址参数 `?renderer=webgl2` 可指定兼容后端，`?quality=balanced` 可初始选择流畅档。

## 引擎与资产

- 使用锁定的 PlayCanvas Engine 2.24.3。生产网页通过 import map 加载 npm 官方包的完整 `playcanvas.min.mjs` 文件，并由 `Application` 初始化组件体系。第三人称脚本直接来自官方发行包。
- 使用官方渲染、动画、静态批处理与 Ammo 物理。网页优先初始化 WebGPU，兼容 WebGL 2。高画质使用多重采样、SSAO、泛光、ACES 2 色调映射和三段级联阴影。流畅档保留 PBR、阴影和雾，减少额外渲染步骤。两档均保留角色网格，帧率持续偏低时调整渲染分辨率。
- 原档仍在 `../upstream/`。构建根据 `../SOURCE-MANIFEST.json` 校验和复制展出的原始 GLB。运行版 `assets/marine-playable.glb` 复用原项目骨骼绑定和步态解算，新增待机、步行、疾跑、跳跃动作。原模的 270,268 个三角面及十张 PBR 贴图完整保留，嵌入贴图逐张校验一致。
- `assets/cathedral.glb` 来自 Astartes 原始教堂脚本。保留五跨肋拱、玫瑰窗、彩窗及红毯，将 Blender 顶棚程序纹理烘焙进 GLB。石材程序节点以 glTF 材质导出，新增外庭使用 PBR 石材贴图。地面、墙体、门洞和展台使用 Ammo 静态碰撞体。
- 原始模型和网页运行版分别保存。运行版源文件和官方辅助库的 SHA-256 记录在 `assets/SOURCES.json` 与 `public/engine/SOURCES.json`。直接发布 `dist/` 时，引擎、WASM、模型和纹理均随包提供。

## 浏览器验证

使用 Chromium 156 打开生产构建，走测了从外庭穿过大门进入中殿、切换角色、跳跃落地、侧墙碰撞及返回外庭。测试记录了角色坐标、骨骼姿态和渲染数据。云端使用 SwiftShader 软件渲染，流畅档走测约 1–3 FPS。该环境的 WebGPU 在最小画布测试中也出现驱动错误，应用已验证可自动切换到 WebGL 2。硬件加速下的帧率仍需实机测量。

## 重新导出

使用 Blender 4.3.2 执行 `blender -b --disable-autoexec --factory-startup -t 2 --python-exit-code 1 --python tools/export-world.py` 可重新导出圣堂与可操控星际战士。脚本从 `../upstream/astartes` 读取源文件，输出到 `assets/`。

`tools/bake-lighting.html` 使用 PlayCanvas 的环境光预滤实现。将它临时复制到 `dist/`，通过本地预览打开 `/bake-lighting.html`，下载预烘焙文件并替换 `assets/courtyard-ibl.bin`。该文件包含 512×512 RGBP 环境光照图集及六张 256×256 RGBP 天空立方体面。重新生成资源后更新 `assets/SOURCES.json` 对应哈希。

## 署名

- 星际战士模型由 Janovich 创作，使用 CC BY 4.0。角色运行版重新绑定并添加了动作。圣堂几何、纹理、骨骼及步态脚本来自 Astartes 项目。 [原始署名与许可](../upstream/astartes/docs/THIRD-PARTY.md)
- 人类战士、锁子甲和动作重定向数据来自 Holokat 资产库。原始动作来自 Quaternius Universal Animation Library。 [Holokat](../upstream/generic-assets/LICENSE) · [Quaternius](../upstream/generic-assets/licenses/UAL1-License.txt)
- HDR 天空及外庭石材来自 Poly Haven，使用 CC0。 [天空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) · [墙砖](https://polyhaven.com/a/castle_brick_02_white) · [铺地](https://polyhaven.com/a/cobblestone_floor_07)
- PlayCanvas 使用 MIT 许可。Ammo、glslang 和 TWGSL 运行文件取自同一官方版本，出处列于辅助库清单。 [PlayCanvas v2.24.3](https://github.com/playcanvas/engine/tree/v2.24.3) · [辅助库清单](public/engine/SOURCES.json)
