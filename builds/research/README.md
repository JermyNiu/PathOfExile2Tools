# BD 研究台

[浏览 BD 库](http://niou126.cn/builds/index.html) · [开荒路线](http://niou126.cn/builds/index.html#leveling) · [冰喷章节](http://niou126.cn/builds/index.html#home/ICE-CN) · [赛季研究](http://niou126.cn/builds/index.html#season) · [联动搜索](http://niou126.cn/builds/index.html#lab)

## 使用范围

入口仍是 `builds/index.html`。国服 1.0 的佣兵冰喷与国际服研究分别标注。冰喷使用战术家升华，原佣兵冰弩网址、章节锚点及天赋盘都能直接打开。第 5、6 章采用过渡建议。网页攻略没有配套导入档。

原始国际 PC 数据核对时间为 2026 年 12 月 22 日，赛季为 Conquerors of Wraeclast，版本为 1.0.0c Hotfix 5，天赋树为 `1_0`。计算依据见 [PoB 源码版本](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/commit/4ca8cb203a5220c38c9be970bf7124c62391b790)。每条记录标出来源赛季、适用场景和未解决的问题。部分资料只有作者自述，部分为历史对照。本站尚未进游戏验证这些结论。

- 原始 36 套研究记录中，30 套有可选配装，共 115 个形态。单档可下载或复制。整包提供 115 个游戏指引、63 个 PoB 文本、3 张表和使用说明。
- “开荒”包含 8 套有第一章或 1 级配置的记录，以及单独的佣兵冰喷攻略。开荒时点击卡片进入对应起步档。带有“开荒”标签的路线仍可能需要中途换技能、换武器或重新配装。
- 角色资料标明原始来源。请按对应版本和分支核对警告。游戏指引仅给加点、技能和装备建议。PoB 文本用于 Path of Building 2。
- 收藏和补记仅存当前浏览器。换设备或改用其他域名之前，请先导出备份。网页不会收集你的角色或账号信息。

当前 BD 库和配装合集只收常规记录。4 套原始自研原型及后续研究方案保留在 [BD 研发](http://niou126.cn/builds/index.html#research)，可逐份查看和下载。基线的 36 套由 32 套常规方案与 4 套原型组成，清单总数包含两组。国服冰喷另列。

## 本地运行与核对

在项目根目录运行以下命令。运行静态站只需要 Node.js 20 或更高版本，文件核对使用 Python 3.10 或更高版本，均无需另装依赖。

```sh
npm start
```

打开终端输出的本机地址，进入 `/builds/index.html`。另开终端执行只读检查。

```sh
python3 -B builds/research/verify.py
node --check builds/research/app.js
node --check builds/research/leveling.js
```

## 同步新 BD

每批通过核对的公开记录放在 [live](live/) 目录。页面先读取 [当前清单](live/manifest.json)，再按本批文件名打开目录、分支和下载包。原始 1.0 资料和旧链接继续保留。不同批次的补丁、实测状态及原档说明分开显示。目录里的本季判断针对所列场景，配装问题在详情中查看。

`manifest.json` 的 `parent` 记录上一版清单的 SHA-256。`objects/` 中的数据以内容摘要命名，清单指向单一完整版本。发布时先写并校验数据，最后切换清单。勿单独替换一个下载包或修改旧对象。用 `python3 -B builds/research/verify_live.py` 检查入口、记录、形态、清单、下载包与三张表的一致性。完整性检查保留基础的原始档案校验。

## 目录与更新

| 文件 | 用途 |
| --- | --- |
| `../index.html` | 站点导航、研究台和配装合集入口 |
| `releases.js` | 将本批的玩法判断与新增、修订条目合并到基础目录 |
| `app.js`、`theme.css`、`site.css` | 页面交互、筛选、对比、赛季研究和研发工具 |
| `leveling.js` | 冰喷章节、异界等级入口和开荒识别 |
| `data/catalog.json` | 首屏索引、分档摘要、版本和检索词 |
| `data/builds/*.json` | 按 BD 读取的配装、技能、天赋与原文件内容 |
| `data/pool.json` | 点开联动搜索后才载入的 21,453 条研究线索 |
| `evidence/` | 页面实际链接的原始依据、专题和数据表 |
| `downloads/loadouts.zip` | 配装合集，与单档逐份核对 |
| `export.py` | 从已核对的本地研究离线包导出公开文件 |
| `verify.py` | 独立校验目录、形态、文件哈希和站内链接 |

仓库包含可直接运行的站点。重新导出数据时才需要离线研究包。导出器按 SHA-256 校验输入，只选公开页面需要的文件。更换研究包时需核对来源、版本、文件和许可范围，调整导出与校验中的数量，更新页面的版本说明和静态资源版本号。不要把原始工作目录、个人记事或整个服务器目录放入仓库。

```sh
python3 -B builds/research/export.py "/path/to/原创BD研究台-离线包.zip"
python3 -B builds/research/verify.py
```

上线只需使用页面、样式、JavaScript 和 `data/`、`evidence/`、`downloads/`。导出器、核对脚本和说明文档留在代码仓库。配装文件均保留原始字节。网页中的 CSV 使用 LF 行尾，合集内保留原表。没有更改后台服务。
