# 云屿画布 · 创作工作台

本地 AI 图片 / 视频创作画布。节点连线、无限画布、浏览器本地存储，模型走你自己的第三方 API。

> 本项目基于 [basketikun/infinite-canvas](https://github.com/basketikun/infinite-canvas)（MIT）二次开发，保留上游版权与许可。

## 灵感画布示例

[从开场文案到分镜预览](examples/README.md) · 下载后可以直接打开离线画布，也可以用源码重建两个独立示例。

## 特性

- **无限画布**：节点拖拽、连线、缩放、小地图、撤销重做、导入导出
- **节点创作**：文本、图片、视频、音频、配置、分组
- **第三方 API**：任意 OpenAI 兼容中转，Base URL + Key 站内配置；支持自定义请求脚本
- **本地优先**：画布、素材、Key 都存在浏览器 IndexedDB，不上传服务器
- **桌面端**：Electron 打包，双击即用，不依赖浏览器
- **可二开**：MIT，节点注册表 + 插件 SDK + 自定义协议脚本

## 目录

```
云屿画布/
├─ desktop/            Electron 壳（main.cjs、图标、打包配置）
├─ web/                前端源码（Vite + React 19 + antd）
│  ├─ src/
│  └─ dist/            构建产物（git 忽略）
├─ release/            桌面版构建产物（git 忽略）
├─ server.mjs          本地静态服务（浏览器调试用）
├─ 启动云屿.cmd        浏览器版启动
├─ 停止云屿.cmd
└─ 部署方案.md         部署、配置、排错、二开说明
```

## 开发

```powershell
cd web
pnpm install --registry=https://registry.npmmirror.com
pnpm dev            # http://127.0.0.1:3000
```

## 构建

```powershell
# 前端
cd web; pnpm build

# 桌面端
cd ..\desktop
$env:ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"
npm install
& 'C:\Program Files\nodejs\node.exe' node_modules\electron-builder\cli.js --win --dir
```

产物在 `release/win-unpacked/云屿创作工作台.exe`。

## 使用

1. 双击桌面「云屿创作工作台」
2. 右上角「配置」→ 填 Base URL 与 API Key → 手动填模型名
3. 新建画布 → 拖出文本节点 → 生成图片 / 视频

数据在本机浏览器内核的 IndexedDB 中，**不要清理应用数据**；定期在画布库导出 zip。

## 许可

MIT。上游版权归 basketikun 及贡献者所有；本项目修改部分归云屿。
