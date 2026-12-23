import numpy as np,wave
w=wave.open('hp.wav');x=np.frombuffer(w.readframes(-1),np.int16)/32768;h=441
e=np.array([np.sqrt((x[i:i+882]**2).mean()) for i in range(0,len(x)-882,h)]);db=20*np.log10(e+1e-6)
print('noise',np.percentile(db,10),'p50',np.percentile(db,50),'peak',db.max())
th=np.percentile(db,10)+12;on=db>th;s=[];i=0
while i<len(on):
    if on[i]:
        j=i;last=i
        while j<len(on) and j-last<25:
            if on[j]: last=j
            j+=1
        if last-i>=6: s.append((i/100,(last+2)/100,db[i:last+1].max()))
        i=j
    else:i+=1
print(len(s))
for n,(a,b,p) in enumerate(s,1): print(n,a,b,round(b-a,2),round(p,1))
