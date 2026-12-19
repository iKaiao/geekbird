# 极客鸟网站内容维护

团队名称统一写作「极客鸟」。页面使用简体中文，正式站点为 [geekbird.org](https://geekbird.org/)。

## 从故障找到服务

- [首页](../index.html) 的三个入口直达服务页的对应项目。修改服务名、简介或锚点时同步修改两页。
- [维修服务](../service/index.html) 按现象分类。每项先列出常见症状，再说明志愿者能做什么和用户可以提前准备的信息。
- [预约准备清单](../booking/index.html) 保留已有的独立访问地址。其他页面的「预约维修」和「服务反馈」直接打开对应外部表单。
- 首页的常见问题和服务详情用原生 `details` 实现。更改项目顺序时，同步检查 `art-0` 到 `art-5` 对应的设备图。

## 修改配置和文字

通过[管理后台](https://www.geekbird.org/admin/) 修改公告、默认外观、预约、反馈和 QQ，对应的公开配置文件为 [config.js](../config.js)。核对预览后，可以直接发布，也可以复制配置到 GitHub 网页编辑器提交。所有公开页面共用 [app.js](../assets/app.js)。访客停用 JavaScript 时，正文和折叠项仍可阅读。

更新中文后运行 `python3 scripts/subset_fonts.py` 刷新本地字体子集。然后运行 `python3 scripts/cloudflare.py` 与 `node --test tests/*.test.mjs`。检查桌面和手机下的长标题、换行、服务直达链接与 QQ 联系窗口。

[插画及标志](image-prompts.md) 和 [样式表](../assets/style.css) 可分别调整。网站使用相对资源路径，同时适配根域名和 GitHub Pages 项目路径。
