# QuantumultXMitM

自用 Quantumult X 重写配置仓库，当前用于 Bilibili（B站）客户端按需去广告，避免精简规则误伤「创作中心」等 UP 主常用功能。

## 目录结构

```text
.
├── BiliBiliAdsLite.conf          # 当前使用的极简版重写配置
├── BiliBiliAdsLite.js            # 当前使用的极简版处理脚本
└── original/                     # 原版全套备份（按需取用）
    ├── BiliBiliAdsLite.conf
    └── BiliBiliAdsLite.js
```

## 当前生效功能

当前根目录配置为**极简版**，仅启用以下规则，其余客户端功能与界面保持原样：

- **跳过开屏广告**（`/x/v2/splash/list`）
- **移除主页顶部滚动推荐**（`/x/v2/feed/index?`，仅过滤 `banner_item`）
- **移除底部「会员购」按钮**（`/x/resource/show/tab`，仅过滤底部 `会员购` 入口，不动顶部 Tab 和底部其他按钮）

## 使用方法（Quantumult X）

1. 打开 Quantumult X → **重写（Rewrite）** → **引用** → 右上角 `+`
2. 填入配置文件订阅地址：
   ```text
   https://raw.githubusercontent.com/Fedxu/QuantumultXMitM/main/BiliBiliAdsLite.conf
   ```
3. 确认已开启 **MITM** 并安装信任证书。

## 更新与注意事项

- **脚本缓存**：修改并推送 `.js` 后，Quantumult X 可能会继续使用本地缓存的旧脚本。更新订阅后如未生效，请在圈X中执行 **清除脚本缓存**（或删除该引用后重新添加），再彻底重启 B 站 App。
- **GitHub Raw 缓存**：`raw.githubusercontent.com` 存在最长约 5 分钟（`max-age=300`）的 CDN 缓存，刚推送后可稍等几分钟再拉取更新。
- **按需扩展**：如需加回信息流去广告、直播间净化等功能，可从 `original/` 目录中按需复制对应规则与脚本逻辑到根目录文件。
