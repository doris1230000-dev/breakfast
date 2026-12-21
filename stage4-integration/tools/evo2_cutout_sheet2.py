import numpy as np
from PIL import Image
from scipy import ndimage as nd
from rembg import remove, new_session
SRC='/root/.claude/uploads/e71593f1-d165-515b-b5d0-57e125bf03e7/8da17f70-image.png'
B=['amber_beetle','crescent_otter','windbell_lizard','lava_pangolin','stardust_crab','moss_sloth','thunder_drum','crystal_snail','dune_fennec','coral_deer','magnetic_mole','frost_ram','mist_bat','molten_salamander','vine_spider']
pil=Image.open(SRC).convert('RGB'); im=np.asarray(pil).astype(np.int16); H,W=im.shape[:2]; M=60
sess=new_session('isnet-general-use')
def clean(rgb,a):
    mx=rgb.max(2); mn=rgb.min(2); sat=mx-mn
    bglike=(sat<=10)&(mn>=200); bright=bglike&(mn>=240); gray=bglike&(mn<235)
    k=np.ones((9,9))
    fb=nd.convolve(bglike.astype(float),k,mode='nearest')/81
    fbr=nd.convolve(bright.astype(float),k,mode='nearest')/81
    fgr=nd.convolve(gray.astype(float),k,mode='nearest')/81
    checker=bglike&(fb>0.8)&(fbr>0.2)&(fgr>0.2)
    lab,n=nd.label(bglike,structure=np.ones((3,3)))
    edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    border=np.isin(lab,list(edge))
    kill=border|checker|(bglike&(a<230))
    kill=nd.binary_dilation(kill,iterations=1)&(bglike|(a<128))
    a=a.copy(); a[kill]=0
    return a
full=np.zeros((H,W),np.float32)
for k in range(15):
    r,c=divmod(k,4); x0,y0=c*384,r*256
    X0,Y0,X1,Y1=max(0,x0-M),max(0,y0-M),min(W,x0+384+M),min(H,y0+256+M)
    cut=remove(pil.crop((X0,Y0,X1,Y1)),session=sess)
    a=clean(im[Y0:Y1,X0:X1],np.asarray(cut.getchannel('A')).astype(np.float32))
    # 只信任這格中心附近的結果（每格自己的去背最準）
    full[Y0:Y1,X0:X1]=np.maximum(full[Y0:Y1,X0:X1],a)
# 去掉碎屑
lab2,n2=nd.label(full>40)
sizes=nd.sum(np.ones_like(full),lab2,range(1,n2+1))
full[np.isin(lab2,[j+1 for j,s in enumerate(sizes) if s<60])]=0
full=nd.gaussian_filter(full,0.5)
np.save('sheet2_alpha.npy',full)
core=nd.binary_erosion(full>200,iterations=3)
lab,n=nd.label(core,structure=np.ones((3,3)))
markers=np.zeros(full.shape,np.int32)
coms=nd.center_of_mass(core,lab,range(1,n+1)); sz=nd.sum(core,lab,range(1,n+1))
for j,((cy,cx),s) in enumerate(zip(coms,sz)):
    if s<30: continue
    k=int(cy//256)*4+int(cx//384)
    if k<15: markers[lab==j+1]=k+1
dist,(iy,ix)=nd.distance_transform_edt(markers==0,return_indices=True); owner=markers[iy,ix]
sheet=Image.new('RGB',(4*200,4*200),(40,60,90))
rgb8=np.asarray(pil)
for k,name in enumerate(B):
    m=(owner==k+1)&(dist<=45)
    out=np.dstack([rgb8,np.where(m,np.clip(full,0,255),0).astype(np.uint8)])
    t=Image.fromarray(out,'RGBA'); bb=t.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox(); t=t.crop(bb)
    t.thumbnail((392,392),Image.LANCZOS); cv=Image.new('RGBA',(400,400),(0,0,0,0)); cv.alpha_composite(t,((400-t.width)//2,(400-t.height)//2))
    cv.save('/home/user/brave/integrated/stage5/mon/%s_evo2.webp'%name,'WEBP',quality=85,alpha_quality=90,method=6)
    r,c=divmod(k,4); th=cv.copy(); th.thumbnail((200,200)); sheet.paste(th,(c*200,r*200),th)
sheet.save('shots/evo2_sheet2.png')
