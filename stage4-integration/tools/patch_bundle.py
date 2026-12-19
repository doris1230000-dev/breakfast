#!/usr/bin/env python3
"""第四階段整合：對原始 index.html（React 打包檔）做最小、可追蹤的字串修補。
用法：python3 patch_bundle.py <原始index.html> <輸出index.html> [--preview]
每個修補的 old 字串必須在原檔中「剛好出現一次」，否則中止（避免誤改）。
"""
import sys

def esc(s):
    # 原打包檔中的中文都是 \\uXXXX 形式
    out = []
    for c in s:
        o = ord(c)
        if o < 128:
            out.append(c)
        elif o > 0xFFFF:  # emoji 等需拆成 surrogate pair
            o -= 0x10000
            out.append('\\u%04X\\u%04X' % (0xD800 + (o >> 10), 0xDC00 + (o & 0x3FF)))
        else:
            out.append('\\u%04X' % o)
    return ''.join(out)

PATCHES = [
    # 1) 冰霜山谷最東邊新增「前往第四階段」的門；新增第四區（氣球尋物挑戰）
    ('zone',
     # 冰霜山谷＝第四階段：移除原本的野生怪獸與長老，改放 8 個氣球關卡（保留回城堡的門與寶箱）
     '{id:"w1",kind:"wild",x:.16,y:.58,label:""},{id:"w2",kind:"wild",x:.27,y:.58,label:""},{id:"w3",kind:"wild",x:.38,y:.58,label:""},{id:"chest",kind:"chest",x:.49,y:.58,label:"寶箱"},{id:"w4",kind:"wild",x:.6,y:.58,label:""},{id:"w5",kind:"wild",x:.71,y:.58,label:""},{id:"w6",kind:"wild",x:.82,y:.58,label:""},{id:"sign",kind:"sign",x:.94,y:.58,label:"更多地區還在雲的後面。先把這四座地方的朋友找齊吧！"}]}]',
     '{id:"f1",kind:"findit",x:.15,y:.58,label:"初級1"},'
     '{id:"f2",kind:"findit",x:.25,y:.58,label:"初級2"},'
     '{id:"f3",kind:"findit",x:.35,y:.58,label:"初級3"},'
     '{id:"f4",kind:"findit",x:.45,y:.58,label:"中級1"},'
     '{id:"chest",kind:"chest",x:.53,y:.58,label:"寶箱"},'
     '{id:"f5",kind:"findit",x:.61,y:.58,label:"中級2"},'
     '{id:"f6",kind:"findit",x:.71,y:.58,label:"中級3"},'
     '{id:"f7",kind:"findit",x:.81,y:.58,label:"進階"},'
     '{id:"f8",kind:"findit",x:.9,y:.58,label:"高級"},'
     '{id:"sky",kind:"skyisle",x:.98,y:.58,label:"天空之島"}]},'
     '{id:"balloon",name:"冰霜山谷・氣球廣場",line:"彩色氣球從天空飄下來",bg:s2("/game/zone-title.jpg"),spots:['
     '{id:"west",kind:"gate",x:.05,y:.58,to:"frost",label:"回冰霜山谷"}]}]'),
    # 1b) 冰霜山谷就是第四階段：在地圖上加上氣球裝飾
    # 2) 地區門的魔王檢查：冰霜山谷沒有魔王，前往第四階段不被擋（沿用「到得了冰霜山谷」的原有進度）
    ('gate',
     '&&!v.bossDefeated?.[v.zone]){J(',
     '&&!v.bossDefeated?.[v.zone]&&k.to!=="balloon"){J('),
    # 3) 點地圖上的氣球關卡 → 開啟第四階段
    ('spot',
     'j(k.label);return}if(k.kind==="chest"){',
     'j(k.label);return}if(k.kind==="findit"){at("tap"),window.BraveStage4&&window.BraveStage4.open(k.label);return}if(k.kind==="skyisle"){at("tap"),window.BraveSky&&window.BraveSky.open();return}if(k.kind==="chest"){'),
    # 4) 地圖圖示 / 名牌 / 按鈕文字
    ('icon',
     '(0,d.jsx)("i",{className:"signboard",children:k.kind==="sign"?"長老":',
     '(0,d.jsx)("i",{className:"signboard"+(k.kind==="findit"?" s4-sign":""),children:k.kind==="skyisle"?"☁️":k.kind==="findit"?(window.BraveStage4&&window.BraveStage4.isLocked(k.label)?"🔒":"🎈"):k.kind==="sign"?"長老":'),
    ('nametag',
     'a.kind==="sign"?"長老":a.kind==="boss"?"魔法龍王":Aa(a.to??"dawn").name}',
     'a.kind==="skyisle"?"天空之島":a.kind==="findit"?(window.BraveStage4?window.BraveStage4.tag(a.label):"氣球・"+a.label):a.kind==="sign"?"長老":a.kind==="boss"?"魔法龍王":Aa(a.to??"dawn").name}'),
    ('action',
     'a.kind==="sign"?"聽故事":"前往":"往前走"}',
     'a.kind==="skyisle"?"前往":a.kind==="findit"?"挑戰":a.kind==="sign"?"聽故事":"前往":"往前走"}'),
    # 5) 第四區地圖背景加上氣球裝飾層
    ('sky',
     '(0,d.jsx)("img",{className:"world-bg",src:pi.bg,alt:"",style:{objectPosition:`${28+r.x*44}% 62%`}}),',
     '(0,d.jsx)("img",{className:"world-bg",src:pi.bg,alt:"",style:{objectPosition:`${28+r.x*44}% 62%`}}),(pi.id==="frost"||pi.id==="balloon")&&(0,d.jsx)("div",{className:"s4-sky","aria-hidden":!0}),'),
    # 6) 對外介面：第四階段模組沿用正式存檔、怪獸資料、公式、獎勵彈窗、音效
    ('api',
     'function Rg(k){let v=ht.current;',
     'window.__braveApi={get:()=>ht.current,set:k=>Bt(k),toast:k=>J(k),reward:(k,v)=>ui(k,v),sfx:k=>at(k),attack:()=>Ag(),unlock:()=>di(),muted:()=>!!wn,toMap:()=>gt("map"),screen:()=>Nr.current,'
     'kt,Kt,k2,gg,Vc,pg,Pa,hg,img:wt,banks:{stage1:rg.map(t=>({id:t.id,en:t.en,zh:t.zh,img:eg(t.img)})),stage2:vn,stage3:c2}};'
     'function Rg(k){let v=ht.current;'),
    # 7) 英文第 1–3 階段每次作答 → 同步寫入個人化錯題紀錄（不改變原本流程）
    ('wordlog',
     'if(lg(v.q,k),k!==v.q.answer){',
     'if(lg(v.q,k),window.__braveWordLog&&window.__braveWordLog(v.q,k,f2),k!==v.q.answer){'),
    # 10) 怪獸可以重複捕捉（魔法龍王仍不可捕捉）：捕捉按鈕條件與 rd() 不再排除「已擁有」
    ('catchbtn',
     'C=r.balls>0&&r.mons[w.foe]==null&&',
     'C=r.balls>0&&w.foe!=="magicdragon"&&'),
    ('catchrule',
     'v.balls<=0||v.mons[k.foe]!=null||k.foe==="magicdragon"',
     'v.balls<=0||k.foe==="magicdragon"'),
    # 11) 每次捕捉成功 → 累積同種怪獸數量（滿 5 隻取得進化資格）
    ('catchcount',
     'at("catch"),na({...S,phase:"caught"',
     'window.__braveCatch&&window.__braveCatch(S.foe),at("catch"),na({...S,phase:"caught"'),
]

