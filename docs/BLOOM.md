# 清醒梦境 · 最后一颗星

[直达镜海生花](https://project-lucid-sand.vercel.app/#bloom) · [五幕漫游](https://project-lucid-sand.vercel.app/#voyage) · [第五幕近景与花径实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/v7/voyage.mp4#t=56) · [完整实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/v7/voyage.mp4)

![镜海生花](v7/open.jpg)

从鲸背上掉下来的那颗星触到海面。等花瓣向两侧舒展，原本藏在花心的蝶群就可以离开水面了。水里的红月先于天空出现。按住不动，让飘散的花瓣聚成一轮月亮，就能回到赤月之海。

| 版本 | 核心变化 | 影像 |
|---|---|---|
| [V · 05769d2](https://github.com/reikaa0721/PROJECT-LUCID/tree/05769d2) | 四幕漫游，鲸重奏梦笺 | [旧版实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/voyage.mp4) |
| [VI · 895c79a](https://github.com/reikaa0721/PROJECT-LUCID/tree/895c79a) | 鹤群错拍滑翔、晶面折光、纸灯与落叶、鲸尾发力、触点声像和隐去控件 | [73.76 秒实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/v6/voyage.mp4) · [迭代记录](v6/README.md) |
| [VII · e59c765](https://github.com/reikaa0721/PROJECT-LUCID/tree/e59c765) | 68 秒五幕漫游，莲花、蝶群、花径、归月及五幕梦笺 | [95.52 秒实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/v7/voyage.mp4) |

## 从参考到试拍

取帧观察了维基共享资源中的[灰鹤飞行](https://commons.wikimedia.org/wiki/File:Vliegende_kraanvogels-4961781.webm)与[蝴蝶采蜜](https://commons.wikimedia.org/wiki/File:Butterfly_Nectaring.webm)。前者观察肩、腕、长羽在一个拍翼周期中的先后，后者用于观察停栖时身体和翅面的夹角。飞蝶的穿镜路线为原创编排。视频素材仅供观察，未放入网站。生成的静态朝霞布景约 208 KiB，进入第四、第五幕或打开目录才需要加载。

第五幕的 31 片莲瓣分四层，按各自的开放角度投影，依深度绘制。波面反向采样莲花，叠加随时间移动的反射条纹。蝶翼的纹理、眼斑、翅脉由代码绘制，前后翅绕胸部各自开合。按下、划动、松手分别触发小莲、花径和散瓣，蝶群短暂追随最后一笔。

| [第一次试拍](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/v7/first.webm) | [定稿](v7/open.jpg) |
|---|---|
| ![初版](v7/first.jpg) | ![定稿](v7/open.jpg) |
| 花心的加色光晕盖住了花蕊，近侧花瓣指向镜头时变成一条薄片。 | 降低叠光，把星移到花冠上方。给迎面花瓣保留厚度，收拢花托。 |

试拍中，大花每帧重绘拖慢了手势。将静态细纹预绘，分离小莲贴图。支持离屏画布的浏览器可以把鲸身和花瓣分别交给工作线程，每个线程最多处理一个未完成的姿态。禁用 Worker 与 OffscreenCanvas 后也检查了两幕的主线程绘制。

![花径](v7/gesture.jpg)

## 实录与声音

两版均在系统 Chromium 中真实运行，Playwright 操作页面并录制视口，另从 Web Audio 总线录取立体声。播放器时间包含开始前的标题、接手和分享操作。网站只有静态文件，画面、音符、波纹和轨迹均在浏览器里实时生成。

- VII 从音频启用到自动交还控制权约 68.59 秒。实录约第 56 秒穿过鲸下的光圈，第 58.7 秒落水，第 64 至 67 秒飞蝶掠近，随后水中浮起红月。末段展示手绘、回响、传梦、长按返回和醒来。
- 直接听审了 VII 中的鲸声收尾、穿越、落水与飞蝶段。长音消退后有一阵穿越声，随后短促上扬的水滴音引出玻璃琴，最后几个音逐级下行。琴音包含弦泛音和左右错开的短延迟。
- 云机录屏时出现音频包时间戳不连续。依据原始 Opus 包时间以 Rubber Band 做立体声保调伸缩，未替换声源。前三次光圈中心变色对应的音轨起点在 VI 均为 2.44 秒，在 VII 均为 2.96 秒。剪去开头多余等待后保留约 1.62 秒标题。
- 在 VII 的落水段按 40 ms 分窗，58.64 秒出现上滑音，58.72 秒中心 140 × 140 像素中亮度超过 224 的像素增加至 4366 个，约差 80 ms。这是一个事件的近似测量。成片峰值 −12.15 dBFS，均方根 −26.60 dBFS。没有做物理设备输出延迟测试。
- [浏览器时间戳](v7/events.json) · [成片电平](v7/levels.txt) · [离线音色压力测试](v7/instruments.txt) · [竖屏构图](v7/portrait.jpg)

## 性能与限制

在同一云机使用无头 Chromium，桌面为 1280 × 720、DPR 1，模拟手机为 390 × 844、DPR 3。每幕采样约 5.2 秒，排除开头 1.7 秒。下表为未录屏时的 requestAnimationFrame 平均回调频率。独立线程的姿态更新频率和屏幕刷新率可能不同。两版录屏期间回调均值分别为 25.2 和 20.5，成片编码为 25 fps，可能出现重复帧。

| 场景 | 桌面 V | 桌面 VI | 桌面 VII | 模拟手机 V | 模拟手机 VI | 模拟手机 VII |
|---|---:|---:|---:|---:|---:|---:|
| 赤月之海 | 58.0 | 57.4 | 55.5 | 46.9 | 57.7 | 58.9 |
| 星辰之隙 | 55.7 | 59.7 | 59.4 | 58.3 | 59.4 | 41.3 |
| 浮生之树 | 58.0 | 55.5 | 58.6 | 59.7 | 58.0 | 55.7 |
| 鲸落星河 | 23.6 | 37.0 | 47.5 | 28.0 | 32.8 | 57.7 |
| 镜海生花 | — | — | 52.0 | — | — | 48.6 |

VII 模拟手机第二幕本次低于 55 fps 目标，画布从 663 × 1434 自适应降到 566 × 1225，后续各幕也受益于较低的分辨率。将每幕采样延长到约 9.2 秒后，画布全程为 663 × 1434，五幕依次为 51.9、59.7、59.2、51.1、51.8 fps。负载波动明显，以上结果不能推算真机续航或所有设备上的帧率。后续优先在 iOS Safari 和低功耗轻薄本检查发热、音频恢复和水面精度。

[原始数据 V](v6/before.txt) · [VI](v6/cadence.txt) · [VII](v7/cadence.txt) · [VII 长采样](v7/portrait-long.txt)

## 上线验收

Vercel Hobby 项目 project-lucid 的生产部署 `dpl_BhMy9Q9fuNdz1B49hYtL87XJE7qB` 返回 READY。从公开域名回读 27 个文件，共 2,028,704 字节，与 `e59c765` 的 public 逐字节一致。GitHub 两份 MP4 均已下载比对。未启用付费服务。

- 生产域名验证了 320 × 568、390 × 844、844 × 390、1440 × 900，覆盖菜单末项、进入、返回、声音开关与键盘导航。
- 本地及线上各连续长按穿越 15 次，绕五幕三圈，最后按 Esc 回到标题。验证了静置隐藏、移动恢复、点击接管、静音跨幕、旋转、减少动态效果、PNG 下载和无效链接回退。
- 旧版四幕片段最长 844 字符。只有第五幕也绘制了有效笔迹才写入新版片段，最长 1054 字符。两种格式均测试了实际画线、独立页面回放、重新分享链接一致。收到五幕梦笺时仍从鲸落星河开始聆听。

[打开线上测试绘制的五幕梦笺](https://project-lucid-sand.vercel.app/#song2=CCFWADRnCUd0Dlp9EoB5GJJuHKVeIbhNJgkhVgAheAI0fghHfQxtaBiAWBySRyGlOSW4MCoKIVYAIXsGNHESR2IdWlEmbUEsgDUxki45pS4_uDZDCSFWADRLBUc8CVoxD20tFoAwHJI6I6VIJ7hZLQYhVgAhNwJHLghtPw-SXxW4ehs) · [线上测试输出](v7/production.txt)

## 复测

在仓库根目录运行。需要 Python、NumPy、Playwright、系统 Chromium、Playwright FFmpeg、FFmpeg、FFprobe 及 librubberband.so.2。录制脚本会先打印临时目录，混流脚本接收该目录与目标 MP4 的路径。

```sh
python -m http.server 3000 --directory public

# 在另一个终端
python tests/check.py
python tests/passage.py
python tests/letters.py
python tests/bloom.py
python tests/cadence.py
python tests/instruments.py
python tests/voyage_capture.py
# 将目录换成上一步输出的实际目录
python tests/mux.py /tmp/lucid-capture-xxxx /tmp/voyage.mp4
```
