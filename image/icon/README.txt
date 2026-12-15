ぼくの家庭菜園 アイコン完全セット
================================

中身
- icon-512.png / icon-192.png : アプリアイコン（Android・PWA用）
- icon-maskable-512.png : Androidで丸く切り取られても欠けない版
- apple-touch-icon.png (180x180) : iPhoneのホーム画面用
- favicon.ico / favicon-32.png : ブラウザのタブ用
- manifest.json : ホーム画面に追加したときの名前・アイコン設定

使い方（このリポジトリ）
アイコンは image/icon/ に配置し、start.html と index.html の <head> から参照します。

<link rel="icon" href="image/icon/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="image/icon/favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="image/icon/apple-touch-icon.png">
<link rel="manifest" href="image/icon/manifest.json">
<meta name="theme-color" content="#b3e3fa">

manifest.json 内のアイコン画像パスは manifest.json 自身からの相対パスです。
起動先は image/icon/manifest.json から start.html を指す ../../start.html です。
ホーム画面への追加確認は HTTPS で公開したページで行ってください。
