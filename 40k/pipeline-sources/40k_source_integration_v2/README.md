# 战锤40K 原始攻击 / 建筑 / 素材 / 碰撞联合截取包 V2

适用工程：余烬圣堂，`xuexiao` 的 `projects/40k-playcanvas` 分支，当前核查基线 `1249cf8`。唯一新增来源为战锤40K同人项目 [The Last Marine](https://github.com/Burned-Games/W40K-TLM/tree/d78a98b3c06891b161398a053e99c3fc1c6fabab)，锁定 Gold 的指定提交，不是官方商业游戏。原始资产与运行版分离。

## 范围

- attack：原始玩家攻击、武器、状态和动画相关脚本、原始角色和游戏内攻击预制件；不运行原版引擎。
- architecture：三个原始区域的场景、建筑、道具、原始布局、门与拉杆、环境灯光。
- collision：原始静态碰撞、碰撞网格、触发器、可破坏物及地图碰撞预制件；保留源坐标和变换。
- materials_vfx：原始模型依赖、材质、纹理、HDR、着色器、粒子及视觉特效。
- ui_control：原始 HUD、控制、镜头、加载及所需 UI 资源；不恢复关卡、任务、商城、升级、奖励等系统。
- audio：选定原始游戏音效 WAV，仅按授权使用。

`sources.json` 是依据已读取的上游完整 Git 目录建立的选择规则；目录规则会保留模型配套的纹理、二进制与导入描述。完整上游场景和部分脚本含无关系统引用，保留作证据，不能整体直接移植。`original_samples/` 中只有少量已校验的原始脚本文本；其余源文件需运行获取脚本取得。该 ZIP 是获取工程，不是完整素材库存或已接入 APK。

## 获取与打包

需要 Python 3.10+、Git、Git LFS（如有 LFS 文件）以及网络或已有上游 Git 缓存。将 ZIP 解压后运行：

```sh
python fetch.py --output workspace
python pack.py --workspace workspace --output 40k_original_selected.zip
```

只获取部分资源示例：`python fetch.py --only architecture collision --output workspace-world`。使用已有仓库避免重复下载：`python fetch.py --local-repo /path/to/upstream --output workspace`。只列计划不取文件：`python fetch.py --plan`。所有原始文件按路径保存，Git blob 和 SHA256 检查结果写入 report.json。缺失项导致非零退出；打包仅允许完整报告。获取脚本不会执行 Lua、TeaScene 或其他上游程序，也不写入现有游戏仓库。网络受限时使用已有上游仓库。

## 交付边界

保留许可证和作者署名；仓库的代码许可不自动覆盖第三方素材、音乐或战锤 IP。授权未确认的资源先保留在私人审核目录，不公开分发。原版 Coffee/Tea 引擎的格式需要适配 Godot 4.7.2，不能把脚本复制进去就视为可运行。详见 INTEGRATION.md。
