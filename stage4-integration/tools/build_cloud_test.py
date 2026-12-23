# 由正式版 index.html 產生 cloud-test.html（不改 index.html）
D='/home/user/brave/integrated/';s=open(D+'index.html',encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b)
r('<script src="savekeep/savekeep.js"></script>','<meta name="robots" content="noindex"><link rel="stylesheet" href="cloud/cloud.css"><script src="cloud/testbox.js"></script><script src="cloud/savekeep.js"></script><script src="cloud/qrcode.js"></script><script src="cloud/db.js"></script><script src="cloud/cloud.js"></script>')
e=lambda t:''.join(c if ord(c)<128 else '\\u%04X'%ord(c) for c in t)
a='children:"%s"}),window.BraveKeep&&'%e('重新開始')
r(a,'children:"%s"}),window.BraveCloud&&(0,d.jsx)("button",{className:"btn btn-cream",type:"button",onClick:()=>window.BraveCloud.open(),children:"%s"}),window.BraveKeep&&'%(e('重新開始'),e('雲端備份')))
open(D+'cloud-test.html','w',encoding='utf-8').write(s);print('ok')
