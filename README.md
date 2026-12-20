# 接住好心情

一款纯 HTML、CSS、JavaScript 的轻松接物小游戏，无需安装依赖或图片素材。

## 本地运行

直接双击 `index.html` 即可游玩。也可以在项目目录运行：

```bash
python -m http.server 8000
```

然后访问 <http://localhost:8000>。

## GitHub Pages 部署

1. 在 GitHub 新建一个公开仓库，例如 `catch-the-day`。
2. 将本文件夹中的 `index.html`、`style.css`、`game.js` 和 `README.md` 上传到仓库根目录并提交。
3. 打开仓库 **Settings → Pages**。
4. 在 **Build and deployment** 中选择 **Deploy from a branch**，分支选 `main`，目录选 `/ (root)`，点击保存。
5. 等待部署完成，访问 `https://你的用户名.github.io/catch-the-day/`。

## 操作

- 电脑：`←` / `→` 或 `A` / `D`；也可按住并拖动游戏区域。
- 手机：按住并拖动篮子，或按游戏区下方左右按钮。
- 收集水果得 10 分，碰到乌云会失去一颗爱心。每局 45 秒，最高分保存在当前浏览器。
