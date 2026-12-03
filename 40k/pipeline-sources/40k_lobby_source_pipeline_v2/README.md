# 战锤40K移动端大厅源码获取与筛选工程 V2

本包与 40k_asset_pipeline_v2 采用同一形式：仅来源清单、获取脚本、布局/动画元数据和云端工作流，不内置下载后的图片、字体、模型或完整游戏。

## 使用
- 解压至新的私人 GitHub 仓库根目录；Actions → Acquire selected original lobby source → Run workflow。工作流只上传获取报告，不公开发布第三方素材。
- 本地或云端有网络的环境执行 `python verify.py`、`python fetch.py`（需要 Git、Python 3.10+；如遇 LFS 需 Git LFS）。原始文件下载至 `workspace/upstream-lobby/`，报告为该目录中的 `report.json`。输出目录必须不存在，已有原始文件不覆盖。
- 固定来源为 Burned-Games/W40K-TLM Gold 的提交 d78a98b3c06891b161398a053e99c3fc1c6fabab。只获取 sources.json 明确列出的原始大厅贴图、导入记录、布局场景、设置及动画 Lua 源码和许可；不运行原始 Lua 或引擎。
- ASSET-MANIFEST.json 是此前已取得的资源哈希/尺寸参考清单，不代表本包包含那些二进制文件。fetch.py 对已知原始贴图验证哈希并记录缺失；verify.py 仅验证清单和元数据一致性。

## 采用范围
直接沿用原版大厅布局和选中、入场、退出动画。五个原版菜单槽对应进入世界、继续探索、设置、制作与署名、退出。人物、建筑、材质、动作、渲染、字体、输入、存档和资源管理共用现有游戏体系；不建立独立大厅引擎。不采用关卡选择、任务进度、通关奖励、商城、抽奖或战斗 HUD。人物切换及地图继续在探索界面实现。

lobby_layout.json 保存原版布局的锚点、偏移、UV、图层等参考；animations.json 保存24 FPS动画帧参数；lobby_scope.json 定义功能取舍。原版徽标仅作为参考，正式标题使用已有游戏名。原版独立字体未确认，不增加字体下载项。cells/Base.png 和 cells/Logo.png 是派生裁剪路径，不是原始下载文件；适配时从对应原图按像素无损裁剪（Base: x3474,y5400,w579,h1080；Logo: x0,y0,w1154,h508），仅在确有需要时生成。保持原始素材不变，运行时按需选择，禁止整张图集与所有分帧重复打包。

本包仅完成离线脚本与清单检查，尚未重新联网获取或接入安卓游戏。原项目 MIT 许可须随适用源码保留，第三方资产和商标权仍需单独审核。
