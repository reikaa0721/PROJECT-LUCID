# PROJECT LUCID · 清醒梦境

[进入梦境](https://project-lucid-sand.vercel.app) · [下载 35 秒实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/LUCID.mp4) · [迭代与实测](docs/REPORT.md)

![赤月之海](docs/cover.jpg)

一叶小舟，三次入梦。赤月下划过指尖，光鱼随音符游动。停住，按住约 2.2 秒，直到光环闭合。星辰之隙与浮生之树在水面另一端。

- 点击「进入梦境」会启动合成音景。右上角可手动静音，目录可跳转到任一幕。
- 横向划动选择音高，轻触留下涟漪。键盘左右键切换，空格进入或长按穿越，Esc 醒来。
- 转场含短暂亮场，光敏感者请谨慎体验。

## 运行与维护

Python 3 执行 `python -m http.server 3000 --directory public`，访问 http://localhost:3000 。无编译步骤。Vercel 使用 Hobby 账户，静态目录为 public。本次从本地上传了该目录，后续更新需要重新部署。

- public/dream.js 管理镜头、动态取样、合成音频、粒子和手势。
- public/shoal.js 沿鱼头路径求解连续关节，依据法线绘制双鳍与尾迹。
- 三张原创生成布景以 WebP 存储。实时动画由 Canvas 2D 绘制。Web Audio 合成音色。字体 Cormorant Garamond 来自 Google Fonts，许可见 public/OFL.txt。
- tests 下为 Python Playwright 脚本。安装 playwright、Chromium 和 Playwright FFmpeg 后，按脚本配置提供 /usr/bin/chromium。check.py、passage.py、perf.py 和 capture.py 接受可选网址参数。录制脚本会向 /tmp 写入文件，建议在独立测试环境使用。

## 版本存档

[镜湖](https://github.com/reikaa0721/PROJECT-LUCID/tree/9f642b7) → [鱼群](https://github.com/reikaa0721/PROJECT-LUCID/tree/969eb03) → [划奏](https://github.com/reikaa0721/PROJECT-LUCID/tree/f6963ba)

下一轮优先补充 iOS Safari 真机触控、低功耗模式和耳机试听，评估减少动态效果选项。
