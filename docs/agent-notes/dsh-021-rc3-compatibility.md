# DSH 0.2.1-rc.3 兼容性记录

> 当前工作区已采用 `>=0.2.1-0` 范围并包含后续 alpha/rc；以下内容保留为精确 rc.3 移植时的历史记录，当前准入规则见 [范围兼容记录](dsh-range-compatibility.md)。

本仓库在移植上游 #389 后声明精确 `0.2.1-rc.3` 宿主支持。移植提交为 `ac565ae`，只改动兼容声明与其校验脚本，不包含上游的运行时适配或行为改动。

## 范围

`compatibility.json` 的 `dshPluginApi.versions` 在原有十一项之后加入 `0.2.1-rc.3`，`package.json` 的 19 个必需 DSH peer、可选 commands peer、开发 SDK 与运行时依赖同步到该精确版本。混装宿主包、缺失元数据、未来 rc/稳定版以及插件自带 pi-ai 不一致的情况仍属未验证，`scripts/check-compatibility.mjs` 与 `src/compatibility.ts` 继续拒绝这些组合。

Node 支持范围、默认值、opt-in 功能的关闭状态、模型默认值与 Adaptive Task 暂停状态均未改变。

## 与上游的差异

上游 #389 附带实际 npm 归档逐包比对（rc.2 的 295 个包、rc.3 的 296 个包）、实际 Host Loader 的 Search 往返验证，以及 Node 22/24 上的十二宿主安装矩阵。**本 fork 没有重复这些验证**：上游把 rc.3 的 Git 源标签标为不可解析（该标签返回 404，注册表清单也缺少 gitHead），本 fork 沿用同一限制，未做独立归档比对，也未做真实账户、Desktop 或浏览器验收。

因此本记录的效力仅限于：本 fork 的声明与上游 #389 一致，且本地契约测试与兼容性检查脚本通过。它不构成 rc.3 宿主的运行时验收证据。

## 未覆盖项

- 真实 OAuth 登录、真实模型调用、图片编辑
- 原生 Desktop / iPhone、Safari、系统级文字缩放
- keyring 迁移
- 宿主升级后的既有 Task 授权迁移
