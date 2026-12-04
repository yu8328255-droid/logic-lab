# 思维逻辑馆 (LogicLab) — 手机游玩与 Android APK 打包指南

本项目包含 **10 款思维逻辑推理小游戏**，采用零构建纯静态前端技术 + **Capacitor 6** 原生安卓打包方案，无需安装任何后端服务即可运行。

---

## 方式一：手机 / 电脑浏览器直接游玩（最快）

1. **电脑端**：直接双击打开 `e:\ai\logic-lab\index.html` 即可游玩（不依赖构建工具或本地服务器）。
2. **手机端（PWA 添加到主屏幕）**：
   - 将整个 `logic-lab` 文件夹部署到任意静态托管（如 GitHub Pages / Cloudflare Pages / Vercel），用手机浏览器打开后点击「添加到主屏幕」，即可获得全屏 App 体验。

---

## 方式二：GitHub 云端免费打包 Android APK（推荐，本机免装环境）

你的电脑无需安装 Node.js、JDK 或 Android Studio，全程在浏览器中完成：

1. 登录 [GitHub](https://github.com/)，点击右上角 **`+` → `New repository`**，新建一个仓库（例如 `logic-lab`）。
2. 将 `e:\ai\logic-lab\` 目录内的全部文件（务必包含隐藏目录 `.github/workflows/build-apk.yml`）上传并推送到 `main` 分支。
3. 点击仓库顶部的 **`Actions`** 标签页，可以看到 **`Build Android APK`** 工作流正在自动运行（也可手动点 `Run workflow` 触发）。
4. 等待约 **2~3 分钟** 构建完成，点进该次运行记录，在底部 **`Artifacts`** 中下载 **`logic-lab-apk`** 压缩包。
5. 解压得到 `logic-lab.apk`，发送到安卓手机点击安装即可（首次安装需允许「安装未知来源应用」）。

---

## 方式三：本机打包（需安装 Node.js 18+ 与 Android Studio）

1. 在 `e:\ai\logic-lab\` 目录打开终端，执行：
   ```bash
   npm install
   npm run android:init
   ```
2. 打开 Android Studio 工程：
   ```bash
   npm run android:open
   ```
3. 在 Android Studio 菜单点击 **`Build` → `Build Bundle(s) / APK(s)` → `Build APK(s)`**。
4. 构建完成后，APK 位于 `android/app/build/outputs/apk/debug/app-debug.apk`。

> 每次修改前端文件后，运行 `npm run android:sync` 即可同步最新网页资源到 `android/` 工程。
