# 聖誕節轉盤

供大學生在交換禮物、系上聚會、宿舍派對使用的繁體中文網頁 App。兩種玩法均可自訂，支援 2 至 12 個選項。每次抽籤各選項機率相同，抽過的選項仍可再抽。選項和最近 20 筆抽籤紀錄保存在目前瀏覽器。

## 在本機開啟

用瀏覽器開啟 `dist/index.html` 即可試玩。使用同一網站網址和瀏覽器，可保留先前資料。

## 部署到 Render

1. 解壓縮後，將專案內的 `dist/`、`render.yaml` 和本文件放到 GitHub 儲存庫根目錄。
2. 開啟 Render Dashboard，選擇 **New → Blueprint** 並連接該儲存庫。Render 會讀取根目錄的 `render.yaml`。
3. 也可手動建立 **Static Site**。Build Command 填 `test -f dist/index.html`，Publish Directory 填 `dist`。Root Directory 保持空白。

專案只使用 HTML、CSS、JavaScript 和 Canvas，無須安裝套件、設定環境變數或建立資料庫。

## 視覺參考

[ToolNeko 手繪聖誕插畫](https://toolneko.com/zh-tw/tools/illustrations/christmas/hand-drawn/) 是設計需求中的參考連結。介面裝飾由 Canvas、CSS 與文字符號繪製。
