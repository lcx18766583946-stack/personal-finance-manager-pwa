# 个人财务管理器

React + Vite + PWA + Supabase 自动同步版个人开销管理器。可本地使用，也可部署到 Vercel 后在 iPhone Safari 添加到主屏幕，像 App 一样打开。

## 功能

- 首页仪表盘：本月总支出、生活成本、投资金额、总现金流支出、本月收入、本月结余、预算使用率
- 首页增强：今日支出、本周支出、本月支出、本月投资、本月固定支出
- 添加开销：金额、日期、分类、类型、支付方式、货币、备注
- 固定开销管理：默认包含美国、日本、订阅、投资四组 USD 月度固定支出，可新增、编辑、启用/停用，支持每月、每季度、每年自动到期计入统计
- 明细列表：月份、分类、类型筛选，备注搜索，编辑和删除
- 投资统计：本月投资、年度投资、累计投资，支持 ETF、股票、退休账户（TSP）、其他投资和 VOO/QQQM/TSLA/AMD/MSFT/SPCX 标的
- 统计分析：分类占比、分类饼图、每日趋势、最近 6 个月趋势、固定 vs 日常、本月 vs 上月、最大支出分类、投资占比、吃饭支出追踪、旅行基金追踪
- 数据同步：Supabase 保存主数据，localStorage 做本地缓存
- 数据备份：导出 CSV、导出 Excel、导出 JSON、导入 JSON 数据恢复、二次确认清空数据
- PWA：支持 iPhone Safari 添加到主屏幕

## 默认数据

- 生活成本，不含投资：约 `$7,980.31`
- 投资金额：`$1,300`
- 总现金流支出：约 `$9,280.31`
- 本月收入默认：`$9,300`
- 吃饭预算：`$1,000/月`
- 旅行基金：`$200/月`
- 支持币种：`USD`、`JPY`，统计统一按 USD 折算

## Supabase 设置

1. 新建 Supabase 项目。
2. 打开 SQL Editor，复制运行 [supabase-schema.sql](./supabase-schema.sql)。
3. 在 Authentication 里启用 Email 登录。开发阶段可关闭邮件确认，正式使用建议保留邮件链接登录。
4. 复制 Project URL 和 anon public key。
5. 新建 `.env.local`：

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

表结构包含：

- `expenses`：日常开销
- `fixed_expenses`：固定开销
- `settings`：月收入、吃饭预算、旅行基金、主题等设置

## 在 Mac 上运行

1. 打开“终端”，进入项目目录：

```bash
cd /Users/qiabuda/Documents/Codex/2026-06-16/web-app-react-vite-localstorage-app
```

2. 安装依赖：

```bash
npm install
```

3. 启动本地应用：

```bash
npm run dev
```

4. 在浏览器打开终端显示的地址，通常是：

```text
http://localhost:5173
```

## 打包

```bash
npm run build
```

本地预览生产包：

```bash
npm run preview
```

## 部署到 Vercel

1. 把项目推到 GitHub。
2. 在 Vercel 新建项目，选择这个仓库。
3. Framework 选择 Vite。
4. Build Command 使用 `npm run build`。
5. Output Directory 使用 `dist`。
6. 在 Vercel Project Settings 的 Environment Variables 添加：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. 部署完成后，用 Vercel 域名打开应用。

## iPhone 添加到主屏幕

1. 用 iPhone Safari 打开 Vercel 部署后的网址。
2. 点底部分享按钮。
3. 选择“添加到主屏幕”。
4. 名称可保留“记账”，点“添加”。
5. 之后从主屏幕图标打开，会以 PWA 独立窗口运行。

## 测试步骤

1. 首页确认显示生活成本、投资金额、总现金流支出、本月收入、本月结余和预算使用率。
2. 到“设置”输入邮箱并发送同步登录链接，登录后确认状态显示已同步。
3. 到“记账”添加一笔吃饭或旅行开销，再到“统计”检查预算追踪变化。
4. 到“明细”按月份、分类、类型筛选，并测试编辑、删除。
5. 在另一台设备用同一个邮箱登录，确认数据自动同步。
6. 到“设置”测试导出 JSON、导入 JSON、清空数据二次确认。

## 数据说明

登录 Supabase 同步账号后，数据会同步到 Supabase；同时浏览器 `localStorage` 会保留本地缓存。未配置或未登录 Supabase 时，应用仍可作为本地版使用。建议定期在“设置”中导出 JSON 备份。
