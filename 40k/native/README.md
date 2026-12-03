# 余烬圣堂安卓原生工程

使用 Godot 4.7.2 Mobile/Vulkan 渲染、GDScript、CharacterBody3D 和原生 Control。安卓导出为 ARM64 APK。

## 构建

需要 Node.js 22、Python 3、Git、Git LFS、curl、FFmpeg、Godot 4.7.2、Android SDK 35、Build Tools 35.0.0 和 JDK 21。

先在 ../exhibition 执行 npm ci 与 npm run build，再执行：

```sh
node tools/stage.mjs
godot --headless --editor --import --quit
godot --headless -- --smoke
godot --headless --export-debug Android build/ember-cathedral.apk
```

在 Godot 编辑器设置中配置安卓 SDK 与 Java SDK 路径，并安装同版 Android 导出模板。测试包使用开发签名，密钥不入库。发布商店需要配置持久发布密钥。

stage.mjs 从已有归档复制角色、圣堂、材质和 UI，通过固定源提交获取三个完整 glTF 场景的依赖。资源保存在 assets/，校验记录为 assets/MANIFEST.json。再次构建会重新生成资源。背景音乐转换为 Godot 原生 Vorbis 格式，原图像素与模型拓扑保留。中文菜单使用完整 Noto Serif CJK SC 字体，徽标保留英文。

## 操作

左侧触屏摇杆移动，推满疾跑。右侧拖动转向，双击或点击跳跃。状态栏切换角色。方向键 W A S D、Shift、空格、鼠标左键拖动可用于桌面走测。右侧区域按钮进入其他场景。场景沿同一地面展开，支持步行经过，按距离后台读取并卸载。

## 当前验收范围

本工程是原生迁移开发版。已接入圣堂、三套原场景、23 个原模展品、双角色、待机/行走/疾跑/跳跃、相机碰撞、虚拟摇杆、暂停、设置与存档。点击「查看原模展品」可逐项查看原始道具与建筑构件。外庭柱廊采用原始立柱的 MultiMesh 实例。资源通过 Godot 导入，使用其网格 LOD 和共享资源缓存。尚需目标安卓设备对场景布局、碰撞、阴影、内存、温度及稳定帧率逐项验收。宫殿等独立建筑、其余动作、完整入场/退出序列与全部上游工具尚未全部接入。引擎按功能裁剪需在功能稳定后构建自定义导出模板。

完整来源与许可随包保存在 assets/licenses/，包括 Burned Games、Janovich、Holokat、Quaternius 与字体声明。上游程序化建筑生成器保留在 ../upstream/，需要单独审核与导出后才能用于运行场景。
