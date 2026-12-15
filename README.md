# MaoMao-Verge-Updater

> **2026-12-15 更新：已收到猫猫云 5.6.5 安装包。** SHA256 与旧 5.6.0 不同，见 [安装包指纹](docs/VERSION_FINGERPRINTS.md)。由于当前运行环境未能提取新 NSIS 内部的 app.asar，新版本独立订阅尚未修复，禁止继续套用旧补丁。旧版补丁历史资料见 [legacy/5.6.0](legacy/5.6.0)。

猫猫云 → Clash Verge Rev / Mihomo 独立订阅可行性检测与导出项目。

> **当前状态：待适配新版。** 本仓库于 2026-12-15 建立，当前持有 Windows 5.6.0 与 5.6.5 安装包，但 5.6.5 内部资源尚未成功解包，所以**不能宣称新版已修复**。Clash Verge Rev 当前官方稳定版检索到 v2.5.10。旧版 ASAR 补丁只适配 5.6.0，**不要安装到新版本**。

## 项目目标

- 已登录猫猫云后识别是否存在完整、标准的 Mihomo 节点或有效 HTTPS 订阅。
- 节点凭据齐全时，导出独立 YAML，并在猫猫云退出后用标准 Mihomo 实测。
- 对网络超时、HTTP 错误、HTML 响应、格式错误分别出具**不含订阅 URL、token 或节点密码**的诊断报告。
- 保留版本指纹与原文件备份，禁止跨版本盲目覆盖。

## 已验证的旧版本情况（5.6.0）

- `configsNodes` 旧版检测：100 条目，0 个完整可导出标准节点。
- `conf`：空字符串。
- `link`：HTTPS 候选地址，旧版检测的实际结果为请求阶段 TIMEOUT；尚未证明是 Clash 订阅。
- `clash100`：检测未得到标准明文节点。
- 原版 Mihomo 兼容性、退出猫猫云后的实际连接：**未验证通过**。

## 工具

`tools/inspect-install.ps1`：列出本地安装位置及 app.asar SHA256，不读取登录资料。

`src/subscription-check.mjs`：使用 Node.js 20+ 从标准输入读取 HTTPS URL，检查响应及节点完整性；默认只输出脱敏结果，不保存凭据。若确认是兼容节点，可用 `--export <文件>` 保存本地配置。使用依赖 `yaml` 解析配置。

```bash
npm install
node src/subscription-check.mjs
node src/subscription-check.mjs --export config.yaml
npm test
```

请勿将生成的 config.yaml、账号凭据、cookie、token、完整订阅地址、config.dat 上传到 GitHub。

## 版本迁移

必须取得**新版猫猫云 Windows 安装包或程序目录中的 app.asar（不包含个人登录数据）**，才能检查新版代码结构。更新后先比较 SHA256、Electron/ASAR 布局、登录数据结构及内核协议；确认兼容后再打包补丁，不以旧版偏移或固定字符串猜测实现。

## 版权与隐私

本仓库只保存本项目自行编写的辅助源码和检测工具；不分发猫猫云安装包、闭源 app.asar、定制代理内核或任何用户凭据。非官方项目，尚不代表猫猫云或 Clash Verge Rev。