INJECT_HEAD = '<link rel="stylesheet" href="stage4/stage4.css">'
INJECT_HEAD5 = '<link rel="stylesheet" href="stage5/stage5.css">'
INJECT_BODY = '<script src="stage4/stage4.js"></script>'
INJECT_BODY5 = '<script src="stage5/stage5.js"></script>'
PREVIEW_HEAD = '<script src="stage4/preview.js"></script>'


def main():
    src, dst = sys.argv[1], sys.argv[2]
    preview = '--preview' in sys.argv
    s = open(src, encoding='utf-8').read()
    for name, old, new in PATCHES:
        o, n = esc(old), esc(new)
        c = s.count(o)
        if c != 1:
            sys.exit('patch %s: expected 1 match, found %d' % (name, c))
        s = s.replace(o, n)
        print('ok', name)
    sky = '--sky' in sys.argv  # 第五階段天空之島（測試版才加入）
    head = INJECT_HEAD + (INJECT_HEAD5 if sky else '') + (PREVIEW_HEAD if preview else '')
    assert s.count('</head>') == 1 and s.count('</body>') == 1
    s = s.replace('</head>', head + '</head>').replace('</body>', INJECT_BODY + (INJECT_BODY5 if sky else '') + '</body>')
    open(dst, 'w', encoding='utf-8').write(s)
    print('written', dst, 'preview' if preview else 'release')


if __name__ == '__main__':
    main()
