// js/Levels.js
// EASY: 1ステージが非常に長い、冒険感重視のロングコース設計

/*
  x: 横位置 (ブロック単位)
  y: 高さ (1=地面)
  w: 幅
*/

const LEVEL_DATA = {
    // =================================================================
    //  ★ EASY モード（長旅・冒険感重視）
    // =================================================================
    EASY: {
        // Stage 1: 果てしない草原
        // 基本操作になれるための長い平原。エリアごとに地形が変化します。
        1: {
            background: "#60a3bc", // 青空
            platforms: [
                // --- エリア1: 旅立ち（平坦）---
                { x: 0, y: 1, w: 20, color: '#27ae60' },
                { x: 25, y: 3, w: 5, color: '#27ae60' },
                { x: 35, y: 4, w: 8, color: '#27ae60' },
                // --- エリア2: 丘陵地帯（ジャンプ）---
                { x: 48, y: 2, w: 3, color: '#27ae60' },
                { x: 55, y: 3, w: 3, color: '#27ae60' },
                { x: 62, y: 4, w: 3, color: '#27ae60' },
                { x: 70, y: 3, w: 10, color: '#27ae60' },
                // --- エリア3: レンガの遺跡（高い場所）---
                { x: 85, y: 3, w: 2, color: '#e67e22' },
                { x: 90, y: 5, w: 2, color: '#e67e22' },
                { x: 95, y: 3, w: 2, color: '#e67e22' },
                { x: 100, y: 6, w: 5, color: '#e67e22' },
                // --- エリア4: 長い直線と敵 ---
                { x: 115, y: 2, w: 30, color: '#27ae60' },
                // --- エリア5: 最終アスレチック ---
                { x: 150, y: 3, w: 3, color: '#27ae60' },
                { x: 158, y: 5, w: 3, color: '#27ae60' },
                { x: 166, y: 4, w: 3, color: '#27ae60' },
                { x: 175, y: 2, w: 5, color: '#27ae60' },
                { x: 185, y: 3, w: 15, color: '#27ae60' }, // 中継
                { x: 210, y: 4, w: 5, color: '#27ae60' },
                { x: 220, y: 3, w: 10, color: '#27ae60' }  // ゴール手前
            ],
            spikes: [ { x: 20, y: 0, w: 200 } ], // 落ちたら即ミスの長い穴
            enemies: [
                { type: 'normal', x: 40, y: 4, range: 6 },
                { type: 'normal', x: 75, y: 3, range: 8 },
                { type: 'cannon', x: 103, y: 6, dir: -1 },
                { type: 'normal', x: 120, y: 2, range: 10 },
                { type: 'normal', x: 135, y: 2, range: 10 },
                { type: 'cannon', x: 160, y: 1, dir: 1 }, // 下から撃つ
                { type: 'normal', x: 190, y: 3, range: 5 }
            ],
            coins: [ 
                { x: 27, y: 5 }, { x: 55, y: 5 }, { x: 90, y: 7 }, 
                { x: 125, y: 4 }, { x: 130, y: 4 }, { x: 135, y: 4 }, // 並んだコイン
                { x: 158, y: 7 }, { x: 188, y: 5 }, { x: 212, y: 6 }
            ],
            goal: { x: 225, y: 4 }
        },

        // Stage 2: 地底の大空洞
        // 上下ルート分岐がある広い洞窟。
        2: {
            background: "#2c3e50",
            platforms: [
                { x: 2, y: 2, w: 8, color: '#7f8c8d' },
                // 入口
                { x: 15, y: 3, w: 4, color: '#7f8c8d' },
                { x: 25, y: 4, w: 4, color: '#7f8c8d' },
                // 分岐（上ルート）
                { x: 35, y: 6, w: 15, color: '#7f8c8d' }, 
                // 分岐（下ルート）
                { x: 35, y: 2, w: 15, color: '#7f8c8d' },
                // 合流地点の広場
                { x: 60, y: 3, w: 20, color: '#7f8c8d' },
                // 柱渡りゾーン
                { x: 85, y: 2, w: 2, color: '#7f8c8d' },
                { x: 92, y: 4, w: 2, color: '#7f8c8d' },
                { x: 99, y: 6, w: 2, color: '#7f8c8d' },
                { x: 106, y: 4, w: 2, color: '#7f8c8d' },
                { x: 113, y: 2, w: 2, color: '#7f8c8d' },
                // 動く床地帯
                { x: 140, y: 3, w: 5, color: '#7f8c8d' },
                { x: 160, y: 3, w: 10, color: '#7f8c8d' },
                { x: 180, y: 4, w: 10, color: '#7f8c8d' }
            ],
            movingPlatforms: [
                { x: 125, y: 4, w: 3, color: 'silver', speedX: 3, minX: 120, maxX: 135 }
            ],
            spikes: [ { x: 5, y: 0, w: 180 } ],
            enemies: [
                { type: 'cannon', x: 40, y: 6, dir: 1 }, // 上ルートの敵
                { type: 'normal', x: 40, y: 2, range: 10 }, // 下ルートの敵
                { type: 'cannon', x: 75, y: 3, dir: -1 },
                { type: 'flying', x: 95, y: 8, range: 0 }, // 柱エリアの邪魔
                { type: 'flying', x: 109, y: 8, range: 0 },
                { type: 'shooter', x: 165, y: 3 }
            ],
            coins: [ { x: 25, y: 6 }, { x: 45, y: 8 }, { x: 45, y: 4 }, { x: 99, y: 8 }, { x: 128, y: 6 }, { x: 170, y: 6 } ],
            goal: { x: 185, y: 5 }
        },

        // Stage 3: 天空の回廊
        // 動く床メインの長いステージ。
        3: {
            background: "#81ecec",
            platforms: [
                { x: 3, y: 3, w: 5, color: 'skyblue' },
                { x: 25, y: 5, w: 3, color: 'skyblue' },
                { x: 50, y: 3, w: 3, color: 'skyblue' },
                { x: 80, y: 5, w: 3, color: 'skyblue' }, // 中継
                { x: 110, y: 3, w: 3, color: 'skyblue' },
                { x: 140, y: 4, w: 5, color: 'skyblue' },
                { x: 170, y: 3, w: 5, color: 'skyblue' },
                { x: 200, y: 4, w: 5, color: 'skyblue' }
            ],
            movingPlatforms: [
                // 連続するリフト
                { x: 12, y: 4, w: 3, color: '#ffeaa7', speedX: 3, minX: 10, maxX: 22 },
                { x: 35, y: 6, w: 3, color: '#ffeaa7', speedX: 3, minX: 30, maxX: 45 },
                { x: 65, y: 4, w: 3, color: '#ffeaa7', speedY: 3, minY: 2, maxY: 7 }, // 縦移動
                { x: 95, y: 5, w: 3, color: '#ffeaa7', speedX: 4, minX: 90, maxX: 105 },
                { x: 125, y: 3, w: 3, color: '#ffeaa7', speedX: 2, minX: 115, maxX: 135 },
                { x: 155, y: 5, w: 3, color: '#ffeaa7', speedY: -2, minY: 3, maxY: 8 },
                { x: 185, y: 4, w: 3, color: '#ffeaa7', speedX: 3, minX: 178, maxX: 195 }
            ],
            enemies: [
                { type: 'flying', x: 35, y: 8, range: 0 },
                { type: 'flying', x: 65, y: 2, range: 0 },
                { type: 'shooter', x: 142, y: 5 },
                { type: 'flying', x: 180, y: 7, range: 10 }
            ],
            coins: [ { x: 12, y: 6 }, { x: 35, y: 8 }, { x: 65, y: 8 }, { x: 95, y: 7 }, { x: 142, y: 7 }, { x: 185, y: 6 } ],
            goal: { x: 202, y: 5 }
        },

        // Stage 4: マグマ・ブリッジ
        // ファイアバーと長い橋。
        4: {
            background: "#2d3436",
            platforms: [
                { x: 5, y: 3, w: 10, color: '#636e72' },
                { x: 25, y: 3, w: 5, color: '#636e72' },
                { x: 40, y: 3, w: 5, color: '#636e72' },
                { x: 55, y: 3, w: 5, color: '#636e72' },
                { x: 70, y: 3, w: 5, color: '#636e72' },
                { x: 90, y: 3, w: 20, color: '#636e72' }, // 長い橋
                { x: 120, y: 4, w: 3, color: '#636e72' },
                { x: 130, y: 2, w: 3, color: '#636e72' },
                { x: 140, y: 5, w: 3, color: '#636e72' },
                { x: 155, y: 3, w: 10, color: '#636e72' }
            ],
            firebars: [
                { x: 27, y: 3, length: 3, speed: 0.04 },
                { x: 42, y: 3, length: 3, speed: -0.04 },
                { x: 57, y: 3, length: 3, speed: 0.04 },
                { x: 72, y: 3, length: 3, speed: -0.04 },
                { x: 100, y: 3, length: 4, speed: 0.05 } // 橋の真ん中
            ],
            spikes: [ { x: 5, y: 1, w: 160, color: '#e74c3c' } ],
            enemies: [
                { type: 'fast', x: 95, y: 3, range: 10 }, // 橋の上を走る
                { type: 'flying', x: 130, y: 6, range: 0 }
            ],
            coins: [ { x: 27, y: 6 }, { x: 57, y: 6 }, { x: 100, y: 6 }, { x: 130, y: 5 }, { x: 150, y: 5 } ],
            goal: { x: 160, y: 4 }
        },

        // Stage 5: 迷いの森（超・入門編）
        // 足場がとても広く、消えるのも非常にゆっくり。
        5: {
            background: "#006266",
            platforms: [ 
                { x: 3, y: 3, w: 10 }, // スタート地点
                { x: 40, y: 3, w: 5 }, // 中継1
                { x: 80, y: 3, w: 5 }, // 中継2
                { x: 120, y: 3, w: 5 },// 中継3
                { x: 160, y: 3, w: 10 }// ゴール
            ],
            fadingPlatforms: [
                // 前半：超ゆっくり(250)
                { x: 15, y: 4, w: 5, timer: 250 }, 
                { x: 23, y: 5, w: 5, timer: 250 },
                { x: 31, y: 4, w: 5, timer: 250 }, 

                // 中盤：普通のリズム
                { x: 50, y: 4, w: 4, timer: 200 }, 
                { x: 58, y: 5, w: 4, timer: 200 },
                { x: 66, y: 4, w: 4, timer: 200 },
                { x: 74, y: 3, w: 4, timer: 200 },

                // 後半：少し高いところへ
                { x: 90, y: 4, w: 4, timer: 180 }, 
                { x: 98, y: 5, w: 4, timer: 180 }, 
                { x: 106, y: 6, w: 4, timer: 180 }, 
                { x: 114, y: 5, w: 4, timer: 180 },

                // ラスト：ゴールへ
                { x: 130, y: 4, w: 4, timer: 180 }, 
                { x: 138, y: 4, w: 4, timer: 180 }, 
                { x: 146, y: 4, w: 4, timer: 180 }, 
                { x: 154, y: 4, w: 4, timer: 180 }
            ],
            spikes: [ { x: 5, y: 0, w: 160 } ],
            enemies: [
                { type: 'normal', x: 42, y: 3, range: 2 }, // 敵の動く範囲も狭く
                { type: 'normal', x: 122, y: 3, range: 2 }
            ],
            coins: [ { x: 23, y: 7 }, { x: 58, y: 7 }, { x: 98, y: 8 }, { x: 138, y: 6 }, { x: 154, y: 6 } ],
            goal: { x: 165, y: 4 }
        },

        // Stage 6: スノー・マウンテン（ロング）
        // 飛び出す敵と落ちる床。
        6: {
            background: "#dfe6e9",
            platforms: [ { x: 3, y: 3, w: 5, color: '#74b9ff' }, { x: 180, y: 3, w: 10, color: '#74b9ff' } ],
            fallingPlatforms: [
                // セクション1
                { x: 12, y: 4, w: 3 }, { x: 18, y: 5, w: 3 }, { x: 24, y: 4, w: 3 },
                { x: 30, y: 3, w: 3 }, { x: 36, y: 4, w: 3 }, { x: 42, y: 5, w: 3 },
                // セクション2（高いところ）
                { x: 55, y: 6, w: 3 }, { x: 61, y: 7, w: 3 }, { x: 67, y: 6, w: 3 },
                { x: 73, y: 5, w: 3 }, { x: 79, y: 4, w: 3 },
                // セクション3（長い直線）
                { x: 95, y: 4, w: 3 }, { x: 101, y: 4, w: 3 }, { x: 107, y: 4, w: 3 },
                { x: 113, y: 4, w: 3 }, { x: 119, y: 4, w: 3 },
                // セクション4（ラストスパート）
                { x: 135, y: 5, w: 3 }, { x: 141, y: 3, w: 3 }, { x: 147, y: 5, w: 3 },
                { x: 153, y: 3, w: 3 }, { x: 159, y: 5, w: 3 }, { x: 165, y: 3, w: 3 }
            ],
            spikes: [ { x: 5, y: 0, w: 180 } ],
            enemies: [
                { type: 'flying', x: 24, y: 7, axis: 'y', range: 10, speedRate: 3.0 }, 
                { type: 'flying', x: 67, y: 9, axis: 'y', range: 10, speedRate: 3.0 },
                { type: 'flying', x: 107, y: 7, axis: 'y', range: 10, speedRate: 3.0 },
                { type: 'flying', x: 147, y: 8, axis: 'y', range: 10, speedRate: 3.0 }
            ],
            coins: [ { x: 24, y: 7 }, { x: 61, y: 9 }, { x: 107, y: 7 }, { x: 147, y: 8 }, { x: 175, y: 6 } ],
            goal: { x: 185, y: 4 }
        },

        // Stage 7: メカニカル・タワー
        // 縦移動を駆使した高層建築。
        7: {
            background: "#b2bec3",
            platforms: [
                { x: 5, y: 2, w: 5, color: '#636e72' },
                { x: 25, y: 5, w: 5, color: '#636e72' },
                { x: 50, y: 3, w: 5, color: '#636e72' },
                { x: 75, y: 6, w: 5, color: '#636e72' },
                { x: 100, y: 4, w: 5, color: '#636e72' },
                { x: 125, y: 2, w: 5, color: '#636e72' },
                { x: 150, y: 5, w: 5, color: '#636e72' },
                { x: 180, y: 3, w: 8, color: '#636e72' }
            ],
            movingPlatforms: [
                { x: 15, y: 4, w: 3, color: 'silver', speedY: 3, minY: 2, maxY: 7 },
                { x: 38, y: 4, w: 3, color: 'silver', speedY: 3, minY: 2, maxY: 7 },
                { x: 63, y: 5, w: 3, color: 'silver', speedY: 3, minY: 3, maxY: 8 },
                { x: 88, y: 5, w: 3, color: 'silver', speedY: 3, minY: 2, maxY: 7 },
                { x: 113, y: 3, w: 3, color: 'silver', speedY: 3, minY: 1, maxY: 6 },
                { x: 138, y: 4, w: 3, color: 'silver', speedY: 3, minY: 2, maxY: 7 },
                { x: 165, y: 4, w: 3, color: 'silver', speedX: 3, minX: 160, maxX: 170 }
            ],
            enemies: [
                { type: 'cannon', x: 27, y: 5, dir: -1 },
                { type: 'shooter', x: 52, y: 4 },
                { type: 'cannon', x: 102, y: 4, dir: 1 },
                { type: 'shooter', x: 152, y: 6 }
            ],
            coins: [ { x: 15, y: 8 }, { x: 52, y: 7 }, { x: 88, y: 8 }, { x: 138, y: 7 }, { x: 175, y: 6 } ],
            goal: { x: 185, y: 4 }
        },

        // Stage 8: スカイ・フリート（大船団）
        // 複数の飛行船を渡り歩く。
        8: {
            background: "#a29bfe",
            platforms: [
                // 1隻目
                { x: 5, y: 3, w: 10, color: '#e17055' },
                // 2隻目
                { x: 25, y: 5, w: 8, color: '#e17055' },
                // 3隻目
                { x: 45, y: 3, w: 8, color: '#e17055' },
                // 4隻目
                { x: 65, y: 6, w: 8, color: '#e17055' },
                // 5隻目
                { x: 90, y: 4, w: 10, color: '#e17055' },
                // 6隻目
                { x: 115, y: 2, w: 8, color: '#e17055' },
                // 7隻目
                { x: 140, y: 5, w: 10, color: '#e17055' },
                // ゴール船
                { x: 170, y: 3, w: 15, color: '#e17055' }
            ],
            movingPlatforms: [
                { x: 18, y: 4, w: 3, color: 'silver', speedX: 3, minX: 16, maxX: 22 },
                { x: 38, y: 4, w: 3, color: 'silver', speedX: 3, minX: 36, maxX: 42 },
                { x: 58, y: 5, w: 3, color: 'silver', speedX: 3, minX: 56, maxX: 62 },
                { x: 80, y: 5, w: 3, color: 'silver', speedX: 3, minX: 78, maxX: 85 },
                { x: 105, y: 3, w: 3, color: 'silver', speedX: 3, minX: 103, maxX: 110 },
                { x: 130, y: 4, w: 3, color: 'silver', speedX: 3, minX: 128, maxX: 135 },
                { x: 158, y: 4, w: 3, color: 'silver', speedY: 3, minY: 2, maxY: 6 }
            ],
            spikes: [ { x: 5, y: 0, w: 180 } ],
            enemies: [
                { type: 'flying', x: 30, y: 7, range: 5 },
                { type: 'shooter', x: 69, y: 7 },
                { type: 'cannon', x: 95, y: 5, dir: 1 },
                { type: 'flying', x: 119, y: 5, range: 5 },
                { type: 'fast', x: 145, y: 5, range: 4 }
            ],
            coins: [ { x: 29, y: 7 }, { x: 69, y: 8 }, { x: 95, y: 6 }, { x: 145, y: 7 }, { x: 175, y: 6 } ],
            goal: { x: 180, y: 4 }
        },

        // Stage 9: ザ・ラスト・ダンジョン
        // 非常に長く、全ての要素が詰まった最終ステージ。
        // Stage 9: ザ・ラスト・ダンジョン（修正版）
        // 足場をつなげて、最後まで渡れるようにしました
        9: {
            background: "#6c5ce7",
            platforms: [
                { x: 5, y: 2, w: 5, color: 'purple' },
                { x: 25, y: 4, w: 5, color: 'purple' },
                { x: 50, y: 3, w: 5, color: 'purple' },
                { x: 75, y: 5, w: 5, color: 'purple' },
                { x: 100, y: 2, w: 5, color: 'purple' },
                { x: 125, y: 4, w: 5, color: 'purple' },
                { x: 155, y: 3, w: 5, color: 'purple' },
                { x: 185, y: 5, w: 5, color: 'purple' },
                { x: 215, y: 2, w: 5, color: 'purple' },
                { x: 245, y: 3, w: 10, color: 'purple' } // ゴール地点
            ],
            movingPlatforms: [
                // 隙間を埋めるリフトたち
                { x: 15, y: 3, w: 3, color: 'silver', speedY: 3, minY: 2, maxY: 6 },
                { x: 38, y: 4, w: 3, color: 'silver', speedX: 3, minX: 35, maxX: 45 },
                { x: 63, y: 4, w: 3, color: 'silver', speedY: -3, minY: 2, maxY: 7 },
                { x: 88, y: 3, w: 3, color: 'silver', speedX: -3, minX: 85, maxX: 95 },
                { x: 113, y: 3, w: 3, color: 'silver', speedY: 4, minY: 1, maxY: 6 },
                { x: 140, y: 4, w: 3, color: 'silver', speedX: 4, minX: 135, maxX: 150 },
                { x: 170, y: 4, w: 3, color: 'silver', speedY: -4, minY: 2, maxY: 8 },
                { x: 200, y: 3, w: 3, color: 'silver', speedX: 2, minX: 195, maxX: 210 },
                { x: 230, y: 3, w: 3, color: 'silver', speedX: 3, minX: 225, maxX: 240 } // 最後の一押し
            ],
            
            firebars: [ 
                { x: 27, y: 4, length: 3, speed: 0.05 },
                { x: 77, y: 5, length: 4, speed: -0.05 },
                { x: 127, y: 4, length: 3, speed: 0.05 },
                { x: 187, y: 5, length: 4, speed: -0.05 }
            ],
            spikes: [ { x: 5, y: 0, w: 250 } ],
            enemies: [
                { type: 'shooter', x: 52, y: 4 },
                { type: 'flying', x: 90, y: 7, range: 0 },
                { type: 'cannon', x: 102, y: 3, dir: 1 },
                { type: 'fast', x: 157, y: 3, range: 2 },
                { type: 'shooter', x: 217, y: 3 }
            ],
            coins: [ { x: 27, y: 7 }, { x: 52, y: 6 }, { x: 102, y: 5 }, { x: 140, y: 6 }, { x: 187, y: 8 }, { x: 230, y: 6 } ],
            goal: { x: 250, y: 4 }
        }
    },

    // =================================================================
    //  ★ HARD モード（テクニカル・鬼畜）
    //  ※ここは前回と同じままで維持（もし変更必要なら言ってください）
    // =================================================================
    HARD: {
        // Stage 1: 平原の悪夢
        1: {
            background: "#60a3bc",
            platforms: [
                { x: 0, y: 1, w: 5, color: '#27ae60' },
                { x: 10, y: 3, w: 2, color: '#27ae60' },
                { x: 18, y: 5, w: 2, color: '#27ae60' },
                { x: 26, y: 2, w: 2, color: '#27ae60' },
                { x: 34, y: 4, w: 2, color: '#27ae60' },
                { x: 42, y: 6, w: 2, color: '#27ae60' },
                { x: 55, y: 3, w: 10, color: '#27ae60' },
                { x: 75, y: 4, w: 5, color: '#27ae60' }
            ],
            spikes: [ { x: 5, y: 0, w: 80 } ],
            enemies: [
                { type: 'cannon', x: 58, y: 3, dir: 1, timer: 90 },
                { type: 'cannon', x: 62, y: 3, dir: -1, timer: 90 },
                { type: 'fast', x: 55, y: 3, range: 10 }
            ],
            coins: [ { x: 10, y: 5 }, { x: 26, y: 4 }, { x: 42, y: 8 }, { x: 60, y: 5 } ],
            goal: { x: 77, y: 5 }
        },

        // Stage 2: 弾幕洞窟
        2: {
            background: "#2c3e50",
            platforms: [
                { x: 2, y: 2, w: 3, color: '#7f8c8d' },
                { x: 2, y: 14, w: 100, color: '#34495e' }, // 天井
                { x: 12, y: 4, w: 2, color: '#7f8c8d' },
                { x: 22, y: 4, w: 2, color: '#7f8c8d' },
                { x: 32, y: 4, w: 2, color: '#7f8c8d' },
                { x: 42, y: 2, w: 2, color: '#7f8c8d' },
                { x: 52, y: 5, w: 2, color: '#7f8c8d' },
                { x: 65, y: 3, w: 15, color: '#7f8c8d' },
                { x: 90, y: 4, w: 5, color: '#7f8c8d' }
            ],
            enemies: [
                { type: 'cannon', x: 12, y: 4, dir: 1, timer: 120 },
                { type: 'cannon', x: 22, y: 4, dir: 1, timer: 120 },
                { type: 'cannon', x: 32, y: 4, dir: 1, timer: 120 },
                { type: 'shooter', x: 70, y: 3 },
                { type: 'shooter', x: 75, y: 3 }
            ],
            spikes: [ { x: 5, y: 0, w: 90 } ],
            coins: [ { x: 22, y: 6 }, { x: 42, y: 4 }, { x: 72, y: 5 } ],
            goal: { x: 92, y: 5 }
        },

        // Stage 3: アスレチック・ハード
        3: {
            background: "#81ecec",
            platforms: [
                { x: 3, y: 3, w: 3, color: 'skyblue' },
                { x: 90, y: 3, w: 5, color: 'skyblue' }
            ],
            movingPlatforms: [
                { x: 10, y: 3, w: 2, color: 'silver', speedX: 0, speedY: 4, minY: 2, maxY: 8 },
                { x: 18, y: 6, w: 2, color: 'silver', speedX: 3, minX: 15, maxX: 25 },
                { x: 35, y: 4, w: 2, color: 'silver', speedX: 2, speedY: 2, minX: 35, maxX: 40, minY: 2, maxY: 6 },
                { x: 55, y: 5, w: 3, color: 'silver', speedX: 2.5, minX: 45, maxX: 60 },
                { x: 75, y: 3, w: 2, color: 'silver', speedX: 0, speedY: -5, minY: 1, maxY: 9 }
            ],
            fadingPlatforms: [
                { x: 28, y: 4, w: 2, timer: 60 },
                { x: 65, y: 6, w: 2, timer: 60 }
            ],
            enemies: [
                { type: 'flying', x: 40, y: 8, range: 10, speedRate: 2.0 },
                { type: 'flying', x: 60, y: 2, range: 10, speedRate: 2.0 }
            ],
            coins: [ { x: 18, y: 8 }, { x: 35, y: 6 }, { x: 55, y: 7 } ],
            goal: { x: 92, y: 4 }
        },

        // Stage 4: 灼熱地獄
        4: {
            background: "#2d3436",
            platforms: [
                { x: 2, y: 3, w: 5, color: '#636e72' },
                { x: 15, y: 3, w: 2, color: '#636e72' },
                { x: 25, y: 3, w: 2, color: '#636e72' },
                { x: 35, y: 3, w: 2, color: '#636e72' },
                { x: 45, y: 5, w: 2, color: '#636e72' },
                { x: 55, y: 3, w: 2, color: '#636e72' },
                { x: 65, y: 5, w: 2, color: '#636e72' },
                { x: 80, y: 3, w: 5, color: '#636e72' }
            ],
            firebars: [
                { x: 15, y: 3, length: 4, speed: 0.06 },
                { x: 25, y: 3, length: 4, speed: -0.06 },
                { x: 35, y: 3, length: 4, speed: 0.06 },
                { x: 45, y: 5, length: 4, speed: 0.08 },
                { x: 55, y: 3, length: 4, speed: -0.08 },
                { x: 65, y: 5, length: 4, speed: 0.08 }
            ],
            spikes: [ { x: 5, y: 1, w: 80, color: '#e74c3c' } ],
            coins: [ { x: 25, y: 6 }, { x: 45, y: 7 }, { x: 65, y: 7 } ],
            goal: { x: 82, y: 4 }
        },

        // Stage 5: 忘却の足場（修正版）
        // 消えるタイミングをずらして、リズムよく進めるように調整
        // Stage 5: 忘却の足場（難関版）
        // 狭い足場とシューターの攻撃。
        5: {
            background: "#006266",
            platforms: [ 
                { x: 3, y: 3, w: 5 }, 
                { x: 60, y: 3, w: 5 }, // 中継
                { x: 120, y: 3, w: 5 },
                { x: 180, y: 3, w: 5 }
            ],
            fadingPlatforms: [
                // 前半
                { x: 12, y: 4, w: 3, timer: 150 }, { x: 20, y: 5, w: 3, timer: 150 },
                { x: 28, y: 4, w: 3, timer: 150 }, { x: 36, y: 3, w: 3, timer: 150 },
                { x: 44, y: 4, w: 3, timer: 150 }, { x: 52, y: 5, w: 3, timer: 150 },
                { x: 106, y: 4, w: 2, timer: 120 }, { x: 112, y: 5, w: 2, timer: 120 },
                // 中盤（狭い！）
                { x: 70, y: 4, w: 2, timer: 120 }, { x: 76, y: 5, w: 2, timer: 120 },
                { x: 82, y: 6, w: 2, timer: 120 }, { x: 88, y: 5, w: 2, timer: 120 },
                { x: 94, y: 4, w: 2, timer: 120 }, { x: 100, y: 3, w: 2, timer: 120 },
                // 後半
                { x: 130, y: 5, w: 3, timer: 120 }, { x: 140, y: 5, w: 3, timer: 120 },
                { x: 150, y: 5, w: 3, timer: 120 }, { x: 160, y: 5, w: 3, timer: 120 },
                { x: 168, y: 4, w: 3, timer: 120 }, { x: 175, y: 5, w: 3, timer: 120 }
            ],
            spikes: [ { x: 5, y: 0, w: 180 } ],
            enemies: [
                { type: 'shooter', x: 62, y: 4 },
                { type: 'shooter', x: 122, y: 4 }
            ],
            coins: [ { x: 28, y: 7 }, { x: 62, y: 6 }, { x: 82, y: 8 }, { x: 140, y: 7 }, { x: 170, y: 6 } ],
            goal: { x: 182, y: 4 }
        },

        // Stage 6: 崩落ラッシュ（強化版）
        // 落ちる床の上で、上下の敵を避けながら進む高難度ステージ
        // Stage 6: 崩落ラッシュ（砲撃地獄版）
        // 落ちる床の上で、大量の狙撃をかいくぐる
        6: {
            background: "#dfe6e9",
            platforms: [ { x: 3, y: 3, w: 3, color: '#74b9ff' }, { x: 95, y: 3, w: 5, color: '#74b9ff' } ],
            fallingPlatforms: [
                { x: 10, y: 4, w: 2 }, { x: 16, y: 5, w: 2 }, { x: 22, y: 6, w: 2 },
                { x: 28, y: 5, w: 2 }, { x: 34, y: 4, w: 2 }, { x: 40, y: 3, w: 2 },
                { x: 50, y: 4, w: 2 }, { x: 56, y: 6, w: 2 }, { x: 62, y: 4, w: 2 },
                { x: 72, y: 5, w: 2 }, { x: 78, y: 3, w: 2 }, { x: 84, y: 6, w: 2 }, { x: 90, y: 4, w: 2 }
            ],
            spikes: [ { x: 5, y: 0, w: 95 } ],
            enemies: [
                // ★追加：大量のキャノン（timerを変えてリズムをずらす）
                { type: 'cannon', x: 15, y: 8, timer: 120 }, // 上空から
                { type: 'cannon', x: 25, y: 2, timer: 90 },  // 下から
                
                { type: 'cannon', x: 40, y: 7, timer: 60 },  // 早撃ち
                { type: 'cannon', x: 55, y: 2, timer: 100 }, 
                
                { type: 'cannon', x: 70, y: 8, timer: 80 },  // 終盤の壁
                { type: 'cannon', x: 85, y: 7, timer: 60 },  // ゴール前の猛攻
                
                // おまけの飛行敵
                { type: 'flying', x: 60, y: 8, axis: 'y', range: 4, speedRate: 2.0 }
            ],
            coins: [ { x: 22, y: 8 }, { x: 56, y: 8 }, { x: 84, y: 8 } ],
            goal: { x: 97, y: 4 }
        },

        // Stage 7: デストラップ
        // Stage 7: デストラップ（修正版）
        // 飛び出すトゲの罠を追加
        7: {
            background: "#b2bec3",
            platforms: [
                { x: 5, y: 3, w: 3, color: '#636e72' },
                { x: 15, y: 6, w: 2, color: '#636e72' },
                { x: 25, y: 3, w: 3, color: '#636e72' }, // 少し広く
                
                // ここにトゲが生える
                { x: 35, y: 3, w: 15, color: '#636e72' }, 
                
                { x: 60, y: 4, w: 2, color: '#636e72' },
                { x: 80, y: 4, w: 5, color: '#636e72' }
            ],
            movingPlatforms: [
                { x: 70, y: 4, w: 2, color: 'silver', speedX: 2, minX: 68, maxX: 72 }
            ],
            spikes: [ 
                { x: 5, y: 0, w: 80 }
                // ★削除：詰みポイントだった天井トゲを消しました
            ],
            // ★新ギミック：飛び出すトゲ（床の高さy:3に合わせて配置）
            movingSpikes: [
                { x: 37, y: 3, timer: 0 },   // 左から順に生えてくる
                { x: 40, y: 3, timer: 60 },
                { x: 43, y: 3, timer: 120 },
                { x: 46, y: 3, timer: 180 }
            ],
            enemies: [
                { type: 'flying', x: 15, y: 8, range: 0 },
                { type: 'cannon', x: 60, y: 5, dir: -1 },
                { type: 'fast', x: 80, y: 4, range: 5 }
            ],
            coins: [ { x: 15, y: 8 }, { x: 40, y: 5 }, { x: 60, y: 6 } ],
            goal: { x: 82, y: 5 }
        },

        // Stage 8: 空中決戦
        8: {
            background: "#a29bfe",
            platforms: [
                { x: 5, y: 3, w: 5, color: '#e17055' },
                { x: 85, y: 3, w: 5, color: '#e17055' }
            ],
            movingPlatforms: [
                { x: 15, y: 4, w: 2, color: 'silver', speedX: 3, minX: 12, maxX: 18 },
                { x: 27, y: 6, w: 2, color: 'silver', speedX: -4, minX: 27, maxX: 33 },
                { x: 45, y: 4, w: 2, color: 'silver', speedY: 4, minY: 2, maxY: 8 },
                { x: 60, y: 5, w: 2, color: 'silver', speedX: 4, minX: 55, maxX: 65 },
                { x: 75, y: 3, w: 2, color: 'silver', speedY: -4, minY: 2, maxY: 7 }
            ],
            spikes: [ { x: 5, y: 0, w: 90 } ],
            enemies: [
                { type: 'flying', x: 30, y: 8, range: 0 },
                { type: 'shooter', x: 45, y: 5 }
            ],
            coins: [ { x: 30, y: 8 }, { x: 45, y: 6 }, { x: 75, y: 6 } ],
            goal: { x: 87, y: 4 }
        },

        // Stage 9: カオス・ロード
        9: {
            background: "#6c5ce7",
            platforms: [
                { x: 5, y: 2, w: 5, color: 'purple' },
                { x: 90, y: 3, w: 5, color: 'purple' }
            ],
            movingPlatforms: [
                { x: 20, y: 4, w: 2, color: 'silver', speedX: 0, speedY: 4, minY: 2, maxY: 7 },
                { x: 50, y: 5, w: 2, color: 'silver', speedX: 3, minX: 45, maxX: 55 },
                { x: 80, y: 4, w: 2, color: 'silver', speedX: 0, speedY: -4, minY: 2, maxY: 7 }
            ],
            fallingPlatforms: [
                { x: 35, y: 5, w: 2 }, { x: 65, y: 4, w: 2 }
            ],
            firebars: [
                { x: 20, y: 4, length: 4, speed: 0.08 },
                { x: 80, y: 4, length: 4, speed: -0.08 }
            ],
            spikes: [ { x: 5, y: 0, w: 90 } ],
            enemies: [
                { type: 'fast', x: 50, y: 5, range: 2 },
                { type: 'flying', x: 35, y: 7, range: 0 }
            ],
            coins: [ { x: 20, y: 7 }, { x: 50, y: 7 }, { x: 80, y: 7 } ],
            goal: { x: 92, y: 4 }
        }
    }
};