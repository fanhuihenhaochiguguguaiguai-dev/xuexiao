# 战锤40K自由探索世界 · 建筑资源获取工程 V1
目标为原生安卓独立软件的世界观呈现与自由探索，不是网页，也不是闯关游戏。本工程仅获取资产与建模源码，不负责运行时引擎迁移或地图制作。

## 使用方法
Python 3.11+、Git，联网下载建议安装 Git LFS。解压到独立工程目录。

- 复用已取得的建筑 ZIP（推荐）：`python fetch.py --only last-marine-world --last-marine-zip /path/The-Last-Marine-original-buildings.zip`。
- 联网获取：`python fetch.py --output workspace`。
- 复用现有学校仓库 `40k/upstream`：`python fetch.py --existing-world /path/40k/upstream --last-marine-zip /path/The-Last-Marine-original-buildings.zip`。
- 手动合法下载的作者 ZIP 放入 `manual`，按 sources.json 的 id 命名，例如 gothic-like.zip；执行 `python fetch.py --manual-dir manual`。
- `python pack.py` 生成 40k_world_sources.zip；仅打包完成检查的来源，失败项查看 workspace/report.json。
- GitHub Actions: 将工程文件放在新分支根目录（不要覆盖现有工作流/项目），使用 workflow_dispatch。新工作流需在默认分支可见才能手动触发；也可直接本地执行脚本。

## 资源与世界范围
The Last Marine 原始三套场景、建筑柱、门与设施按固定提交归档，已取得的 ZIP 含662个源文件、27个 glTF、1个 GLB，包含场景/道具，并非28座独立建筑。保留所有原始文件及纹理依赖，原目录名 nivel 仅用于溯源；不获取原关卡推进脚本。已经归档的其他六套建模/生成源码优先复用，不重复获取角色、UI与动画工程。付费及需人工授权的来源只登记入口，不自动购买、不绕过下载限制。世界区域规划见 world_scope.json；并不代表这些区域已建成或所有所列模型已取得。

## 验证及限制
文件 SHA-256、glTF/GLB 依赖、LFS 指针检查；联网提取允许唯一大小写不匹配的依赖恢复并记录原路径，不修改模型。生成器不执行；代码与素材许可证分别核查，不自动提交资产到公开仓库。未验证的资源不得宣称可用于运行时。无闯关、任务锁、强制战斗；仅保留可自由往返的地理空间。玩家仍可保留已有移动与动作体系，但不因建筑包引入战斗系统。实际安卓引擎、碰撞、LOD、分区加载、场景布局、性能仍待实现和验收。
