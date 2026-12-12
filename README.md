# 极昼行动 · POLAR SHIFT

[立即进入霜脊站](https://skynet2000.github.io/polar-shift/)

原创 3D 第一人称机甲团队竞技。每局为 4 对 4，玩家与 3 位电脑队友对抗 4 位电脑对手。每次击破得 1 分，先得 30 分获胜。4 分钟后按比分结算。每个浏览器独立运行对局，无须账号，目前没有真人联机。

![极昼行动封面](art/cover.webp)

## 操作

| 键鼠 | 动作 |
| --- | --- |
| W A S D · 鼠标 | 移动和转向 |
| 左键 · 右键 | 按住发射、按住瞄准 |
| Shift · 空格 · C · Ctrl | 冲刺、跳跃、滑铲、下蹲 |
| Q 或滚轮 · 1 / 2 | 切换霜脉与熔环 |
| R | 充能 |
| Esc 或 P · M | 暂停、开关音效 |

桌面端建议使用支持 WebGL 2 的 Chrome 或 Edge。点击开始后允许网页锁定鼠标。若浏览器限制鼠标锁定，可以按住右键拖动转向。

手机建议横屏。左侧摇杆移动，推到底冲刺。拖动空白区域转向，按住发射也可拖动瞄准。点按瞄准切换视野。

## 本地运行

在仓库根目录执行 `python3 -m http.server 8000`，浏览器打开 [localhost](http://localhost:8000/)。使用 Node.js 24 执行 `node --test test.mjs` 可检查对局逻辑。GitHub Pages 直接发布 main 分支根目录。

场地、关节机甲和第一人称装置均由代码构建。封面、雪山远景及两张材质使用图像生成工具创作。音效由 Web Audio 实时合成。Three.js r170 和 RoundedBoxGeometry 使用 [MIT 许可证](vendor/LICENSE-three.txt)，依赖随站点一起提供。
