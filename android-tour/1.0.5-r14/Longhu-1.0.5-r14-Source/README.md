# 龙湖余晖 · 安卓校园版 1.0.5

这是可编辑的安卓工程。游戏源码在 src，安卓入口、清单、图标与 R8 规则在 android，运行素材和许可证在 assets，构建、检测脚本在 tools。应用标识 org.longzihu.afterlight，内部版本号 14（对外 1.0.5）。安装游戏无须登录。安卓 8.0 以上需要支持 WebGL 2 的系统 WebView。

## 在 Linux 构建

准备 Node.js 22 或 24、npm、JDK 17、Python 3、Android SDK Platform 35、Build Tools 35.0.0、Bash、zip、unzip、gzip。将 ANDROID_HOME 设为 SDK 根目录。可用 ANDROID_PLATFORM 指定 android.jar，ANDROID_BUILD_TOOLS 指定含 aapt 和 lib/d8.jar 的工具目录，ECJ 指定可选 Java 编译器。

将同版 Longhu-1.0.5-r14-Android.apk 放在解压后的工程目录旁，脚本会从中读取并校验集成的第三方骨骼角色，无须联网取模型。也可用 LONGHU_APK 指定路径。缺少该 APK 时，首次构建由 tools/acquire.py 从 Three.js 官方示例取得相同哈希的模型。授权限制下不单独分发原始角色。其余运行资源已包含。仅首次安装 npm 依赖需要网络或本地缓存。

在工程根目录执行以下命令。签名使用自己的 PKCS12 文件。自行签名无法覆盖原签名版，请用单独测试机或独立用户环境，以免影响旧档。

```sh
npm ci
npm test
export AFTERLIGHT_KEY="$HOME/longhu-dev.p12"
# 首次自建签名时执行，口令由 keytool 交互输入
keytool -genkeypair -keystore "$AFTERLIGHT_KEY" -storetype PKCS12 -alias campus -keyalg RSA -keysize 3072 -validity 10000
read -rs -p '签名口令 ' AFTERLIGHT_PASSWORD
export AFTERLIGHT_PASSWORD
bash tools/release-android.sh
unset AFTERLIGHT_PASSWORD
```

输出在 android-release/1.0.5-r14/Longhu-1.0.5-r14-Android.apk。已有签名时跳过 keytool。仅重建游戏内容可运行 npm run build。勿在源码目录保存签名或密码。

## 验证与维护

npm test 运行静态检查、路线和存档回归。发布脚本检查 DEX 绑定的资源摘要、离线资源、CRC、签名、对齐与包名。可选的触控模拟使用 Chromium 与 Playwright 1.62.1，测试机需另装，可通过 CHROME 指定 Chromium 可执行文件。

```sh
npm install --no-save --package-lock=false playwright@1.62.1
mkdir -p checks
CHECK=1 node tools/bundle.cjs
MOBILE=1 node tools/touch14.cjs
MOBILE=1 node tools/touch17.cjs
MOBILE=1 node tools/touch18.cjs
MOBILE=1 node tools/touch19.cjs
MOBILE=1 node tools/touch21.cjs
MOBILE=1 node tools/touch22.cjs
MOBILE=1 node tools/courts22.cjs
(cd android-release/1.0.5-r14 && node smoke.cjs)
```

最后一项从已签名 APK 读取数据在离线浏览器中检查启动、触控和存档。发布脚本重新生成不带测试接口的内容。Android 真机安装、系统 WebView 版本及发热帧率应另测。建筑坐标在 src/footprints.json，动力和存档在 life.js，连廊在 paths.js，门牌映射在 addresses.js，宿舍及教学楼在 housing.js、rooms.js 与 academy.js，交互在 facilities.js 与 pocket.js，天气和学生在 climate.js 与 students.js。

水道与桥面在 riverside.js，湖岸座椅在 furniture.js，门厅、楼梯和电梯在 cores.js，公共洗浴设施在 wash.js，两类实训教室在 training.js。新增路径测试在 tools/campus17.js。

