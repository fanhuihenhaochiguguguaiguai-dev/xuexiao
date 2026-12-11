# 河南经贸校园 · 独立整校外观版

按用户最新要求直接批量组装，并交付独立网页。本工程从空场景重建，没有导入旧版main的校园网格或游戏代码。正式可编辑场景为 `models/HenanCampus.blend`；`LibraryExterior.blend` 为同一工程内的图书馆来源资产。

当前是覆盖校园地图范围的外观浏览初版，**没有达到精确测绘1∶1或全校照片级真实的最终标准**。已发布独立新网页：[打开整校外观版](https://henan-jingmao-exterior-rebuild.earthyaspen11.chatgpt.site/)。部署版本及公开资源校验见 `reports/web-deployment.json`、`reports/public-web-check.json`。

本次修复了PlayCanvas雾效只读属性赋值导致的初始化中断，网页与回归检查现在共用场景初始化代码。入口调整为图书馆实拍前立面近景；保留全校总览、横屏全屏和兼容模式。清理52处广场或水域内错误树木位置，其余221处改用校园照片提取的树木贴片并进行GPU实例化；位置及树高仍为估计。树木替换发生在网页加载时，正式Blender底稿未覆盖。

当前发布版本3（`scene-landscape-3`）。发现公开托管入口对带版本查询参数的脚本地址返回403，已改为普通静态路径，兼容模式选择改用URL片段。公开HTML、脚本、样式和全部5项资源共8个文件匿名请求均为200且与构建哈希一致；这项检查没有验证真实GPU画面。

![图书馆入口相机的实际模型渲染，非网页截图](previews/entry-camera-model.png)

![整校模型实际Blender渲染](previews/campus-overview.png)

## 已接入

- 原始OSM校园边界内20处建筑轮廓，使用米制坐标；常规楼层按3.9米规则组织，楼层数仍估计。
- 图书馆原生高清实拍前立面；其余楼栋使用参考照片风格的共享立面模板，未宣称逐栋完成实拍复原。
- 道路、连接步道、广场、入口台阶、看台、跑道、桥与水域。其中湖岸、部分通路、绿化及新增构造位置/尺寸为依据参考图估算。
- 独立PlayCanvas 2网页：WebGPU优先、WebGL2回退，全校总览、地点跳转、建筑信息、触控漫游相机、全屏横屏入口及本机设备报告。此阶段是外观浏览，没有第三人称人物或室内玩法。
- 39处外景及露天天井的原生分块照片已整批取回并校验。修复了一类 `%0v/%0h` 补零格式问题，5处同类失败统一恢复，没有重跑成功下载。

## 验证与限制

| 检查 | 结果 |
| --- | --- |
| 整批模型实际导出与再导入 | GLB、FBX中20个建筑ID、纹理解码、有限坐标与1毫米导出边界一致性通过，见reports/campus-reimport.json |
| 实际引擎资源加载 | PlayCanvas真实解析GLB、CPU解码纹理、创建实体、共享初始化、Null设备渲染遍历及导航逻辑通过；三种横竖屏尺寸的取景计算通过，见reports/web-engine-check.json |
| 实际模型画面 | 上图为Cycles CPU实际渲染，不冒充网页截图 |
| 浏览器图形及实体安卓 | 此会话无可控制浏览器；未做真实GPU画面、手机FPS、温升耗电验收 |
| 准确外观及尺寸 | 图书馆仍有缺失和推断，其余楼栋为参考风格复用；不可称全校实景完全还原 |
| 中国大陆网络 | 未实测；未部署至国内授权托管账户 |

当前四视角、高清三视角COLMAP试验均未形成可靠稀疏模型。随后39处批量来源完成；按用户“优先整校与网页”的最新指示，整批COLMAP后续计算取消，缓存和已提取特征保留。**没有生成完整摄影测量网格**，也没有把照片、点云或估算楼体冒充学校原始模型。

## 工程与来源

- `web/`：独立网页源码、锁定依赖与dist成品。
- `web/dist/assets/campus.glb`：正式网页校园模型；`models/HenanCampus.fbx` 为FBX导出。
- `models/HenanCampus.blend`：正式可编辑校园场景。
- `sources/osm-campus.osm`：原始公开OSM数据；© OpenStreetMap contributors，ODbL 1.0。没有复用旧校园生成网格。
- `configs/exterior-batch.json`：39处直接批量清单，15处室内或不确定场景不作为外墙输入。
- `reports/highres-inputs.json`、`exterior-source-batch.json`：分块输入来源、尺寸、哈希及批量结果。原始照片仅留忽略缓存。
- [此前图书馆材质对比与历史边界](docs/library-photo-history.md)。

VR来源：https://www.ivrpano.com/p/2b89e1f8b87d40ad 。用户授权将所给资料用于校园制作；照片源许可未独立核实，不声称CC0或无限商用授权，不在公开仓库重新发布完整原始全景。PlayCanvas许可证随网页保留。天空环境为解析生成，植物、部分湖岸和构造为估算，不冒充实拍扫描。

## AI维护

手机用户无需安装、编程或建模。AI批量执行，末尾统一验收，成功缓存跳过，异常归并修复，阶段结果推送独立分支。可复现命令：

```bash
blender -b --python tools/build_campus.py
blender -b --python tools/validate_campus.py
npm run build --prefix web
node web/check-engine.mjs
python tools/check_public_web.py
```

原生分块照片处理依赖本工程Python环境和已有公开配置缓存；输入清单保留来源。网页检查使用云环境已安装的Sharp解码器和Null设备，其通过结果不代表浏览器/安卓性能通过。
