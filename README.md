# FIELD NOTES

KLORS 的个人博客。主页展示个人简介、技术栈、项目与文章，嵌入式内容作为独立专栏保留。

## 运行

这是一个无依赖的静态网站，直接双击 `index.html` 即可打开。也可以使用任意本地静态服务器：

```powershell
py -3 -m http.server 8080
```

然后访问 `http://localhost:8080`。

## 已实现

- `index.html`：KLORS 个人主页
- `embedded.html`：嵌入式技术专栏
- `kk.png`：主页整屏背景
- 左侧悬浮目录、滚动定位与背景视差
- 技术栈 Bento 布局、项目经历与最近文章
- 移动端菜单与无障碍键盘操作
- `prefers-reduced-motion` 动效降级

## 下一步

首页里的姓名、邮箱、GitHub 地址和文章内容目前是示例。可以继续接入 Markdown、静态站点生成器或 CMS。