行政楼大厅由 office.js 和 landmarks.js 装配。树冠净空在 landmarks.js 与 render.js，教学区凸面与两侧门廊在 cores.js、paths.js。图书馆中庭、服务设施和体育馆内场在 library.js、interior.js、hall.js 与 arena.js。黄豆仔外观在 mascot.js。tools/campus18.js 检验教学楼通行、教室树冠净空和行政大厅。tools/touch18.cjs 可额外传入由旧游戏普通漫游导出的测试存档文件路径 SAVE_FIXTURE。默认无需该文件。

## 周末同游

首页选择「周末同游」。点「环境」可选择球衣或沿用带救援背包的四套盔甲配色。左侧手册提供活动、委托和车辆定位。校园内的南门停车点可以驾车，街区商店步行进入，靠近店员交谈。运动公园的球友在各球场的入口处。篮球和足球按住蓄力松开，防守时靠近抢断。羽毛球与网球点按挥拍，摇杆调方向与深浅，双打搭档会自动补位。

同游使用独立存档 lh-afterlight-weekend-1。原来的自由漫游与校园探索继续读取各自的旧存档，别卸载清数据。同游服装、车位、校内设施、委托和完赛纪录都单独保存。未完成的对话与球局不保存，恢复时可在场边重新约球。集体照为游戏里的合影姿势，可用手机截图留念。

src/weekend.js 管街区通行、人物和存档，dayUI.js 管对话委托及手册，games.js 管球类比赛，dayView.js 管视角与场上显示，neighbors.js 和 actors.js 分别负责日常角色和旧角色骨骼，cityCar.js 与 transport.js 共用车轮及底盘构件，boardwalk.js 生成街区。tools/week21.js 运行运动与存档逻辑测试，tools/touch21.cjs 运行触控测试。

步行到印社或书屋背面，从西侧楼梯口上两段台阶可达屋顶，原路下楼。位置可在同游手册里标记。靠近路人打招呼，可请对方当队友或对手。到球场后选二对二或双打即可与队友上场。篮球先得 7 分胜，足球先入 3 球胜，90 秒到时按比分结算。羽毛球先得 5 分，网球先得 4 分。

## 校园幻境

首页点「校园幻境」。默认奶蛙，右侧滑动瞄准，按住发射。点下方栏切换形态或技能。连续命中不同部位可让楼体分段消失，伴随烟尘和碎片。没有路人、丧尸或人物受伤判定。重新开始或退出会还原校园。幻境不写入校园或同游存档。

src/mirage.js 管形态和输入，src/ruins.js 为本局保留临时的区段与空间遮罩，src/dreamView.js 与 realmView.js 管画面和特效。建筑破碎按格近似，掉落碎片仅用于视觉表现。校舍坐标沿用原游戏。tools/campus19.js、tools/touch19.cjs 和 tools/touch22.cjs 检查形态、清场、开洞、坍落、退出和存档隔离。

## 丧尸挑战

首页单独进入，右侧按住发射脉冲，闪电键震荡，急救键恢复。共三波，失败后可从本波重试。没有普通路人，建筑不会受损。src/outbreak.js 负责本模式逻辑，波次存档独立使用 lh-afterlight-outbreak-1。

## 云港破坏场

从首页进入。该场景单独生成，使用和校园幻境相同的触控、模型及渲染器。src/cloudGame.js 负责虚构模块支撑、碰撞、碎块、机器人与四种技能，src/cloudView.js 负责船坞画面。src/mascot.js、actors.js 处理肩扛、跑动与转身，realmView.js 负责发射特效。

npm test 包含 tools/cloud20.js 的逻辑回归。若已安装 Playwright 和 Chromium，可额外在工程根目录执行下列命令进行横屏模拟。发布时仍按上文执行 release-android.sh。

```sh
mkdir -p checks
CHECK=1 node tools/bundle.cjs
MOBILE=1 node tools/touch20.cjs
```
