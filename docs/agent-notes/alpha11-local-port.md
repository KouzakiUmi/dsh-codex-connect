# Alpha 11 修复移植记录

## 来源与范围

2026-11-04，在个人分支 HEAD `d136f6b7f2c56f330a0087248414eb5335264e19` 及既有本地修改之上，按功能移植上游 `66cce0142a59be68b048d356e9c43f7f198663e7`（2026-10-31）的选定修复。没有直接合并上游分支，也没有引入上游构建产物、发布哈希或验收结论。

- [#408](https://github.com/franksong2702/dsh-codex-connect/pull/408)：seeded 分叉可读取继承前缀中的原图。要求 inheritedEventCount 为正安全整数；不接受 live tail、无 seeded/parent 标记或不匹配的原图元数据。
- [#406](https://github.com/franksong2702/dsh-codex-connect/pull/406)：原生 bili fetch 链预处理观测。明确启动配置、精确回环 origin、当前 fetch/state 身份、精确下游 URL、无重定向及正确 SSE 响应共同授权；取消与有限总预算继续由原有 watchdog 控制。
- [#404](https://github.com/franksong2702/dsh-codex-connect/pull/404)：精确安装夹具区分 required 与 optional 路径，保留 optional 覆盖 ordinary/peer、后续 required 路径升级依赖图的语义。同步调整受影响的矩阵调用者，不运行或重启冻结的 Task 实验。
- [#407](https://github.com/franksong2702/dsh-codex-connect/pull/407)：新版官方执行器的 Native/PTC 测试接入。图片夹具分别切换 Native/PTC，实际经过 AgentLoop 根工具事件；压缩生命周期与 Reserve 夹具补充 Native 执行器选择。
- [#398](https://github.com/franksong2702/dsh-codex-connect/pull/398)：补充 Terra 专项合成回归，按本地接口和容量策略调整；不重复实现已有模型。
- [#397](https://github.com/franksong2702/dsh-codex-connect/pull/397)：吸收不可用原因区分与触屏可达说明，在本地滑块弹层直接呈现中英文说明并关联 aria-describedby；保留已有控件布局与其他模型的 Fast 入口。
- Windows 打包检查采用上游固定字面量命令调用方式，保留本地脱敏错误报告。

## 保留的个人分支策略

- DSH `>=0.2.1-0`，包含后续 alpha/rc，保留宿主包一致性检查。
- 使用宿主适配器所属的 pi-ai；不引入上游插件自带的 pi-ai 0.85.1。
- Terra 500K 标准窗口、872K 本地上限，默认推理强度 max。
- 自研速度滑块；没有采用上游统一紧凑菜单或删除现有 Fast 控件。
- 本地既有预处理预算上限保持 `MAX_TIMER_DELAY_MS - 300000`；本次没有将其改为上游文案中的 900000。
- Undici 已为 8.12.3；不升级开发依赖，不更改实验默认值、权限或 Profile。
- 包版本同步为 0.2.0-alpha.11，代表同版本号的个人构建；公开 npm 包与本地产物分别识别，没有执行公开发布。

## 验证

Windows，内置 Node v24.21.0，本地开发 DSH 0.2.1-alpha.4，pi-ai 1.2.0。

已通过：

- 图片/预检/精确夹具 110 项针对性测试。
- Terra、速度滑块和官方默认值 26 项测试，包括中英文模型不支持/账户不可用说明。
- 本地 Native/PTC 图片生成、编辑、鉴权、分叉原图、越界拒绝，以及两种压缩格式的真实宿主生命周期夹具，共 3 项。
- 主程序与客户端 TypeScript、ESLint、源码门禁、元数据 Lint、构建和声明生成。
- 发布流程合约 39 项、Canary 工作流合约 95 项、checker 合约 79 项、11 个模拟子进程路由场景。
- 环境代理导入、隔离导入（同版本污染 pi-ai 夹具）、构建后能力 CLI、请求指标 CLI、兼容检查。
- Windows/Linux 打包命令模拟、28 项 lib 清单夹具、完整 npm pack dry-run：71 文件，1481512 字节压缩包估算。
- 129 项原生压缩登录安全夹具。

全量 Vitest：169 个文件，2356 通过、12 失败、7 跳过。11 项失败均为 Windows 创建符号链接 EPERM；另 1 项是宿主 pi-ai 解析测试在仓库内 TEMP 下删除自身夹具后继续解析到仓库祖先 node_modules。该测试改用仓库外既有 Low 临时目录单独复测，3 项全部通过；没有修改或跳过断言。完整测试集未获得全绿结论。

尚未执行真实 OAuth/模型请求、真实 bili、桌面 UI 验收或新的跨宿主安装矩阵。新版分离执行器分支有合约验证，本机实际图片执行使用现有开发宿主的执行器。

## 交付状态

源码与 lib 已更新，工作区原有修改保留，未创建提交或推送。后续按本地构建安装要求将版本同步为 0.2.0-alpha.11，并通过同一 DSH NEXT 桌面托管入口更新 desktop Profile，安装命令退出码 0，依赖与锁文件指向本地 Alpha 11 tarball，bundle 已选中。

2026-11-04 本地安装包含 72 个文件、1482115 字节，SHA-256 为 `6fbf5490609126c7b6eca519d01062dfa3400e7a0943d352734a99aef56e8f89`。包内文件与工作区、安装文件与包内文件全部逐字节一致，锁文件 SHA-512 一致。此前 Alpha 10 tarball 保留。

安装后离线 doctor 读回 0.2.0-alpha.11；DSH 0.2.1-rc.4 三项核心依赖判为 compatible。实际宿主 pi-ai 为 1.1.0，与测试基线 1.2.0 不同，整体为 unverified，doctor 退出码为 1；该结果与成功的安装命令分别记录。未重启应用，当前运行中 Host 的新版本装载状态未确认；没有执行真实模型请求。
