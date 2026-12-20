# 龙子湖校区资料与资产索引

## 场地和比例

- 地图数据 © OpenStreetMap 贡献者，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。[版权及署名](https://www.openstreetmap.org/copyright) · [学校用地轮廓](https://www.openstreetmap.org/way/182722924)。src/footprints.json 为随本项目提供的派生空间数据，按相同 ODbL 1.0 条款提供。未打包地图瓦片或商业卫星底图。
- 地图查询范围 113.7883,34.7985 至 113.7965,34.8056。取校园附近小范围平面近似 X=(经度−113.7923)×91508，Z=(34.8021−纬度)×110940。变换到校园轴向 x=0.826X−0.564Z+28，z=0.564X+0.826Z。每单位约一米。轮廓 0 校界，7 球场区，19–22 北区，23–29 乐群楼片区，30 弯曲长廊地带，31 图书馆，32 南侧行政建筑，33–37 教学组团，39 看台，40 田径场内场。调用 node tools/dimensions.cjs 可重算平面尺寸。
- [校园全景](https://www.ivrpano.com/p/2b89e1f8b87d40ad)，郑州微展。选用场景序号 0 南门、1 杏坛路、9 图书馆南广场、10–12 服务厅和阅览空间、20 田径场入口、33 励志楼、37 乐群楼、50 与 52 航拍。重点对照 0 正面和侧面的校名墙、石材分缝、灰蓝窗框、双塔连桥，37 正面的橙色矩形框和空调，52 航拍的折线宿舍、红色屋脊及弧形盖廊。全景仅用于目视参考，无全景原图或贴图再分发。时间、翻新和地图精度可能造成差异。
- 目标参考的[抖音短链](https://v.douyin.com/m3G6S8t8bEs/)解析到作品 7513908481935576374，当前环境未能播放。未声称逐镜对照，也没有使用其游戏素材。
- 底图校界外包约 518 × 581 米。附加可走范围包含南侧街道。底图给出的行政楼与连桥外包约 177 × 32 米、图书馆外包约 80 × 82 米。建筑高度由楼层数、窗台和门高推算。教学楼按每层约 3.73 米，宿舍按约 3.23–3.31 米，图书馆按约 3.95 米。楼层、道路宽度、绿化、局部院落、室内和简化碰撞存在误差。数值为建模依据，不能当作竣工数据。
- 七列折线住宅保留各自外墙拐点，按边长划分开间，屋面按对边中线铺设。西区分别提取长边的中心、朝向和进深，两端附楼、楼梯核心及连桥按分区调整。曲线盖廊的开敞通行位置和商铺按游戏需求推定。没有将所有楼栋生成为一个重复预制件。

## 可分发资源

- [Three.js](https://github.com/mrdoob/three.js) 0.170.0，MIT，见 assets/THREE-LICENSE.txt。使用 WebGLRenderer、GLTFLoader、AnimationMixer、骨骼复制及实例化绘制。
- [EZ Tree](https://github.com/dgreenheck/ez-tree) 1.1.0，MIT，见 assets/Tree-LICENSE.txt。树型、树皮和叶片经工具离线处理为共享网格与中远景代理。
- [Poly Haven](https://polyhaven.com/license) CC0。asphalt_02、concrete_pavement、grass_ground、red_brick_03、concrete_wall_004、cobblestone_pavement、kloofendal_38d_partly_cloudy_puresky。具体资源地址见 https://polyhaven.com/a/ 后接各项名称。tools/acquire.py 记录了来源、分辨率和校验步骤。
- [马善政楷书](https://github.com/google/fonts/tree/main/ofl/mashanzheng)，SIL OFL 1.1，见 assets/OFL.txt。标题、校名用字已取子集。其余中文为本地系统字体。
- 人物采用 [Three.js 演示的 Soldier.glb](https://threejs.org/examples/models/gltf/Soldier.glb) 中的 Adobe Mixamo Vanguard 角色及动作。参见 [Adobe Mixamo 使用说明](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html)。分发限已集成的游戏，不单独分发原始角色或动作。背包、反光条、黄豆仔外观、青龙、幻想载具和动作叠加由脚本完成。

## 方法依据

[3D Gaussian Splatting](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/) · [Nerfstudio 自采数据准备](https://docs.nerf.studio/quickstart/custom_dataset.html) · [Spark](https://sparkjs.dev/) · [Three.js 角色与场地交互示例](https://threejs.org/examples/games_fps.html) · [Rapier 角色控制说明](https://rapier.rs/docs/user_guides/javascript/character_controller/)。

公开视点不具备完整、可再分发且相互重叠的标定影像覆盖。此版使用几何重建、程序化窗面、共享材质、植被实例和分区细节分级。游戏没有使用高斯扫描、远程视频、实景照片背景或神经渲染模型。

