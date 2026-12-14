# PROJECT LUCID · 清醒梦境

[直达镜海生花](https://project-lucid-sand.vercel.app/#bloom) · [五幕漫游](https://project-lucid-sand.vercel.app/#voyage) · [自由探索](https://project-lucid-sand.vercel.app/) · [浏览器实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/v7/voyage.mp4) · [两轮对照与实测](docs/BLOOM.md)

[![最后一颗星，开成了花](docs/v7/open.jpg)](https://project-lucid-sand.vercel.app/#bloom)

**镜海生花**　点击「进入梦境」。先等一颗星落进水里，看莲花舒展，一只蝶从眼前掠过。轻点开一朵小莲，划动留下一道会发声的花径，松手让花瓣飞散。等水中浮起赤月，按住约 2.2 秒，回到第一幕。可随时用「留影」下载不含界面的 PNG。

**五幕漫游**　点击「开始漫游」，约 68 秒从赤月出发，穿过星环和浮岛，看鲸游过极光，抵达镜海。移动指针唤出控制栏。轻触画面或点「接手」即可自由探索。打开目录也会结束漫游。漫游曲线不会覆盖手绘。

**传梦**　每一幕保留最后一笔。点击「传梦」复制链接，收信人打开后点「聆听梦笺」，鲸会依次重奏所有旋律。旧版四幕链接继续可用。第五幕也有笔迹时才使用新版链接。链接的井号后只保存坐标和相对时间，任何有链接的人都能读取轨迹。刷新普通页面会清除手绘。

## 第五、六轮存档

[第六轮实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/v6/voyage.mp4) · [飞羽与潮汐](docs/v6/README.md) · [第五轮实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/voyage.mp4) · [第五轮报告](docs/VOYAGE.md)

## 第四轮存档

[直达第四幕「鲸落星河」](https://project-lucid-sand.vercel.app/#whale) · [鲸落实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/whale.mp4) · [第四轮测试](docs/WHALE.md)

[![鲸落星河](docs/whale.jpg)](https://project-lucid-sand.vercel.app/#whale)

每一幕记住你最后一次划出的旋律。进入鲸落星河，它们会依次化作星座。直接进入第四幕也能画星，松手后，鲸会用另一种音色回答。点「回响」再次播放，点「留影」下载没有界面的 PNG。普通页面只在内存中保留记录。刷新会清除新画的轨迹，打开梦笺时会重新读取链接中保存的内容。

[进入梦境](https://project-lucid-sand.vercel.app) · [下载 35 秒实录](https://raw.githubusercontent.com/reikaa0721/PROJECT-LUCID/main/docs/LUCID.mp4) · [迭代与实测](docs/REPORT.md)

![赤月之海](docs/cover.jpg)

一叶小舟，四次入梦。赤月下划过指尖，光鱼随音符游动。停住，按住约 2.2 秒，直到光环闭合。穿过星辰之隙和浮生之树，抵达鲸落星河。

- 点击「进入梦境」会启动合成音景。右上角可手动静音，目录可跳转到任一幕。
- 横向划动选择音高，轻触留下涟漪。键盘左右键切换，空格进入或长按穿越，Esc 醒来。
- 穿越时出现明亮的光环。系统开启减少动态效果后，改用短暂交叉淡化。

## 运行与维护

Python 3 执行 `python -m http.server 3000 --directory public`，访问 http://localhost:3000 。无编译步骤。Vercel 使用 Hobby 账户，静态目录为 public。本次从本地上传了该目录，后续更新需要重新部署。

- public/dream.js 管理镜头、动态取样、合成音频、粒子和手势。
- public/whale.js 和 tide.js 绘制座头鲸、极光与水面倒影。memory.js 记录轨迹，score.js 合成第四幕的声音。
- public/flight.js、orbit.js、lanterns.js 分别控制飞鹤、晶体与天灯。water.js 计算水面反光与涟漪，passage.js 管理穿越，resonance.js 合成前三幕和镜海音色，letter.js 负责梦笺编解码与漫游谱。
- public/shoal.js 沿鱼头路径求解连续关节，依据法线绘制双鳍与尾迹。
- public/bloom.js 编排落星和花径，lotus.js 与 wings.js 绘制莲花和蝶群。支持离屏画布时，swim-worker.js 和 petal-worker.js 分担鲸身和莲花的绘制。
- 五张原创生成布景以 WebP 存储。实时动画由 Canvas 2D 绘制。Web Audio 合成音色。字体 Cormorant Garamond 来自 Google Fonts，许可见 public/OFL.txt。
- tests 下为 Python Playwright 脚本。安装 playwright、Chromium 和 Playwright FFmpeg 后，按脚本配置提供 /usr/bin/chromium。check.py、passage.py、perf.py 和 capture.py 接受可选网址参数。录制脚本会向 /tmp 写入文件，建议在独立测试环境使用。

- 运行 python tests/letters.py 可验证跨页面梦笺和触控，python tests/cadence.py 可测两种视口的动画回调间隔，python tests/voyage_capture.py 录制完整漫游和手绘收尾。详细步骤见 [第七轮报告](docs/BLOOM.md)。

## 版本存档

[镜湖](https://github.com/reikaa0721/PROJECT-LUCID/tree/9f642b7) → [鱼群](https://github.com/reikaa0721/PROJECT-LUCID/tree/969eb03) → [划奏](https://github.com/reikaa0721/PROJECT-LUCID/tree/f6963ba)

下一轮优先补充 iOS Safari 真机触控、低功耗模式和耳机试听，评估减少动态效果选项。
