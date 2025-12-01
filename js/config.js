/* ===========================================================
   【ゲーム設定ファイル (config.js)】
   ここを書き換えるだけで、ゲーム全体の内容・画像・色をカスタマイズできます。
   =========================================================== */

const GameConfig = {

    // -------------------------------------------------------
    // 1. ゲームの基本情報
    // -------------------------------------------------------
    title: "はっちゃんの冒険",

    //game.jsのdrawendingscreen関数のとこで、EASYモードのエンディングの文字を変えれる
    // -------------------------------------------------------
    // 3. 画像ファイルの設定
    // -------------------------------------------------------
    useImageFile: true, // trueなら画像を使用、falseなら四角形で表示
    
    //ゲーム画面内の背景(Stage 1〜9の背景)600px × 400px(または 1200 × 800)
    // ゲーム画面（Canvas）のサイズが 600x400 で固定されているため、これに合わせるのが一番キレイです。高画質にしたい場合は倍のサイズでもOKです。
    // 外側の壁紙(画面外の黒い部分)1920px × 1080pxパソコンのモニターで一般的なフルHDサイズです。スマホでもPCでも、CSSが自動でいい感じに拡大縮小してくれます。
    // キャラクター画像自由。プログラム側で指定したサイズ（例: 40x40）に強制的に縮小・拡大して表示されるので、元の画像が大きくても小さくても大丈夫です。※あまり大きすぎると（例: 2000pxなど）、読み込みが遅くなります。
    
    // 【画像パスの指定】
    // 必要な画像を assets フォルダに入れて、ここにファイル名を書きます。
    imagePaths: {
        
        // --- プレイヤー (操作キャラ) ---
        // ※歩行アニメーション用 (スプライトシート)
        // NanoBanana等で「(立ち姿) | (右足出す)| (戻す) | (左足出す)」の順で横に並べた画像を作成
        playerEasy:  "./assets/hattyanaprite.png", // [EASY] 白猫などの画像
        playerHard:  "./assets/hattyanhardsprite.png", // [HARD] 黒猫などの画像
        
        // --- ジャンプ時の画像 (1枚絵) ---
        // ジャンプ中のポーズ画像。アニメーションしません。
        jumpEasy:    "./assets/hattyanjump.png",   // [EASY] ジャンプ画像
        jumpHard:    "./assets/hattyanhardjump.png",   // [HARD] ジャンプ画像

        // --- ショット (攻撃) 画像 ---
        // 弾の画像。指定しない場合は黄色い丸になります。
        shotEasy:    "./assets/hattyanbuki.png",    // [EASY] 例: 毛糸玉など
        shotHard:    "./assets/hattyanhardbuki.png",    // [HARD] 例: 炎など

        // --- その他のプレイヤー状態 ---
        playerHurt:  "./assets/cryhattyan.png", // ダメージを受けた時の画像 (1枚絵)
        playerHappy: "./assets/happyhattyan.png",    // ゴール時の喜び画像 (1枚絵)
        
        // --- UI・演出用 ---
        menuChar:    "./assets/happon.png",    // タイトル
        selectChar:  "./assets/hattyanQ.png",//ステージ選択画面
        ending:      "./assets/hattyanending.png", // エンディング画面のイラスト
        gameOverChar: "./assets/cryhattyan.png",   // ゲームオーバー画面のイラスト
        
        collab:      "./assets/collabhattyan.png",    // 裏ステージクリア時のご褒美画像

        // --- オブジェクト ---
        coin:        "./assets/hattyancoin.png",        // コインの画像

        //エンドロール
        creditProducer: "./assets/xicon.png", 
        creditModel:    "./assets/hattyanJump.png",
        trueEnding: "./assets/hattyantrue.png",

        //このキャラクターを使わず、コンセプトが似たようなそれぞれのノーマルの敵、空を飛ぶ敵、足が速い敵を一つの画像にまとめて生成して
        //敵は、マリオのクリボーと同じくらいの大きさでおねがい
        //大きさだけね
        // --- 敵キャラクター ---
        enemies: {
            normal:     "./assets/nomalhattyan.png", // 普通に歩く敵
            flying:     "./assets/flyhattyan.png", // 空を飛ぶ敵
            fast:       "./assets/speedhattyan.png", // 足が速い敵
            boss:       "./assets/hattyanboss.png", // 通常ボス
            true_boss:  "./assets/cat.png", // 裏ボス
            projectile: "./assets/hattyanbossbuki.png", // 敵が撃ってくる弾
            true_projectile: "./assets/cat.png" // 裏ボスの弾
        }
    },


    // -------------------------------------------------------
    // 4. サイズ設定 (ピクセル単位)
    // -------------------------------------------------------
    // ※画像サイズがバラバラでも、ここで指定した大きさに強制統一されます！
    
    characterSize: {
        player: { width: 20, height: 30 }, // プレイヤーこれは当たり判定のサイズでキャラの描画はPlayer.jsの162行目
        
        // ★修正：敵の種類ごとにサイズを設定できるように変更！
        enemies: {
            normal:     { width: 70, height: 70 }, // 普通の敵
            flying:     { width: 70, height: 70 }, // 空飛ぶ敵
            fast:       { width: 50, height: 50 }, // 足が速い敵（少し小さくしてみたり）
            boss:       { width: 110, height: 110 }, // 通常ボス
            true_boss:  { width: 120, height: 120 }, // 裏ボス（さらに巨大！）
            
            cannon:     { width: 70, height: 70 }, // 砲台
            
            projectile: { width: 20, height: 20 }, // 敵の弾
            true_projectile: { width: 50, height: 50 } // 裏ボスの弾
        },

        coin:   { width: 50, height: 50 }
    },

    // --- アニメーション設定 (歩行時) ---
    animation: {
        frameCount: 4,    // 画像に含まれるコマ数 (1枚絵なら1、歩くアニメなら4など)
        speed: 5,         // アニメの速さ (数字が大きいほどゆっくり動く)

        directionFix: 1,
    },

    // --- UI画面でのキャラクター表示サイズ ---
    uiSizes: {
        title:    { width: 160, height: 160 }, // タイトル画面
        select:   { width: 180, height: 180 }, // ステージ選択画面
        gameover: { width: 190, height: 190 }, // ゲームオーバー画面
        goal:     { width: 300, height: 300 }, // ゴール画面
        ending:   { width: 200, height: 200 }  // エンディング画面
    },


    // -------------------------------------------------------
    // 5. カラーテーマ & 背景設定
    // -------------------------------------------------------
    theme: {
        
        // --- ★画面「外」の壁紙設定 ---
        // ゲーム画面(Canvas)の外側、ブラウザ全体の背景です。
        // PCモニター推奨サイズ: 16:9 (CSSで自動調整されます)      
        // 画像を使いたいときはパスを書く (例: "./assets/wallpaper.png")
        // 画像を使わないときは "" (空文字) にする
        webpageBackgroundImage: "./assets/titlegamengai.png", 

        // 画像がないときの色 (CSSカラーコード)
        webpageBackgroundColor: "#743030ff", 


        // --- ★ゲーム画面「内」の背景設定 ---
        // ゲームプレイ中の背景画像です。
        // 推奨サイズ: 3:2 (Canvasサイズに合わせる)
        
        bgImageTitle: "./assets/titlehaikei.png", // タイトル画面の背景画像
        
        // --- 画像がない場合の予備色 & 文字色 ---
        backgroundTitle: "#ffeaa7", // タイトル画面の背景色 (画像がない時用)
        titleText:       "#2d3436", // タイトル画面の文字色
        
        backgroundEasy: "#f7f3e8",  // [EASY] 背景色
        backgroundHard: "#2c3e50",  // [HARD] 背景色
        
        // --- ゲーム内オブジェクトの色 (画像がない場合に使用) ---
        platform:   "#8b5a2b", // 地面・足場の色
        enemy:      "#e74c3c", // 敵の色
        goal:       "#4ecdc4", // ゴールの色
        text:       "#ffffff", // UI文字色 (スコアなど)
        textBorder: "#000000"  // 文字のフチ取り色
    },
    credits: [
        { role: "Game Producer",    name: "ニャンくん",    imageKey: "creditProducer" },
        { role: "Character Model",  name: "はっちゃん", imageKey: "creditModel" },
        
        // ↓ ここが switch文の "case" と一致していれば表示されます！
        { role: "Enemy",            name: "蜂",    imageKey: "enemyNormal" },
        { role: "Enemy",            name: "飛蜂",    imageKey: "enemyFlying" },
        { role: "Enemy",            name: "速蜂",  imageKey: "enemyFast" },
        { role: "Last Boss",        name: "悪八",      imageKey: "boss" },
        
        { role: "相棒",   name: "Gemini (AI)" } 
    ]
};