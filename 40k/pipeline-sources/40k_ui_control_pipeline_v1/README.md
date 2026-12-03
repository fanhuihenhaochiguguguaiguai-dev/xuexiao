# 40K UI & Control Pipeline V1

按 40k_asset_pipeline_v2 / 40k_animation_pipeline_v1 的结构提供原始源码获取工程。目标为安卓独立游戏；不生成网页，也不导入或启动其他引擎。此 ZIP 不是原始素材本体，不是可安装 APK。

## 获取内容

- 主资源：Burned Games / W40K-TLM Gold 固定提交。原始 UI 贴图、图集、导入记录、菜单及 HUD 的 Lua、设置/加载/署名场景、对话/提示/任务/工坊预制件和相关逻辑；人物、移动、镜头、交互及分层动画控制源码。
- 独立候选（仅当最终采用 Godot 4 时考虑）：GDQuest 第三人称控制器（保留项目依赖）、MarcoFazioRandom 触屏虚拟摇杆、Phantom Camera 镜头插件。固定版本归档，不自动启用。
- 原版 Lua/TeaScene/prefab 属于原游戏引擎格式，不能直接运行于 Godot。它们是原始美术、布局与逻辑参考，而非原生 Android 即插即用控件。
- 原游戏引擎、关卡资产和人物模型不重复获取；人物骨骼/动画用已有动画获取包。原版控制/场景脚本可能引用范围外资源，保留原始引用，不能声称已获得完整原游戏运行依赖。音频不在本包范围。

## 执行

需要 Python 3.12、Git、Git LFS（如上游使用）以及可访问 GitHub 的网络。

```sh
python fetch.py --output workspace
python fetch.py --review --output workspace
python pack.py --workspace workspace --output 40k_ui_control_sources.zip
```

第一条仅获取原版；第二条额外获取原生候选。也可 `python fetch.py --review --only native-touch-joystick` 单独获取。默认目标为 `workspace/upstream/<id>/`，`workspace/report.json` 记录固定提交、原始路径、SHA256、模型依赖问题及失败状态。`pack.py` 只打包有成功记录且通过文件哈希复核的资源，不包含 .git。报告标明哪些未取得，不能把下载成功等同于接入成功。

将这些文件复制到一个独立的 GitHub 分支根目录后，可手动运行 Actions「Acquire original 40K UI and controls」，在 Artifacts 下载获取结果。不要覆盖现有游戏入口或构建脚本。缺少依赖或下载失败时保留报告，不发布为完整成功包。

## 接入原则

只保留一套 UI、一套移动控制器、一套输入路由、一套镜头和一套动画控制体系。Godot 只是候选，未确认引擎前不改变已有游戏。原版战锤 UI 美术不换风格；移动/触摸逻辑适配为原生引擎事件。原版场景/预制件内引用的外部文件需在实际移植阶段追踪。控制项目的演示角色不是战锤角色。原始资源许可随源保留，战锤 IP 和第三方美术单独核查，不默认上传公开仓库。

## 来源

详见 sources.json；每个来源均固定到具体提交。运行获取脚本前可自行审核。获取脚本不执行任何上游游戏代码。
