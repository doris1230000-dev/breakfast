# 由正式版 index.html 產生 cloud-test.html：只多一個存檔隔離
D='/home/user/brave/integrated/';s=open(D+'index.html',encoding='utf-8').read()
m='<script src="savekeep/savekeep.js"></script>';assert s.count(m)==1
T=__import__('os').path.isdir(D+'cloud-trial')
open(D+'cloud-test.html','w',encoding='utf-8').write(s.replace(m,'<meta name="robots" content="noindex"><script src="cloud/testbox.js"></script>'+m).replace('"cloud/','"cloud-trial/' if T else '"cloud/'))
