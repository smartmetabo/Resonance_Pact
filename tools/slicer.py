import os
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage as ndi
R='/home/claude/resonance_pact/'
FA=[('idle_se',2),('idle_ne',2),('walk_se',6),('walk_ne',6),('run_se',6),('run_ne',6)]
# rows: list of (rowname, [(anim,count),...])
SPEC={
 'jimini_A':(R+'assets/characters/jimini/sprites/jimini_field_sheetA.png',[[('idle_se',2),('idle_ne',2)],[('walk_se',6),('walk_ne',6)],[('run_se',6),('run_ne',6)]]),
 'jimini_B':(R+'assets/characters/jimini/sprites/jimini_battle_sheetB.png',[[('idle',4)],[('ready',2)],[('advance',4),('return',4)],[('attack',5)],[('bow',5)],[('special',6)]]),
 'jimini_C':(R+'assets/characters/jimini/sprites/jimini_battle_sheetC.png',[[('guard',3)],[('hit',2)],[('down',3)],[('lowhp',2)],[('victory',3)],[('item',3)],[('flee',4)]]),
 'kurodo_A':(R+'assets/characters/kurodo/sprites/kurodo_field_sheetA.png',[[('idle_se',2),('idle_ne',2)],[('walk_se',6),('walk_ne',6)],[('run_se',6),('run_ne',6)]]),
 'knb_A':(R+'assets/characters/kurodo/sprites/kurodo_nb_field_sheetA.webp',[[('idle_se',2),('idle_ne',2)],[('walk_se',6),('walk_ne',6)],[('run_se',6),('run_ne',6)]]),
'knb_B':(R+'assets/characters/kurodo/sprites/kurodo_nb_battle_sheetB.webp',[[('idle',4)],[('ready',2)],[('advance',4),('return',4)],[('attack',5)],[('special',6)]]),
'knb_C':(R+'assets/characters/kurodo/sprites/kurodo_nb_battle_sheetC.webp',[[('guard',3)],[('hit',2)],[('down',3)],[('lowhp',2)],[('victory',3)],[('item',3)],[('flee',4)]]),
'kurodo_B':(R+'assets/characters/kurodo/sprites/kurodo_battle_sheetB.png',[[('idle',4)],[('ready',2)],[('advance',4),('return',4)],[('attack',5)],[('special',6)]]),
 'kurodo_C':(R+'assets/characters/kurodo/sprites/kurodo_battle_sheetC.png',[[('guard',3)],[('hit',2)],[('down',3)],[('lowhp',2)],[('victory',3)],[('item',3)],[('flee',4)]]),
 'soldier':(R+'assets/enemies/imperial_soldier_sheet.png',[[('idle',4)],[('attack',5)],[('hit',2)],[('defeat',4)]]),
 'captain':(R+'assets/enemies/imperial_captain_sheet.png',[[('idle',4)],[('attack',6)],[('hit',2)],[('defeat',4)]]),
 'knight':(R+'assets/enemies/black_moon_knight_sheet.png',[[('idle',4)],[('attack',5)],[('hit',2)],[('defeat',4)]]),
 'kuon':(R+'assets/characters/kuon/sprites/kuon_field_idle_sheet.png',[[('idle_se',2),('idle_ne',2)]]),
 'ropikku':(R+'assets/characters/ropikku/sprites/ropikku_field_idle_sheet.png',[[('idle_se',6),('idle_ne',6)]]),
}
def bgmask(a):
    r,g,b=a[...,0].astype(int),a[...,1].astype(int),a[...,2].astype(int)
    return ((r-g)>40)&((b-g)>30)&(r>35)&(b>30)
