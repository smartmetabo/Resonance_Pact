import pickle, json, numpy as np, os
from PIL import Image
d=pickle.load(open('sliced.pkl','rb'))
def med(lst): return float(np.median(lst))
def hts(n,an): return med([f[3] for f in d[n][an]])
SC={}
SC['knb_A']=120/hts('knb_A','idle_se'); SC['knb_B']=120/hts('knb_B','idle'); SC['knb_C']=126/hts('knb_C','item')
SC['jimini_A']=120/hts('jimini_A','idle_se'); SC['kurodo_A']=120/hts('kurodo_A','idle_se')
SC['jimini_B']=120/hts('jimini_B','idle');     SC['kurodo_B']=120/hts('kurodo_B','idle')
SC['jimini_C']=126/hts('jimini_C','item');     SC['kurodo_C']=126/hts('kurodo_C','item')
SC['ropikku']=122/hts('ropikku','idle_se');    SC['kuon']=118/hts('kuon','idle_se')
SC['soldier']=0.85; SC['captain']=0.88; SC['knight']=0.82
print({k:round(v,3) for k,v in SC.items()})
def to_hair(img):
    a=np.array(img).astype(int); r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    blue=(al>0)&(b>r+18)&(b>g+4)&(b<200)
    lum=(r+g+b)/3
    hair=np.array([110,70,40])
    for ch in range(3): a[...,ch]=np.where(blue,np.clip(hair[ch]*(0.6+lum/110*0.5),0,255),a[...,ch])
    return Image.fromarray(a.astype(np.uint8),'RGBA')
def scaled(img,s):
    w,h=max(1,round(img.width*s)),max(1,round(img.height*s))
    out=img.convert('RGBa').resize((w,h),Image.LANCZOS).convert('RGBA')
    a=np.array(out); a[...,3]=np.where(a[...,3]<60,0,255).astype(np.uint8)
    return Image.fromarray(a,'RGBA')
def pack(groups,name,recolor=False):
    items=[]  # (anim,idx,img,ax,ay)
    meta={}
    for sheet,mult in groups:
        s=SC[sheet]
        for an,frs in d[sheet].items():
            meta.setdefault(an,[])
            for i,(img,ax,ay,h,w) in enumerate(frs):
                im=to_hair(img) if recolor else img
                im=scaled(im,s*mult)
                items.append((an,i,im,ax*s*mult,ay*s*mult))
    # shelf pack
    items.sort(key=lambda t:-t[2].height)
    W=1024; x=y=sh=0; pos={}
    for an,i,im,ax,ay in items:
        if x+im.width+2>W: x=0; y+=sh+2; sh=0
        pos[(an,i)]=(x,y); x+=im.width+2; sh=max(sh,im.height)
    H=y+sh+2
    at=Image.new('RGBA',(W,H),(0,0,0,0))
    for an,i,im,ax,ay in items:
        px,py=pos[(an,i)]; at.paste(im,(px,py))
        lst=meta[an]
        while len(lst)<=i: lst.append(None)
        lst[i]=dict(x=px,y=py,w=im.width,h=im.height,ax=round(ax,1),ay=round(ay,1))
    os.makedirs('out',exist_ok=True)
    at.save(f'out/spr_{name}.webp',lossless=True,quality=100,method=6)
    json.dump(meta,open(f'out/spr_{name}.json','w'))
    print(name,at.size,os.path.getsize(f'out/spr_{name}.webp')//1024,'KB')
pack([('jimini_A',1),('jimini_B',1),('jimini_C',1)],'jimini')
pack([('kurodo_A',1),('kurodo_B',1),('kurodo_C',1)],'kurodo')
pack([('knb_A',1),('knb_B',1),('knb_C',1)],'kurodo_nb')
pack([('ropikku',1)],'ropikku'); pack([('kuon',1)],'kuon')
for e in ('soldier','captain','knight'): pack([(e,1)],e)
# lineup preview
import glob
def lineup():
    names=[('kurodo','idle_se'),('jimini','idle_se'),('ropikku','idle_se'),('kuon','idle_se'),('kurodo','idle'),('jimini','idle'),('soldier','idle'),('captain','idle'),('knight','idle'),('kurodo','item'),('jimini','item')]
    c=Image.new('RGBA',(1500,200),(70,95,70,255)); x=10
    for nm,an in names:
        at=Image.open(f'out/spr_{nm}.webp'); m=json.load(open(f'out/spr_{nm}.json'))[an][0]
        fr=at.crop((m['x'],m['y'],m['x']+m['w'],m['y']+m['h']))
        c.alpha_composite(fr,(x,190-fr.height)); x+=fr.width+14
    c.save('lineup.png')
lineup()
