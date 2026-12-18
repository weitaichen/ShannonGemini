# ShannonGemini 安裝及操作手冊

適用 Windows、Linux、macOS。

ShannonGemini 是 [KeygraphHQ/shannon](https://github.com/KeygraphHQ/shannon) 的修改版，預設使用 Google Gemini API。它會讀你的網站原始碼、找出可能的漏洞，再實際攻擊測試網站來證明漏洞存在，最後產出報告。

## 目錄

1. [使用前必讀](#1-使用前必讀)
2. [需要準備什麼](#2-需要準備什麼)
3. [安裝：Windows](#3-安裝windows)
4. [安裝：Linux](#4-安裝linux)
5. [安裝：macOS](#5-安裝macos)
6. [設定 Gemini 金鑰](#6-設定-gemini-金鑰)
7. [執行掃描](#7-執行掃描)
8. [查看進度、停止、接續](#8-查看進度停止接續)
9. [看報告](#9-看報告)
10. [掃描需要登入的網站](#10-掃描需要登入的網站)
11. [更新與移除](#11-更新與移除)
12. [常見問題](#12-常見問題)
13. [各平台驗證狀態](#13-各平台驗證狀態)

## 1. 使用前必讀

> [!WARNING]
> **它會真的發動攻擊，不是只做檢查。** 過程可能新增、修改或刪除目標網站的資料。只能用在你擁有或取得書面授權的**測試環境**，不要對正式環境使用。

- **原始碼會傳給 Google。** 掃描時，AI 會讀取你指定的專案內容。Gemini 免費方案的內容可能被用來改善 Google 的產品，公司專案請使用已啟用付費的 Gemini 專案，並先確認公司規定。
- **會產生 AI 費用。** 費用和時間依專案大小而定，第一次請先用小專案試跑。
- **報告含有真實的攻擊步驟**，請當成機密文件保管。

## 2. 需要準備什麼

| 項目 | 說明 |
|---|---|
| [Git](https://git-scm.com/downloads) | 下載程式用 |
| [Node.js](https://nodejs.org/) 22 以上 | 執行 `shannon` 指令用 |
| Docker | 掃描在 Docker 容器（獨立的執行環境）裡進行。Windows 與 macOS 安裝 [Docker Desktop](https://www.docker.com/products/docker-desktop/)，Linux 安裝 [Docker Engine](https://docs.docker.com/engine/install/) |
| 硬碟空間 | Docker 映像檔約 3.6 GB，建置過程會暫時用到更多 |
| [Gemini API 金鑰](https://aistudio.google.com/apikey) | 在 Google AI Studio 建立 |
| 目標網站的原始碼 | 放在同一台電腦上的資料夾 |
| 正在執行的測試網站 | 要能從這台電腦連到 |

Docker Desktop 對較大型的企業需要付費授權，請先確認公司規定。

## 3. 安裝：Windows

直接在 Windows 的 PowerShell 執行，不需要 WSL。

**步驟 1：** 安裝 Git、Node.js、Docker Desktop，然後**開啟 Docker Desktop**，等它顯示執行中。

**步驟 2：** 確認工具都裝好了。三行都應該顯示版本號碼，Node.js 要是 `v22` 以上。

```powershell
git --version
node --version
docker version --format "{{.Server.Version}}"
```

**步驟 3：** 下載程式。

```powershell
git clone https://github.com/weitaichen/ShannonGemini.git $HOME\ShannonGemini
```

**步驟 4：** 進入資料夾並安裝。這裡要打 `npx.cmd`，因為 Windows 預設會擋掉 `npx`。

```powershell
Set-Location $HOME\ShannonGemini
npx.cmd -y pnpm@10.33.0 install --frozen-lockfile
npx.cmd -y pnpm@10.33.0 build
```

**步驟 5：** 確認安裝成功，應該顯示 `shannon git-` 開頭的版本。

```powershell
.\shannon version
```

接著看[設定 Gemini 金鑰](#6-設定-gemini-金鑰)。

## 4. 安裝：Linux

**步驟 1：** 安裝 Git、Node.js 22 以上和 [Docker Engine](https://docs.docker.com/engine/install/)（要包含 Docker Compose 外掛）。Ubuntu 安裝 Git 與 Node.js 的方式：

```bash
sudo apt-get update && sudo apt-get install -y git curl
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**步驟 2：** 讓你的帳號不用 `sudo` 就能使用 Docker。Shannon 會拒絕用 `sudo` 或 root 執行。

```bash
sudo usermod -aG docker "$USER"
```

執行後**登出再登入**才會生效。`docker` 群組的權限等同系統管理員，只加入信任的帳號。

**步驟 3：** 確認工具都裝好了，四行都應該顯示版本號碼。

```bash
git --version
node --version
docker version --format '{{.Server.Version}}'
docker compose version
```

**步驟 4：** 下載並安裝。

```bash
git clone https://github.com/weitaichen/ShannonGemini.git ~/ShannonGemini
cd ~/ShannonGemini
npx -y pnpm@10.33.0 install --frozen-lockfile
npx -y pnpm@10.33.0 build
./shannon version
```

最後一行應該顯示 `shannon git-` 開頭的版本。

## 5. 安裝：macOS

**步驟 1：** 安裝 Git、Node.js 22 以上和 Docker Desktop，然後**開啟 Docker Desktop**。M 系列晶片請選 Apple Silicon 版本。

**步驟 2：** 確認工具都裝好了，三行都應該顯示版本號碼。

```bash
git --version
node --version
docker version --format '{{.Server.Version}}'
```

**步驟 3：** 下載並安裝。

```bash
git clone https://github.com/weitaichen/ShannonGemini.git ~/ShannonGemini
cd ~/ShannonGemini
npx -y pnpm@10.33.0 install --frozen-lockfile
npx -y pnpm@10.33.0 build
./shannon version
```

最後一行應該顯示 `shannon git-` 開頭的版本。

## 6. 設定 Gemini 金鑰

在程式資料夾建立 `.env` 檔案。

Windows：

```powershell
Set-Location $HOME\ShannonGemini
New-Item .env -ItemType File
notepad .env
```

Linux、macOS：

```bash
cd ~/ShannonGemini
touch .env && chmod 600 .env
nano .env
```

貼上下面三行，把第二行換成你的金鑰，然後存檔：

```
SHANNON_AI_MODEL=google:gemini-3.8-flash
GEMINI_API_KEY=你的金鑰
SHANNON_MAX_CONCURRENCY=2
```

| 設定 | 用途 |
|---|---|
| `SHANNON_AI_MODEL` | 使用的模型，格式是「供應商:模型名稱」 |
| `GEMINI_API_KEY` | 你的 Gemini 金鑰 |
| `SHANNON_MAX_CONCURRENCY` | 同時執行幾個 AI 代理，1 到 6。數字越小越不吃電腦資源，但掃描比較久。刪掉這行則最多 6 個 |

- `.env` 已設定成不會被 git 上傳。**不要把金鑰寫進其他檔案**，也不要貼到聊天或截圖裡。
- 不要直接複製 `.env.example` 來用，它的預設值不是 Gemini。

## 7. 執行掃描

以下範例假設：

- 測試網站在同一台電腦的 3000 埠
- 網站原始碼在家目錄的 `my-app` 資料夾

請換成你自己的網址和路徑。

> [!IMPORTANT]
> 網站在同一台電腦上時，網址要寫 `host.docker.internal`，**不能寫 `localhost`**。掃描在容器裡執行，容器裡的 `localhost` 指的是容器自己。

### 步驟 1：先檢查金鑰

這一步不會攻擊，只確認金鑰和網址可用。第一次執行會自動建置 Docker 映像檔，需要等一陣子。

Windows：

```powershell
.\shannon start -u http://host.docker.internal:3000 -r $HOME\my-app --validate-model
```

Linux、macOS：

```bash
./shannon start -u http://host.docker.internal:3000 -r ~/my-app --validate-model
```

成功會看到 `Validation COMPLETED`。

### 步驟 2：正式掃描

`-w` 後面是這次掃描的名稱，之後查進度、停止、接續都用它。

Windows：

```powershell
.\shannon start -u http://host.docker.internal:3000 -r $HOME\my-app -w my-app-scan
```

Linux、macOS：

```bash
./shannon start -u http://host.docker.internal:3000 -r ~/my-app -w my-app-scan
```

看到 `Scan started` 之後，掃描會在背景繼續，可以關掉這個視窗。不要關閉 Docker，也不要讓電腦睡眠。

### 常用選項

| 選項 | 用途 |
|---|---|
| `-u` | 目標網址（必填） |
| `-r` | 原始碼資料夾（必填），掃描時以唯讀方式掛載 |
| `-w` | 掃描名稱。用同一個名稱再執行一次就會接續 |
| `-c` | 設定檔，用於登入、掃描範圍等 |
| `-o` | 完成後把報告另外複製到指定資料夾 |
| `-f` | 在畫面上持續顯示紀錄，直到掃描結束 |
| `--validate-model` | 只檢查金鑰和模型 |
| `--validate-auth` | 只檢查登入設定 |

## 8. 查看進度、停止、接續

以下用 Windows 寫法，Linux 和 macOS 請把 `.\shannon` 換成 `./shannon`。都要先進入程式資料夾。

| 想做的事 | 指令 |
|---|---|
| 看進度 | `.\shannon status my-app-scan` |
| 看即時紀錄 | `.\shannon logs my-app-scan` |
| 列出所有掃描 | `.\shannon scans` |
| 停止這次掃描 | `.\shannon stop my-app-scan` |
| 停止所有掃描 | `.\shannon stop --all` |

**接續中斷的掃描：** 用完全相同的網址、路徑和 `-w` 名稱再執行一次 `start`，已完成的步驟不會重做。至少要完成第一個步驟才能接續；如果出現 `This workspace has no completed work to resume.`，請換一個新名稱重新開始。

也可以用瀏覽器開啟 `http://localhost:8233` 查看執行狀況。

## 9. 看報告

報告放在程式資料夾的 `workspaces`，以上面的範例來說：

| 檔案 | 內容 |
|---|---|
| `workspaces/my-app-scan/Security-Assessment-Report.pdf` | 給人看的完整報告 |
| `workspaces/my-app-scan/Security-Assessment-Report.md` | 相同內容的 Markdown 版 |
| `workspaces/my-app-scan/report.sarif` | 給 GitHub 等工具匯入用 |

掃描結束時的狀態：

| 狀態 | 意思 |
|---|---|
| `COMPLETED` | 全部完成 |
| `PARTIAL` | 有部分步驟失敗，報告不完整。用同一個名稱再執行一次，只會重試失敗的部分 |
| `FAILED` | 失敗，畫面會顯示原因 |
| `CANCELLED` | 被手動停止 |

報告裡沒有漏洞，只代表這次沒有攻擊成功，不等於網站絕對安全。重要的發現請由人員再確認一次。

防毒軟體可能把報告裡的攻擊範例誤判為病毒。

## 10. 掃描需要登入的網站

建立一個設定檔，例如家目錄的 `my-app-config.yaml`。

> [!WARNING]
> 設定檔裡有帳號密碼，**請放在程式資料夾外面**，以免被 git 上傳。只使用測試帳號。

```yaml
description: "測試環境的購物網站"

authentication:
  login_type: form
  login_url: "http://host.docker.internal:3000/login"
  credentials:
    username: "test@example.com"
    password: "換成測試帳號的密碼"
  login_flow:
    - "Type $username into the email field"
    - "Type $password into the password field"
    - "Click the 'Sign In' button"
  success_condition:
    type: url_contains
    value: "/dashboard"

rules:
  avoid:
    - description: "不要測試登出功能"
      type: url_path
      value: "/logout"
```

`login_flow` 是登入步驟，欄位和按鈕名稱要和網站畫面上的文字一致。`success_condition` 是登入成功後網址會包含的文字。

先只測試登入。成功後，拿掉 `--validate-auth` 並加上 `-w` 名稱，就是正式掃描。

Windows：

```powershell
.\shannon start -u http://host.docker.internal:3000 -r $HOME\my-app -c $HOME\my-app-config.yaml --validate-auth
```

Linux、macOS：

```bash
./shannon start -u http://host.docker.internal:3000 -r ~/my-app -c ~/my-app-config.yaml --validate-auth
```

兩步驟驗證、限制掃描範圍、只分析不攻擊等設定，請看[完整設定說明（英文）](configuration.md)。

## 11. 更新與移除

**更新：** 在程式資料夾執行。Linux 和 macOS 請把 `npx.cmd` 換成 `npx`，把 `.\shannon` 換成 `./shannon`。

```powershell
git pull
npx.cmd -y pnpm@10.33.0 install --frozen-lockfile
npx.cmd -y pnpm@10.33.0 build
.\shannon build
```

**移除：**

1. 先把要保留的報告從 `workspaces` 複製出來。
2. 執行 `.\shannon reset`，依指示輸入 `confirm`。這會停止所有掃描，並清除執行紀錄資料庫。
3. 執行 `docker image rm shannon-worker` 刪除映像檔。
4. 刪除整個程式資料夾，金鑰檔 `.env` 也會一起刪除。
5. 不再使用的話，到 Google AI Studio 刪除金鑰。

## 12. 常見問題

| 狀況 | 原因與處理 |
|---|---|
| `npx : 因為這個系統上已停用指令碼執行…` | Windows 預設擋掉 `npx`，請改打 `npx.cmd` |
| `No credentials configured` | 找不到金鑰。確認 `.env` 在程式資料夾裡，而且檔名不是 `.env.txt` |
| `Docker must be installed and running` | Docker 沒有開啟。開啟 Docker Desktop，等它啟動完成再試 |
| `AgentExecutionError`（檢查金鑰時） | 通常是金鑰錯誤、失效或額度用完。到 Google AI Studio 確認，或重新建立一把 |
| `Shannon must not be run with sudo.` | 不要加 `sudo`。Linux 請完成[安裝步驟 2](#4-安裝linux) |
| `Repository not found` | `-r` 的路徑不存在，請檢查拼字 |
| 連不到本機網站 | 網址改用 `host.docker.internal`。Linux 上的網站還要監聽 `0.0.0.0`，只開在 `127.0.0.1` 通常連不到 |
| 使用 `hosts` 檔裡的自訂網域 | Linux 和 macOS 會自動帶入，Windows 不會。Windows 請改用 `host.docker.internal` |
| 電腦變得很慢 | 把 `.env` 的 `SHANNON_MAX_CONCURRENCY` 改成 `1`，或在 Docker Desktop 設定裡降低可用的 CPU 和記憶體 |
| 執行 `npx @keygraph/shannon` 結果不同 | 那會下載**原廠版**，不含這份修改。請一律使用程式資料夾裡的 `shannon` |

## 13. 各平台驗證狀態

截至 2026-12-18：

| 平台 | 狀態 |
|---|---|
| Windows 11 | 已用模擬的 AI 伺服器跑完整流程，包含停止、接續與產生 PDF 報告 |
| Linux | 已在 Linux 容器裡以一般帳號跑完相同流程，尚未在實體 Linux 電腦上測試 |
| macOS（含 M 系列晶片） | 尚未實測。原廠支援 macOS，預期可用 |

尚未使用真正的 Gemini 金鑰完成一次完整掃描，所以掃描品質、費用，以及 Gemini 是否會拒絕部分攻擊測試，都還沒有實測結果。

## 授權

本專案沿用原專案的 [AGPL-3.0](../LICENSE) 授權。