def slice_sheet(name):
    path,rows=SPEC[name]
    im=Image.open(path).convert('RGB'); a=np.array(im); H,W=a.shape[:2]
    bg=bgmask(a)
    dark=(a.max(2)<100); pale=(a.min(2)>205)
    line=np.zeros((H,W),bool)
    # horizontal lines: rows where mostly dark/pale
    for m,th in ((dark,0.7),(pale,0.3)):
        rr=np.where(m.mean(1)>th)[0]
        for y in rr: line[max(0,y-3):y+4,:]=True
        cc=np.where(m.mean(0)>th)[0]
        for x in cc: line[:,max(0,x-3):x+4]=True
    line[:3,:]=True; line[-3:,:]=True; line[:,:3]=True; line[:,-3:]=True
    fg=~bg&~line
    a=a.copy()
    # inpaint grid lines that cross sprites (fill from the neighbor when both sides are sprite pixels)
    def groups_of(idx):
        idx=sorted(set(idx)); g=[]; 
        for v in idx:
            if g and v==g[-1][-1]+1: g[-1].append(v)
            else: g.append([v])
        return g
    colline=np.where(line[H//2:H//2+1,:].any(0) & (line.sum(0)>0.7*H))[0]
    for g in groups_of(colline):
        x0,x1=g[0],g[-1]
        if x0<4 or x1>W-5: continue
        L=fg[:,x0-1]; Rr=fg[:,x1+1]
        both=L&Rr
        for x in g:
            a[both,x]=a[both,x0-1]; fg[both,x]=True
    rowline=np.where(line.sum(1)>0.7*W)[0]
    for g in groups_of(rowline):
        y0_,y1_=g[0],g[-1]
        if y0_<4 or y1_>H-5: continue
        U=fg[y0_-1,:]; D=fg[y1_+1,:]
        both=U&D
        for y in g:
            a[y,both]=a[y0_-1,both]; fg[y,both]=True
    fg=ndi.binary_opening(fg,structure=np.ones((2,2)))|(fg&ndi.binary_dilation(ndi.binary_opening(fg,structure=np.ones((2,2))),iterations=1))
    out={}; nrows=len(rows); bh=H/nrows
    cand=sorted(set(np.where(dark.mean(1)>0.5)[0])|set(np.where(pale.mean(1)>0.3)[0]))
    centers=[]
    for y in cand:
        if centers and y-centers[-1][-1]<=4: centers[-1].append(y)
        else: centers.append([y])
    edges=[0]+[int(np.mean(g)) for g in centers if 10<np.mean(g)<H-10]+[H]
    edges=[e for i,e in enumerate(edges) if i==0 or e-edges[i-1]>30]
    if edges[-1]!=H: edges[-1]=H
    bands=list(zip(edges[:-1],edges[1:])) if len(edges)-1==nrows else [(int(i*bh),int((i+1)*bh)) for i in range(nrows)]
    info=[]
    for ri,anims in enumerate(rows):
        y0,y1=bands[ri]
        band=fg[y0:y1]
        N=sum(c for _,c in anims)
        lab,n=ndi.label(ndi.binary_dilation(band,iterations=4))
        lab2=lab*band
        objs=ndi.find_objects(lab)
        areas=[(lab2==i+1).sum() for i in range(n)]
        cx=[ndi.center_of_mass(lab2==i+1)[1] if areas[i]>0 else 0 for i in range(n)]
        aband=a[y0:y1]
        eff=[False]*n
        for i in range(n):
            if areas[i]==0: continue
            px=aband[lab2==i+1].astype(int)
            whit=((px.max(1)-px.min(1))<70)&(px.min(1)>140)
            lav=(px[:,0]>150)&(px[:,2]>170)&(px[:,1]>110)&(px[:,0]-px[:,1]<90)
            eff[i]=bool((whit|lav).mean()>0.5 and (px.max(1)<80).mean()<0.04)
        order=sorted([i for i in range(n) if not eff[i]],key=lambda i:-areas[i])
        keep=[i for i in order if areas[i]>=20 and (objs[i][1].stop-objs[i][1].start)<0.5*W][:N]
        if len(keep)<N:
            info.append(f'{name} row{ri}: only {len(keep)} blobs for {N}')
        keep=sorted(keep,key=lambda i:cx[i])
        groups={k:[k] for k in keep}
        def bx(i): return objs[i][1].start, objs[i][1].stop
        for i in range(n):
            if i in keep or areas[i]==0: continue
            if not keep: continue
            bw=bx(i)[1]-bx(i)[0]; bh=objs[i][0].stop-objs[i][0].start
            if (bw<=6 and bh>=18) or (bh<=6 and bw>=18): continue
            if (bx(i)[1]-bx(i)[0])>0.3*W or (objs[i][0].stop-objs[i][0].start)>0.9*(y1-y0): continue
            def gap(k):
                a0,a1=bx(k); b0,b1=bx(i); return max(0,max(a0,b0)-min(a1,b1))
            j=min(keep,key=lambda k:(gap(k),abs(cx[k]-cx[i])))
            if eff[i] and os.environ.get('DROP_FX'): continue   # 絵に焼き込まれた斬撃エフェクトは捨て、ゲーム側のエフェクトを使う
            if gap(j)<=(60 if eff[i] else 14): groups[j].append(i)
        frames=[]
        for k in keep:
            m=np.isin(lab2,[g+1 for g in groups[k]])
            ys,xs=np.where(m)
            frames.append((m,ys.min(),ys.max(),xs.min(),xs.max()))
        while len(frames)<N and frames:
            wi=max(range(len(frames)),key=lambda i:frames[i][4]-frames[i][3])
            m,ya,yb,xa,xb=frames[wi]
            dens=m[:,xa:xb+1].sum(0); lo=int(len(dens)*0.3); hi=int(len(dens)*0.7)
            cut=xa+lo+int(np.argmin(dens[lo:hi]))
            m1=m.copy(); m1[:,cut:]=False; m2=m.copy(); m2[:,:cut]=False
            parts=[]
            for mm in (m1,m2):
                ys,xs=np.where(mm)
                if len(ys)==0: continue
                parts.append((mm,ys.min(),ys.max(),xs.min(),xs.max()))
            frames[wi:wi+1]=parts
        # ground line for row
        bottoms=[f[2] for f in frames]
        ground=int(np.median(bottoms)) if bottoms else 0
        idx=0
        for an,c in anims:
            lst=[]
            for _ in range(c):
                if idx>=len(frames): break
                m,ya,yb,xa,xb=frames[idx]; idx+=1
                crop=a[y0+ya:y0+yb+1,xa:xb+1]
                al=(m[ya:yb+1,xa:xb+1]*255).astype(np.uint8)
                rgba=np.dstack([crop,al])
                h=yb-ya+1
                # feet x
                ys,xs=np.where(m[ya:yb+1,xa:xb+1])
                lowmask=ys>=h*0.85
                fx=float(np.median(xs[lowmask])) if lowmask.sum()>0 else (xb-xa)/2
                lying=h<0.55*np.median([f[2]-f[1]+1 for f in frames])
                if lying: fx=float(xs.mean())
                gy=ground-ya   # ground line relative to crop top
                lst.append(dict(img=Image.fromarray(rgba,'RGBA'),ax=fx,ay=float(min(gy,h)),h=h,w=xb-xa+1))
            out[an]=lst
    return out,info
if __name__=='__main__':
    import pickle
    res={}
    for n in SPEC:
        o,info=slice_sheet(n); res[n]=o
        print(n,{k:len(v) for k,v in o.items()}, info)
    pickle.dump({n:{k:[(f['img'],f['ax'],f['ay'],f['h'],f['w']) for f in v] for k,v in o.items()} for n,o in res.items()},open('sliced.pkl','wb'))
