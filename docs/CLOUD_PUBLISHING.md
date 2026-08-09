# 云端内容发布

## 当前状态

项目已经能够从内容工作簿导出、校验并生成可上传的版本目录。由于仓库中不保存个人 AppID、云环境 ID 或发布凭证，当前不会自动上传到真实云环境。

## 本地准备流程

1. 运行 `scripts/export-workbook.ps1`，把工作簿导出为结构化内容源。
2. 运行 `node scripts/build-content.mjs`，校验并生成发布产物。
3. 运行 `node --test scripts/build-content.test.mjs`。
4. 检查 `cloud-dist/<version>/`。

`scripts/prepare-content.ps1` 可以顺序完成上述工作；如果系统找不到 Node，可通过 `-NodeExecutable` 指定 Node 可执行文件。

## 发布目录

```text
cloud-dist/
├── current.json
└── vYYYY.MM.NNN/
    ├── manifest.json
    └── content.json
```

- 版本目录一经发布不得覆盖；
- `current.json` 是客户端读取的当前版本指针；
- 回退时只把经过验证的旧版 manifest 重新发布为 `current.json`；
- 上传新版本文件后，最后更新 `current.json`，避免客户端读取到不完整版本。

## 接入真实云端前需要

- 小程序 AppID；
- 云开发或静态托管环境；
- 最终 HTTPS 内容域名；
- 小程序后台合法请求/下载域名配置；
- 本地发布凭证，且凭证不得提交 Git。

## 当前限制

- 样例内容全部未经过专业泰语审核；
- 音频只有资源 ID 和目标路径，没有生成真实文件；
- 当前产物只能用于内部工程联调；
- 真实上传和回退演练必须在云环境配置完成后进行。
