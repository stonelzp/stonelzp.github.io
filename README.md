# Stone の BLOG

[博客首页](https://stonelzp.github.io/) · Hexo 3.9.0 · NexT 7.8.0

日常在 `SourceBranch` 写作。只编辑这里的源码，构建结果在同级 `build/`，发布仓库在同级 `publish/` 的 `master` 分支。

## 本地操作

在 PowerShell 进入工程，启动预览。

```powershell
Set-Location D:\Game\Blog\stonelzp.github.io
npm.cmd run dev
```

打开 [本地首页](http://127.0.0.1:4000/)，按 `Ctrl+C` 停止。以下命令按需单独执行，均不会推送。

| 要做的事 | 命令 |
| --- | --- |
| 修改已有文章 | 编辑 [source/_posts](source/_posts/) 下的 Markdown |
| 新建文章 | `npm.cmd run new -- "文章标题"` |
| 创建本地草稿 | `npm.cmd run draft -- "写作笔记"` |
| 将草稿转为本地文章 | `npm.cmd run promote -- "写作笔记"` |
| 重新构建并检查站点 | `npm.cmd run build` |
| 构建并压缩 HTML 和 CSS | `npm.cmd run minify` |
| 对比构建目录和本地发布仓库 | `npm.cmd run check` |
| 清理构建目录及缓存 | `npm.cmd run clean` |

**只有明确要上线时才运行 `npm.cmd run deploy`。** 它会重建站点、更新发布仓库并推送到 GitHub 的 `master`。源码提交和推送单独处理。旧文章中的 `hexo d -g` 和 Gulp 流程已停用。

## 维护文档

[项目结构](docs/项目结构.md) · [环境搭建](docs/环境搭建.md) · [博客写作指南](docs/博客写作指南.md) · [构建与发布](docs/构建与发布.md) · [主题定制](docs/主题定制.md) · [常见问题](docs/常见问题.md)

## 更新履历
- 分离源码、构建目录和发布仓库，保留双分支。下方为历史记录，仓库可见性以 GitHub 当前设置为准。
- 2020/01/18 更新博客的开放日志


## 开放日志
也算是为自己提醒吧，基本上这个博客仓库是不会对外开放的，其中有一下几个原因
- 加入了一些可能会跟公司的项目相关的文章
- 会被CSDN的全盘剽窃
- 害怕误人子弟

最近决定在写完或者记录文章的时候像维护一个工程那样，勤于commit，以鞭策自己多多更新新的内容。当然commit的内容要加上自己更新或者添加了什么内容，什么文章。**业精于勤荒于嬉**，少玩游戏多敲代码，那个想做游戏的梦尚未熄灭呢。





### stone的博客仓库

因为穷所以只用GitHub


