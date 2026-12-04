# 余烬圣堂：安卓原生开发版 0.5

分支为 `projects/40k-playcanvas`，未将游戏合并进 main。Godot 4.7.2 Mobile/Vulkan、ARM64 APK，无 WebView。原模型、纹理/PBR、骨骼、动作及许可保留。

## 构建

需要 Node.js 22、Python 3.12、FFmpeg、Godot 4.7.2 及同版 Android 模板、SDK/Build Tools 35、JDK 21。先在 ../exhibition 执行 npm ci 和 npm run build，在本目录执行：

```sh
python -m pip install -r tools/requirements.txt
node tools/stage.mjs
node tools/verify-source.mjs
godot --headless --editor --import --quit
godot --headless --script tools/cook-collisions.gd
python tools/runtime-roots.py
godot --headless --script tools/dependency-export.gd
godot --headless -- --smoke
godot --headless --script tools/verify-touch.gd
godot --headless --script tools/verify-combat.gd
godot --headless --export-debug Android build/ember-cathedral.apk
```

编辑器中配置 Android/Java SDK。CI 为 .github/workflows/40k-native.yml。本地包沿用开发签名，密钥不入库；CI 的临时签名不能保证覆盖安装本地包。尚非商店正式签名版本。

## 资源接入

40k_source_integration_v2.zip 提供抓取规则，固定 Last Marine 提交 d78a98b3c06891b161398a053e99c3fc1c6fabab。已抓取并逐文件校验 1,243 项完整依赖。../source-integration-v2/MANIFEST.json 记录原路径、SHA-256 和仓库规范副本，相同内容复用已有归档。tools/restore-source-v2.py 输出目录 可恢复完整原树并校验全部哈希。只解析原 Lua/TeaScene 数据，不运行上游引擎。

三名可选人物保留原貌。原版极限战士保留 68 关节及 32 段动作，接入原武器伤害、三连发、散射、弹匣、换弹、近战延迟/冷却、子弹/枪口/命中特效及音效。可主动生成原敌人模型作为训练目标，无强制任务、波次或奖励。子弹射线被墙壁阻挡，武器切换保持各自弹匣。另两个人物没有匹配原武器动作，尚未启用其攻击。

AnimationTree 连续混合待机/行走/疾跑，上身攻击/换弹保留下身步态。人类战士接入原起跳/空中/落地动作；原极限战士缺少跳跃片段，能物理跳跃，但未伪造原版跳跃动画。未选中人物停止更新。旧高精度星际战士保留既有补充骨骼，不能冒充源模型自带动作。

六个目的地：圣堂外庭、巢都、工业区、要塞及两张原版建筑地图。前三张外部地图使用源工程 575/195/36 个静态箱体碰撞，另两张在构建阶段烘制原网格碰撞。出生点、地面保持源数据；不再给每个装饰网格现场生成碰撞。区域模型和碰撞后台读取，按原包围盒及入口流送。

原大厅纹理、布局、24 FPS 图集动画及 HUD 锚点保留。中文使用独立派生图及字体覆盖，设置可切换原图语言。原摇杆、多点触控、转向、跳跃、射击、换弹与人物/区域选择统一由 Godot 渲染和交互。横屏 expand、沉浸、edge-to-edge，宽屏 HUD 贴边，3D 渲染不降分辨率。

操作：左侧摇杆移动，推满疾跑；右侧空白拖动转向；按住射击。桌面 W/A/S/D、Shift、空格移动，F 射击、R 换弹、Q 换武器、U 近战。

## 保真优化与依赖裁剪

保留庭院 349 个实例的 44 组空间 MultiMesh、自动视锥剔除、物理插值和区域卸载。新增弹体/枪口/命中对象池、共享音频/资源、大厅及加载动画的 AtlasTexture 复用。纹理只合并源字节及全部导入参数相同的项；颜色空间、法线及压缩设置不同则不合并。弱缓存允许卸载。当前 29 组、35 份纹理可共享，不修改原文件。

runtime-roots.py 根据生产脚本及动态加载契约声明根；dependency-export.gd 递归遍历实际资源引用，生成导出配置与 build/dependency-report.json，记录根、边及字节数。已退出生产调用链的道具轮播、全 UI 检查图库、KinemIQ 检查器不再进入 APK，原档及校验工具保留。许可始终随包。

没有降低贴图尺寸、近景面数、渲染分辨率或阴影配置。未采用未经验证的遮挡代理、新 LOD 或光照重烘焙。仍使用官方引擎模板，尚未完成引擎二进制模块裁剪。旧组装宫殿继续停用，未冒充原始完整宫殿地图。创作工具源码不能作为可玩地图统计。

## 90/120 与验收边界

设置只有 90 FPS、120 FPS 两档。AndroidRuntime 在 UI 线程请求相同物理分辨率的匹配刷新率，系统可能因屏幕/功耗/温控限制拒绝。模式与实测值分别显示，不把上限当成绩。30 秒报告含平均帧率、真实帧时 P95/P99、超预算帧、内存、GPU、刷新率及分辨率，可复制。两档画质相同。

源校验覆盖 180 帧原图像素、模型哈希、270,268 面角色及内嵌纹理/PBR、原动作采样。走测覆盖五张外部地图加载落地、攻击/换弹/墙壁阻弹/近战/弹匣保持/暂停，以及 1280×720、2340×1080、2400×1080 下多指移动/转向/射击。

固定视角、1280×720、相同光照、Idle 0.3 秒的桌面前后截图用于视觉回退检查，不能替代所有场景或原上游引擎对照。云机只有 llvmpipe 软件渲染，没有安卓手机连接；软件帧时只能作诊断，不能证明手机稳定 90/120 FPS。真机持续帧率、显存、发热、手感及刷新率切换仍待验收。
