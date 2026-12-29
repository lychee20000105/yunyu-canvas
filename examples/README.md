# 云屿灵感画布

两个独立的浏览器示例，用来试排短视频开场和镜头顺序。示例使用合成场景，离线版无需填写 API 密钥。

## 从一段文案开始

下载整个仓库，打开 [分镜画布](storyboard/board.html)。从左上角切换探店和婚礼案例，或新建一个空白项目。将图片与开场文案配对，拖动镜头调整顺序，再比较不同方案。素材保存在当前浏览器，换设备前请从「更多操作」导出项目包。导出包包含使用的素材，分享前请检查内容。

## 自己构建

使用 Node.js 22。在以下任一目录运行 `npm ci` 和 `npm run build`，然后打开该目录生成的 `board.html`。

| 目录 | 适合尝试 |
| --- | --- |
| [开场画布](openings/board.html) | 在同一份素材上比较不同的短视频开场 |
| [分镜画布](storyboard/board.html) | 连接文案、参考图与镜头，拖动排序并导出项目 |

两组示例各自锁定依赖，运行时组件许可见各目录的 THIRD-PARTY-NOTICES.txt。配套剪辑台的实验性宿主实现见[云屿自媒体工作台](https://github.com/lychee20000105/yunyu-video-workbench-community/tree/main/cut-studio)。
