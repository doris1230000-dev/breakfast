import numpy as np,wave,subprocess
def rd(f):
    b=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','44100','-f','s16le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.int16)/32768
def loud(x):
    e=np.array([(x[i:i+882]**2).mean() for i in range(0,len(x)-882,441)]);e=e[e>e.max()*.05];return 10*np.log10(e.mean())
A='/home/user/brave/integrated/bpmf/audio/';ref=np.median([loud(rd(A+f+'_zh.mp3')) for f in('lion','apple','car','milk')]);print('ref',ref)
x=rd('rec.wav');S=[(2.16,2.9),(4.25,5.2),(6.71,7.73),(9.3,10.3),(11.98,12.68),(14.65,15.62)];al=[]
for z,n,(a,b) in zip('ㄅㄆㄇㄈㄉㄊ',['b','p','m','f','d','t'],S):
    y=x[int((a-.07)*44100):int((b+.08)*44100)].copy();y-=y.mean();y*=10**((ref-loud(y))/20);pk=abs(y).max()
    if pk>.89:y=np.tanh(y/.89)*.89
    f=int(.02*44100);y[:f]*=np.linspace(0,1,f);f=int(.07*44100);y[-f:]*=np.linspace(1,0,f)
    d=(y*32767).astype(np.int16)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar','44100','-ac','1','-i','-','-b:a','128k',f'cut/{n}.mp3'],input=d.tobytes());al+=[d,np.zeros(30000,np.int16)]
    print(z,n,round(len(d)/44100,2),'peak',round(pk,2),'loud',round(loud(y),1),'dc start',round(20*np.log10(abs(y[:400]).max()+1e-6)))
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar','44100','-ac','1','-i','-','-b:a','128k','cut/注音試聽_ㄅㄆㄇㄈㄉㄊ.mp3'],input=np.concatenate(al).tobytes())
