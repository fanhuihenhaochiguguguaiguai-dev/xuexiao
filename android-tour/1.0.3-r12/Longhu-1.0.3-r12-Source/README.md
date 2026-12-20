# 龙湖余晖 · 安卓校园版 1.0.3

这是可编辑的安卓工程。游戏源码在 src，安卓入口、清单、图标与 R8 规则在 android，运行素材和许可证在 assets，构建、检测脚本在 tools。应用标识 org.longzihu.afterlight，内部版本号 12（对外 1.0.3）。安装游戏无须登录。安卓 8.0 以上需要支持 WebGL 2 的系统 WebView。

## 在 Linux 构建

准备 Node.js 22 或 24、npm、JDK 17、Python 3、Android SDK Platform 35、Build Tools 35.0.0、Bash、zip、unzip、gzip。将 ANDROID_HOME 设为 SDK 根目录。可用 ANDROID_PLATFORM 指定 android.jar，ANDROID_BUILD_TOOLS 指定含 aapt 和 lib/d8.jar 的工具目录，ECJ 指定可选 Java 编译器。

将同版 Longhu-1.0.3-r12-Android.apk 放在解压后的工程目录旁，脚本会从中读取并校验集成的第三方骨骼角色，无须联网取模型。也可用 LONGHU_APK 指定路径。缺少该 APK 时，首次构建由 tools/acquire.py 从 Three.js 官方示例取得相同哈希的模型。授权限制下不单独分发原始角色。其余运行资源已包含。仅首次安装 npm 依赖需要网络或本地缓存。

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

输出在 android-release/1.0.3-r12/Longhu-1.0.3-r12-Android.apk。已有签名时跳过 keytool。仅重建游戏内容可运行 npm run build。勿在源码目录保存签名或密码。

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
(cd android-release/1.0.3-r12 && node smoke.cjs)
```

最后一项从已签名 APK 读取数据在离线浏览器中检查启动、触控和存档。发布脚本重新生成不带测试接口的内容。Android 真机安装、系统 WebView 版本及发热帧率应另测。建筑坐标在 src/footprints.json，动力和存档在 life.js，连廊在 paths.js，门牌映射在 addresses.js，宿舍及教学楼在 housing.js、rooms.js 与 academy.js，交互在 facilities.js 与 pocket.js，天气和学生在 climate.js 与 students.js。

水道与桥面在 riverside.js，湖岸座椅在 furniture.js，门厅、楼梯和电梯在 cores.js，公共洗浴设施在 wash.js，两类实训教室在 training.js。新增路径测试在 tools/campus17.js。

行政楼大厅由 office.js 和 landmarks.js 装配。树冠净空在 landmarks.js 与 render.js，教学区凸面与两侧门廊在 cores.js、paths.js。图书馆中庭、服务设施和体育馆内场在 library.js、interior.js、hall.js 与 arena.js。黄豆仔外观在 mascot.js。tools/campus18.js 检验教学楼通行、教室树冠净空和行政大厅。tools/touch18.cjs 可额外传入由旧游戏普通漫游导出的测试存档文件路径 SAVE_FIXTURE。默认无需该文件。

## 校园幻境

首页点「校园幻境」。角色与载具在 forms.js、mascot.js，技能和施放节奏在 mirage.js，显示在 realmView.js。NPC 沿原有步行网络运动，强光反应在 footpaths.js 和 pedestrianView.js。无需选中目标，使用次数不限。该模式不写入两份校园存档。校舍统一坐标见 landmarks.js。测试新增 tools/campus19.js 和 tools/touch19.cjs。

## 云港破坏场

从首页进入。该场景单独生成，使用和校园幻境相同的触控、模型及渲染器。src/cloudGame.js 负责虚构模块支撑、碰撞、碎块、机器人与四种技能，src/cloudView.js 负责船坞画面。src/mascot.js、actors.js 处理肩扛、跑动与转身，realmView.js 负责发射特效。

npm test 包含 tools/cloud20.js 的逻辑回归。若已安装 Playwright 和 Chromium，可额外在工程根目录执行下列命令进行横屏模拟。发布时仍按上文执行 release-android.sh。

```sh
mkdir -p checks
CHECK=1 node tools/bundle.cjs
MOBILE=1 node tools/touch20.cjs
```
