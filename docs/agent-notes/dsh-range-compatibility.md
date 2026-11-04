# DSH 范围兼容

当前个人分支的 DSH 宿主准入范围为 `>=0.2.1-0`，包含 `0.2.1` 及后续版本的正式版、alpha 和 rc。原有精确版本白名单由范围策略取代。

## 规则与依据

- `compatibility.json` 通过 `dshPluginApi.range` 和 `includePrerelease: true` 描述策略；`version` 是正式版基线，`versions` 是显式安装矩阵目标，不是完整准入列表。
- `package.json` 的全部 DSH peer 使用 `>=0.2.1-0`。本地 DSH app-boot 的 `unmetRequirements` 实现对 peer 范围调用 `semver.satisfies(runtimeVersion, range, { includePrerelease: true })`，因此后续版本的预发布版本也参与范围比较。
- `src/compatibility.ts`、能力诊断、兼容校验脚本、隔离安装入口和 Canary 同步使用该策略。宿主包仍须保持一致版本，缺失元数据保持 unknown，混装保持 unverified 或被能力诊断拒绝。
- Node、Cordis、React 和 pi-ai 的既有声明与验证方式保持原样。开发 SDK 的精确版本与对外宿主范围分别维护。
- `0.2.0` 及更旧版本不在范围内。空值、版本范围文本、不合法的数字前导零等不作为有效宿主版本。
- 范围准入不等于未来宿主的实机验收；历史 `verified-compatibility.json` 不补写未经执行的验收记录。

## 本地验证（2026-11-04）

基于 HEAD `d136f6b7f2c56f330a0087248414eb5335264e19` 的已有本地修改继续实施，执行环境为 Windows、Node `v24.21.0`，实际开发 DSH 包为 `0.2.1-alpha.4`，宿主 pi-ai 为 `1.2.0`。

已通过：

- 兼容性、能力诊断、doctor、Auto-review CLI 的 82 项针对性测试，覆盖最低 alpha/rc、未来预发布版、正式版、低于范围、非法版本及混装/缺失元数据。
- 主程序及客户端 TypeScript 检查、ESLint、源码检查和元数据 Lint。
- Canary 工作流合约 82 项、Canary checker 合约 79 项及 11 个模拟子进程路由场景；未执行真实宿主安装。
- 构建与声明生成、实际开发依赖的兼容检查、环境代理导入检查、构建后能力 CLI、请求指标 CLI、28 项打包清单夹具及 129 项原生压缩登录安全夹具。

完整验证未全绿：

- 全量 Vitest 首轮为 2282 通过、18 失败、7 跳过。3 个失败来自仍使用旧版本的 Auto-review CLI 夹具，更新到新范围后针对性复测全部通过。
- 4 个自动审查用例因临时目录位于 `.dsh` 敏感目录而提前返回；改用工作区临时目录后通过。该文件复测为 28 通过、1 跳过、1 个符号链接创建 EPERM。
- 其余符号链接相关用例受当前 Windows 进程创建链接权限限制；保留原断言。
- 隔离导入检查报告缺少 `@deepseek-ai/cosmokit`，尚未定位其根因；没有扩大范围修改依赖。
- `pnpm run check` 的脚本前依赖核对报告 SQLite store 无法打开；后续通过直接运行相同本地检查入口取证。打包 dry-run 受 npm 缓存目录 EPERM 阻断，未获得完整打包检查通过证据。

本次仅修改并构建工作区，不安装插件、不修改运行中 Profile、不发布版本。既有 tarball 不代表本次新构建内容。
