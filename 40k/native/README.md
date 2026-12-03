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

左侧触屏摇杆移动，推满疾跑。右侧拖动转向，双击或点击跳跃。状态栏切换角色。方向键 W A S D、Shift、空格、鼠标左键拖动可用于桌面走测。右侧区域按钮进入其他场景。场景沿同一地面展开，支持步行经过，按距离后台读取并卸载。「查看原模展品」逐项浏览原始道具、建筑构件和护甲。「演示下一动作」切换为人类战士并播放库中的下一段动作。大厅支持方向键与回车。

## 当前验收范围

本工程是原生迁移开发版。已接入圣堂、三套原场景、宫殿庭院、191 个原模展品、双角色、27 段人类战士动作、相机碰撞、虚拟摇杆、暂停、设置与存档。原版大厅入场、退出、标题、选中和取消选中动画按原帧序以 24 FPS 播放。烘焙后的动画页最大边长为 4096 像素，当前页随播放加载并释放。动画页中的英文印字经过局部处理，中文交互文字由原生控件绘制，标题保留英文。

宫殿庭院通过 tools/export-palace.py 复用已归档 castle-cinematic 的拱廊、塔楼和栏杆生成模块组装。颜色、法线、粗糙度及发光材质以 4096 像素贴图导出。其造型与具体布局为本项目组装结果，出处记录在 art/palace/SOURCE.json。运行时与其余场景共用导入、碰撞和按距离加载流程。外庭柱廊采用原始立柱的 MultiMesh 实例，网格使用 Godot 导入生成的 LOD 和共享资源缓存。

逻辑检查覆盖大厅入退场、动作库、全部展品、场景流送、双指输入、跳跃和暂停。桌面图形渲染检查可观察大厅动画。目标安卓设备的画质、内存、温度及稳定帧率仍需实测。其余上游工具、引擎按功能裁剪和商店发布签名尚待完成。

完整来源与许可随包保存在 assets/licenses/，包括 Burned Games、Janovich、Holokat、Quaternius 与字体声明。上游程序化建筑生成器保留在 ../upstream/，需要单独审核与导出后才能用于运行场景。
