# 余烬圣堂

余烬圣堂是一个战锤 40K 粉丝自由探索场景。外庭、圣堂大门、建筑外侧、中殿与玫瑰窗展区相连。星际战士和人类战士共用第三人称操控，可在行走中切换。内厅展出星际战士原始模型和 Holokat 锁子甲。

## 启动

在仓库的 `40k/exhibition` 目录执行以下命令。需要 Node.js 22.12 或更新版本。

```sh
npm ci
npm run build
npm run preview
```

打开终端显示的本地地址。首次加载包含 GLB 模型、HDR 环境贴图和物理 WASM。出现主菜单后选择「新游戏」，浏览器将保存在外庭或中殿的探索进度和当前角色。部署时以 HTTP 或 HTTPS 提供 `dist/` 中的静态文件。WebGPU 需要 HTTPS 或 localhost。

| 操作 | 按键 |
| --- | --- |
| 移动 | WASD 或方向键 |
| 环绕视角和拉近镜头 | 按住鼠标拖动和滚轮 |
| 疾跑、跳跃 | Shift、空格 |
| 切换角色 | 1、2，或点击角色按钮 |
| 暂停、继续 | Esc，或点击暂停和继续按钮 |

触屏用左侧虚拟摇杆移动，在右侧拖动转向，双击跳跃。两侧可以同时使用。点击左上角状态栏切换角色，右上角可暂停和前往外庭或圣堂。设置里可以调节音乐、音效、全屏和画质。网址参数 `?renderer=webgl2` 可指定兼容后端，`?quality=balanced` 可初始选择流畅档。

## 界面移植

`tools/stage-ui.mjs` 校验 `../ui-upstream/` 中的原始文件，通过导入记录解析场景与预制件的贴图、锚点、偏移和图层。为首屏无损导出羊皮纸和徽标的图集单帧。原始贴图随构建保留，运行时按需上传可见资源。印在原图中的非标题文字在运行时局部处理，再由 PlayCanvas 文本元素绘制中文。

`src/interface.ts` 使用 PlayCanvas Screen Space、Element 与 ElementInput，移植了菜单选择动画、设置、继续游戏、暂停操作、区域通告和探索提示。独立 UI 相机以画布分辨率渲染，动态降采样只作用于 3D 场景。探索版的人物、传送和触屏输入接到同一套界面。

## 引擎与资产

- 使用锁定的 PlayCanvas Engine 2.24.3。生产网页通过 import map 加载 npm 官方包的完整 `playcanvas.min.mjs` 文件，并由 `Application` 初始化组件体系。第三人称脚本直接来自官方发行包。
- 使用官方渲染、动画、静态批处理与 Ammo 物理。网页优先初始化 WebGPU，兼容 WebGL 2。高画质使用多重采样、SSAO、泛光、ACES 2 色调映射和三段级联阴影。流畅档保留 PBR、阴影和雾，减少额外渲染步骤。两档均保留角色网格，帧率持续偏低时调整渲染分辨率。
- 原档仍在 `../upstream/`。构建根据 `../SOURCE-MANIFEST.json` 校验和复制展出的原始 GLB。运行版 `assets/marine-playable.glb` 复用原项目骨骼绑定和步态解算，新增待机、步行、疾跑、跳跃动作。原模的 270,268 个三角面及十张 PBR 贴图完整保留，嵌入贴图逐张校验一致。
- `assets/cathedral.glb` 来自 Astartes 原始教堂脚本。保留五跨肋拱、玫瑰窗、彩窗及红毯，将 Blender 顶棚程序纹理烘焙进 GLB。石材程序节点以 glTF 材质导出，新增外庭使用 PBR 石材贴图。地面、墙体、门洞和展台使用 Ammo 静态碰撞体。
- 原始模型和网页运行版分别保存。运行版源文件和官方辅助库的 SHA-256 记录在 `assets/SOURCES.json` 与 `public/engine/SOURCES.json`。直接发布 `dist/` 时，引擎、WASM、模型和纹理均随包提供。

## 浏览器验证

使用 Chromium 打开生产构建，验证了菜单、设置、继续游戏、人物切换、暂停、传送和手机模拟器双指操控。场景走测覆盖进出圣堂、跳跃落地和侧墙碰撞。云端默认通过 WebGL 2 在 SwiftShader 上运行，触屏模拟走测在 820 × 462 时抽样约 8–11 FPS。硬件加速与实机性能需要在目标设备上测量。

## 重新导出

使用 Blender 4.3.2 执行 `blender -b --disable-autoexec --factory-startup -t 2 --python-exit-code 1 --python tools/export-world.py` 可重新导出圣堂与可操控星际战士。脚本从 `../upstream/astartes` 读取源文件，输出到 `assets/`。

`tools/bake-lighting.html` 使用 PlayCanvas 的环境光预滤实现。将它临时复制到 `dist/`，通过本地预览打开 `/bake-lighting.html`，下载预烘焙文件并替换 `assets/courtyard-ibl.bin`。该文件包含 512×512 RGBP 环境光照图集及六张 256×256 RGBP 天空立方体面。重新生成资源后更新 `assets/SOURCES.json` 对应哈希。

## 署名

- 星际战士模型由 Janovich 创作，使用 CC BY 4.0。角色运行版重新绑定并添加了动作。圣堂几何、纹理、骨骼及步态脚本来自 Astartes 项目。 [原始署名与许可](../upstream/astartes/docs/THIRD-PARTY.md)
- 人类战士、锁子甲和动作重定向数据来自 Holokat 资产库。原始动作来自 Quaternius Universal Animation Library。 [Holokat](../upstream/generic-assets/LICENSE) · [Quaternius](../upstream/generic-assets/licenses/UAL1-License.txt)
- HDR 天空及外庭石材来自 Poly Haven，使用 CC0。 [天空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) · [墙砖](https://polyhaven.com/a/castle_brick_02_white) · [铺地](https://polyhaven.com/a/cobblestone_floor_07)
- PlayCanvas 使用 MIT 许可。Ammo、glslang 和 TWGSL 运行文件取自同一官方版本，出处列于辅助库清单。 [PlayCanvas v2.24.3](https://github.com/playcanvas/engine/tree/v2.24.3) · [辅助库清单](public/engine/SOURCES.json)
- 原版 UI、菜单音效和音乐来自 Burned Games 的 Gold 版本。两段 WAV 背景音乐以 AAC 编码供网页播放。 [源提交](https://github.com/Burned-Games/W40K-TLM/tree/d78a98b3c06891b161398a053e99c3fc1c6fabab) · [原项目许可](../ui-upstream/LICENSE)
- 中文界面使用 Noto Serif CJK SC 字体子集。 [字体许可](public/ui-font/LICENSE.txt)
