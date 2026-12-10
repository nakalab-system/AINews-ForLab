# LABCAST / AINews-ForLab

中山研の要約済みゼミ記録を、約1分の研究ニュースにして自動上映するNext.jsアプリです。

文字起こし入力 → 大学のnewscast APIで動画生成 → 上映リストへ自動追加 → 直近1か月分をループ。

## Vercelへデプロイ

1. Vercelの **Add New → Project** で `nakalab-system/AINews-ForLab` をImport。
2. Frameworkは **Next.js**、Root Directoryは **リポジトリのルート（`.`）**、Node.jsは **22.x**。Buildは `npm run build`、Installは `npm ci`。
3. Vercel Marketplaceから **Upstash Redis** を作成し、このプロジェクトのProductionに接続。
4. 以下の環境変数を設定してDeploy。あとから設定した場合はRedeploy。

| 変数 | 設定 |
|---|---|
| `VIDEO_API_BASE_URL` | `https://eagle5.fu.is.saga-u.ac.jp/newscast` |
| `VIDEO_API_PROVIDER` | `newscast` |
| `VIDEO_API_KEY` | 別途共有された生成APIキー |
| `UPSTASH_REDIS_REST_URL` | Upstashから提供されたREST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Upstashから提供されたREST Token |
| `LABCAST_USER` | `lab`（省略時も同じ） |
| `LABCAST_PASSWORD` | 研究室で共有する十分に長いパスワード |
| `LABCAST_STORAGE_PREFIX` | `labcast-production` |
| `VIDEO_DURATION_SECONDS` | `60` |

Marketplaceが `KV_REST_API_URL` / `KV_REST_API_TOKEN` を設定する場合は、その名前でも認識します。TCP接続用の `REDIS_URL` のみでは動きません。APIキー・Redis Tokenに `NEXT_PUBLIC_` を付けないでください。

Previewには別のデータベース、または `LABCAST_STORAGE_PREFIX=labcast-preview` を設定してください。同じPrefixでProductionとPreviewを接続すると、上映リストも共有されます。

5. 公開URLを開き、共通ユーザー名・パスワードでログイン。
6. `/` で「生成サーバーに接続済み」を確認し、テスト記録を投入。
7. `/screen` を研究室のディスプレイで開く。ブラウザーが音声付き自動再生を拒否した場合、初回に「音声付き上映を開始する」を押す。

Vercelではパスワード未設定時に503、未認証時に401で保護します。Redis未設定の場合はローカルディスクへ代替保存せず、エラーになります。Vercel Deployment Protectionが有効な場合は、その認証も必要です。

## 保存と動作

- 文字起こし、生成履歴、上映リスト、生成受付記録をRedisに永続保存。同時更新はRedis Luaによるリビジョン比較で保護します。
- 動画生成自体はVercelでは実行せず、大学サーバーに依頼します。APIキーはサーバーから `X-API-Key` ヘッダーで送信。
- MP4は大学サーバーから認証付きで中継。Vercel上では1レスポンス最大1MiBのRange配信を使います。生成サーバーのRange対応が必要です。
- 入力画面または上映画面が開いている間、5秒おきに進捗を同期します。両方を閉じても大学サーバーで生成は続きます。再度開いた際に上映リストへ同期します。常駐ワーカーやCronは不要です。
- 上映対象は日本時間の「前月同日〜当日」のゼミ。前月に同じ日がない場合は前月末を境界とします。期限切れは記録を残して上映対象から外します。
- 動画は大学サーバー上に保存されます。そちらで削除された動画は再生できません。クラウド版のMP4手動アップロードは無効です。
- 小規模実証向けで履歴・動画は各100件まで。大規模運用前にレコード単位の保存とアーカイブを導入してください。

## PR #1対応の動画設定

[動画生成本体のPR #1](https://github.com/nakalab-system/AINews-LLM/pull/1) のフォームに対応しています。

- キャスター・伝え方・台本再利用を画面で指定。初期値は `human / restrained / reuse_script=true`。
- 横長・studio、番組名「中山研ニュース」、目標60秒。
- capabilitiesで利用できる方式を確認。台本はollama → llamacpp → transformers → template、音声はkokoro → voicevox → sapiを優先。無音への自動切替はしません。
- テンプレートのみの場合は画面に表示します。新しいキャスター素材・口元・字幕・尺調整は生成サーバーへのPR反映が必要です。画面だけではPRのデプロイ有無を判定できません。
- 旧VIDEO_PRESENTER / VIDEO_TONE / VIDEO_LAYOUT / VIDEO_LLM / VIDEO_TTSの固定設定より画面設定・機能検出を使用します。

## ローカル起動

Node.js 22を使用してください。

```powershell
npm ci
# 初回のみ。既存設定は上書きしない
Copy-Item .env.example .env.local
# .env.localにVIDEO_API_KEYを設定
npm run dev
```

入力画面: http://127.0.0.1:3200/  上映画面: http://127.0.0.1:3200/screen

ローカルでRedisを設定しない場合は `.lab-data` / `.video-data` に保存します。ローカルの記録はVercelへ自動移行しません。`.env.local`・生成データはGit対象外です。

## 検証

```sh
npm test
npm run build
node scripts/check-automatic.mjs
node scripts/check-automatic.mjs --cloud
```

統合テストは模擬の動画APIとRedis RESTサーバーを使い、実データと分離します。実際のUpstash・Vercelでの再生と保存はデプロイ後に確認してください。

実証成功条件: 3回連続のゼミで、投入後の原稿・動画の手直しなしに自動上映まで完了すること。
