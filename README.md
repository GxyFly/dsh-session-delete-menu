# DSH 删除对话

DeepSeek Harness 桌面插件。右键左侧列表中的会话，选择红色的 **「删除对话」** 并确认，即可把这条会话从列表移除。会话记录移到本地备份，工作区文件不受影响。

## 安装

**安装不再限制 DSH 的具体版本。** 新版若更改插件所依赖的接口，仍可能需要适配。 从 [GitHub Releases](https://github.com/GxyFly/dsh-session-delete-menu/releases) 下载 `.tgz`，用 Desktop 自带 CLI 安装，再重启 DSH。请按实际位置替换路径：

```powershell
& 'C:\path\to\dsh\resources\runtime\cli\bin\dsh.cmd' plugin --profile desktop add 'C:\path\to\dsh-session-delete-menu-0.1.2.tgz'
```

卸载：用同一 CLI 执行 `plugin --profile desktop remove dsh-session-delete-menu`。卸载不会自动恢复备份。

较早的 0.2.2 宿主请使用 GitHub Releases 中对应的旧插件版本。

## 使用与恢复

- 选择「取消」保留会话。确认后只处理选中的会话，没有批量删除。
- 有运行中或排队任务、写入占用或无法确认存储位置的会话会被拒绝。请先等任务结束；提示无法关闭会话时，重启 DSH 后可以再试。
- 备份默认位于 DSH 数据目录下的 `.session-trash`（Windows 默认数据目录为 `%USERPROFILE%\.dsh`；自定义路径以本机配置为准）。

手动恢复时，先关闭 DSH，再把备份目录 `.session-trash/<分组>/<时间>-<随机 ID>__session-<会话 ID>` 移回 `sessions/<分组>/session-<会话 ID>`，保留原始会话 ID，然后重启 DSH。置顶或归档状态不随备份恢复。

## 构建与验证

使用 Node.js 24.9 或更高版本。源码可直接运行；执行 `npm pack` 生成安装包。已在独立的 Windows 0.3.0-rc.1 Web 配置验证确认、取消、备份及重启后列表结果。

[MIT 许可证](LICENSE)。本项目是独立第三方插件。
