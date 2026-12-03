# 40K 上游素材归档

本独立分支归档展览项目的原始模型、建模源码、骨骼与动作素材。没有导入学校项目或改动学校主分支。原文件保留其上游路径和字节，未转换、减面或重命名。生成器未执行，其他项目依赖仍见上游说明。

[源文件清单](40k/SOURCE-MANIFEST.json)记录 8 个上游仓库的固定提交、Git blob 和 SHA-256。8 项合计 1,056 个原文件，其中 172 个 GLB。

| 目录 | 归档内容 |
| --- | --- |
| [astartes](40k/upstream/astartes) | 星际战士 `model/SM_tex270k.glb`、贴图、教堂生成 `lux_scene.py`、`build_hero4.py` 等绑定源码及完整署名 |
| [castle](40k/upstream/castle) | 城堡程序场景、生成脚本及音频来源说明 |
| [ruins](40k/upstream/ruins) | 哥特废墟、墙段与柱群生成插件 |
| [architecture](40k/upstream/architecture) | 城堡、教堂和城镇的建模源码、配置和第三方许可证 |
| [interiors](40k/upstream/interiors) | 独立的室内与楼梯 Blender 生成器、两套 GLB 样例和贴图配套 |
| [world](40k/upstream/world) | 独立的城市、地形和地牢生成器 |
| [armor](40k/upstream/armor) | 装甲搭配工具原始源码及第三方软件声明 |
| [generic-assets](40k/upstream/generic-assets) | 168 个通用护甲 GLB、带骨骼的通用人物 GLB、Quaternius 重定向动画 JSON、动作与护甲相关源码 |

星际战士的原始 GLB 可作为静态模型，文件中没有骨骼或动画。它的绑定和步态在上游 Python 源码里。通用人物的骨骼和独立动作文件属于另一套素材，未重定向到星际战士骨架。

各来源维持各自的 LICENSE 与署名，GPL 生成器独立归档。星际战士模型的 CC BY 4.0 标注来自上游署名，见 [THIRD-PARTY.md](40k/upstream/astartes/docs/THIRD-PARTY.md)。

[v2 来源与阵容清单](40k/references)保留了尚无原文件的来源。四个标为仍可下载的 Sketchfab 模型（DNC44、Saturnine、兽人船长、钛族火战士）下载端点均需登录，未取得文件。作品集展示、无明确可再分发许可的项目及商业游戏素材只记来源。见[归档范围](40k/references/archive-scope.md)。
