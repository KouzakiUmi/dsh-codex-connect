# Codex Connect 独立设置页

2026-11-04，个人分支 0.2.0-alpha.11 的设置入口从 Plugins 内部标签迁至设置侧栏独立页面：设置 → Codex Connect。实现参考本机 dsh-subusage 0.24.0 的 `settings.section` 入口和带标题、留白的单栏布局。

## 实现与维护

- `src/client/index.tsx` 注册 `settings.section`，id 为 `codex-connect`，order 为 23（subusage 为 22）。标签继续使用现有中英文标题。
- 使用 `slots.inject` 等待槽声明即可注册自身页面，Client 声明 `immediately: true`。入口发现不等待 `whileServed` 的 namespace 读取，也不依赖会话服务；配置数据仍由 ConfigForms 提供加载、不可用和写权限状态。槽声明撤回或插件卸载时清理入口。
- `immediately` 的既有语义只是让页面预取该 bundle 的代码（`prefetchImmediateTier`），不改变激活顺序；冷启动可见性来自依赖集合收窄，不能把该标记当作可见性的独立保证。
- `OpenAICodexSettingsSection` 提供独立页面的外部留白和标题；内部继续复用账户与额度、模型、网络、能力模块。
- 保留原配置 namespace、revision、保存/放弃及冲突草稿处理。模型页账户入口与更多设置仍使用同一配置对象和账户所有者，不新增状态副本或配置迁移。
- 移除 Plugins 子标签和其客户端注入依赖，更新帮助文案及双语文档导航。

## 验证

Node v24.21.0，开发 DSH 0.2.1-alpha.4。

- 入口、生命周期、设置编辑、文档与 CLI 快照的 84 项测试通过。该轮生命周期覆盖槽/namespace 就绪、撤回、重新提供、注入对象共享及清理；Go 修复后入口不再跟随 namespace 读取完成情况，见下方冷启动说明。
- 主程序与客户端类型检查、ESLint、源码门禁、元数据 Lint、构建和完整打包清单通过。
- 发布合约 39 项、Canary 工作流合约 95 项、checker 合约 79 项、11 个模拟路由场景、129 项原生压缩登录夹具通过。
- 环境代理、构建后能力 CLI、请求指标 CLI、兼容检查及 28 项打包清单夹具通过。
- 全量首轮为 2354 通过、15 失败、7 跳过。11 项失败为 Windows 符号链接 EPERM；1 项为仓库内 TEMP 导致宿主 pi-ai 解析向上命中开发依赖，改用仓库外 Low TEMP 的该文件 3 项复测通过；2 项双语哈希记录在全量运行启动后才更新，记录完成后的文档复测通过；1 项是此前 Alpha 11 版本号快照尚未同步，按已确认包版本更新后复测通过。
- 真正仓库外的隔离导入仍报缺少 `@deepseek-ai/cosmokit`；没有改用仓库内 TEMP 将开发依赖混入来宣称通过，根因未在本次设置入口迁移中修复。
- 本机缺少 Playwright 所需 Chromium 1243 文件，没有进行浏览器截图或实际 DSH 页面验收。

后续按本地构建安装要求重新生成 tarball，并通过同一 DSH NEXT 桌面托管入口更新 desktop Profile，安装退出码为 0。新包位于 `dist/alpha11-settings-section-20261104/dsh-codex-connect-0.2.0-alpha.11.tgz`，72 个文件、1482391 字节，SHA-256 为 `0d9546e53e3a50cff2a3ad8805ae20a700f6080c3e7aab1bc147f690b30a1450`。

安装文件与包内文件全部逐字节一致；依赖 spec 和锁文件指向本次新包，SHA-512 匹配，bundle 已选中。安装的 client 产物包含 `settings.section`，不包含 `settings.plugins.tab`。此前 tarball 保留。

安装后 doctor 读回 0.2.0-alpha.11，三项 DSH 核心依赖 0.2.1-rc.4 均符合范围；实际宿主 pi-ai 1.1.0 与测试基线 1.2.0 不同，整体仍为 unverified，诊断退出码 1。没有重启应用或实际页面验收，因此运行中 Host/浏览器加载新入口的状态尚未确认。

## DSH Go 冷启动发现修复

参考上层 dsh-Go 检出 HEAD `86c07fd43d8ab3e3acf50babf4c4b77d96eb9479` 的当前源码：`app/lib/ui/plugins/seats/seat_probe.dart` 创建 1×1 探测页，`app/assets/islands/island.js` 的 `probe()` 在 bridge API 出现后立即请求 occupancy 报告并结束；桥的 `collect()` 读取当时已经注册的槽项。`plugin_settings_tiles.dart` 从设置槽占用表生成入口，当前有效占用表缺少条目时不靠安装清单补出它。

旧客户端强依赖 `remote.session`、`sessions`，且设置入口通过 `whileServed` 等待异步 namespace 读取。探测时服务尚未齐备或描述请求未完成，均可使快照缺少 Codex Connect；这解释了相同 settings.section 名称仍与 subusage 行为不同的原因。subusage 的 Client 标记 immediately，注册自身设置页不等待 settings.describe，并把模型服务放在子注入范围。

修复包含最小设置依赖、移除自身页面的 namespace 发现门禁，并把会话依赖移到图片和 Composer 的子作用域。配置 namespace 和实际写权限检查保持原样；自己的页面显示 loading/unavailable，而不是因数据尚未读完而在能力面板消失。

独立复核修正了两处原先记录的判断：

- `immediately: true` 在当前宿主只驱动 `prefetchImmediateTier` 预取，不参与激活排序；可见性收益来自依赖集合收窄。文档已按此改写。
- 会话服务缺席时，图片两槽不注册但结果回落到 `GenericToolCard`，不会让整个 fiber 挂起。此前 HEAD 把 `sessions` 放在顶层 inject，缺席会导致该插件全部贡献不激活并触发 boot 激活审计报错，因此现在属于更局部的降级而非回归。

修复后入口已不依赖 describe/sessions，但仍不能宣称 Go 首探必然捕获：dsh-Go 的 `settings.section` 走 `SeatPolicy.p0Page`（`SlotInference.none`，`seat_inventory.dart` 直接返回空），没有安装清单兜底；且 `probe()` 只上报一次、`collect()` 空表 `unresolved=0`，服务端 `worse` 也只比较 unresolved，首次探测可能持久化不完整表。这两点属 dsh-Go 侧结构与时序，不在本仓库修改范围，需要 Go 端补报或兜底。

本轮验证：72 项入口及编辑测试通过；双端类型、ESLint、源码与元数据检查通过；全量 2358 通过、12 失败、7 跳过，失败仍为上述 11 项符号链接权限问题和仓库内 TEMP 的宿主依赖解析用例。合约、代理、CLI、兼容与打包检查通过；仓库外隔离导入仍缺 cosmokit。没有执行 Android 真机验收，也没有修改 dsh-Go 源码。

修复包：`dist/go-settings-20261104/dsh-codex-connect-0.2.0-alpha.11.tgz`，72 个文件、1482639 字节，SHA-256 `9cceeb2c465412296c803de8fa9429ab836324066b80fcd1b82a7f442d0191aa`。所有包文件均与当前工作区逐字节一致。本轮包尚未安装到手机或 desktop；前述安装回执属于修复前的独立设置页包。
