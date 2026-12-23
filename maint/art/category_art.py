from PIL import Image,ImageDraw,ImageFilter
import os
R='/home/claude/zad-store/images/zad/';H=R+'h/';O=R+'c/';os.makedirs(O,exist_ok=True)
W,Hh=750,300
def src(k):
    im=Image.open(H+k+'.webp').convert('RGB');w,h=im.size;r=int(h*.14);p=im.load()
    for y in range(r):
        for x in range(r):
            for xx,ix in ((x,r),(w-1-x,w-1-r)):
                if (r-x)**2+(r-y)**2>(r*.85)**2 and sum(p[xx,y])>690: p[xx,y]=p[ix,y]
    return im
def extend(k):
    im=src(k);w,h=im.size;wide=abs(w/h-2)<.02 and w>=640
    nh=300 if wide else 280;nw=round(w*nh/h);im=im.resize((nw,nh),Image.LANCZOS)
    if not wide: im=im.filter(ImageFilter.UnsharpMask(1.2,50,2))
    x0=(W-nw)//2;c=Image.new('RGB',(W,Hh))
    def col(x): return im.crop((x,0,x+6,nh//3 if k=='g1_arabic' else nh)).resize((1,8),Image.BOX).resize((1,nh),Image.BICUBIC)
    c.paste(col(2).resize((W//2,nh)),(0,0));c.paste(col(nw-8).resize((W-W//2,nh)),(W//2,0))
    if k=='a4_nature':
        pad=x0+2
        c.paste(im.crop((0,0,pad,nh)).transpose(Image.FLIP_LEFT_RIGHT).filter(ImageFilter.GaussianBlur(2)),(x0-pad+1,0))
        c.paste(im.crop((nw-pad,0,nw,nh)).transpose(Image.FLIP_LEFT_RIGHT).filter(ImageFilter.GaussianBlur(2)),(x0+nw-1,0))
    m=Image.new('L',(nw,nh),255);d=ImageDraw.Draw(m);f=30
    for i in range(f):
        a=int(255*i/f);d.line([(i,0),(i,nh)],fill=a);d.line([(nw-1-i,0),(nw-1-i,nh)],fill=a)
    c.paste(im,(x0,0),m)
    if nh<Hh: c.paste(c.crop((0,nh-2,W,nh-1)).resize((W,Hh-nh),Image.BILINEAR),(0,nh))
    return c
def bg(top,bot,ground=None):
    g=Image.new('RGB',(1,Hh))
    for y in range(Hh):
        t=y/(Hh-1);g.putpixel((0,y),tuple(round(a+(b-a)*t) for a,b in zip(top,bot)))
    c=g.resize((W,Hh)).convert('RGBA')
    glow=Image.new('L',(W,Hh),0);ImageDraw.Draw(glow).ellipse([175,20,575,330],fill=150)
    c=Image.composite(Image.new('RGBA',(W,Hh),'white'),c,glow.filter(ImageFilter.GaussianBlur(70)))
    if ground:
        d=ImageDraw.Draw(c)
        d.ellipse([-120,225,420,420],fill=ground[0]);d.ellipse([300,215,880,430],fill=ground[1])
    return c
def cols(k):
    im=src(k);w,h=im.size;p=im.load()
    return p[int(w*.06),int(h*.3)],p[int(w*.06),int(h*.85)]
def shadow(c,x,y,w):
    s=Image.new('L',(W,Hh),0);ImageDraw.Draw(s).ellipse([x-w/2,y-9,x+w/2,y+7],fill=70)
    c.paste(Image.new('RGBA',(W,Hh),(80,50,120,255)),(0,0),s.filter(ImageFilter.GaussianBlur(6)))
def put(c,a,x,b,h,rot=0,sh=True,hue=None):
    im=Image.open(R+a+'.webp').convert('RGBA');im=im.crop(im.split()[3].point(lambda v:255 if v>40 else 0).getbbox())
    if hue is not None:
        al=im.split()[3];hsv=im.convert('RGB').convert('HSV');hh,s,v=hsv.split();hh=hh.point(lambda t:(t+hue)%256);im=Image.merge('HSV',(hh,s,v)).convert('RGB').convert('RGBA');im.putalpha(al)
    if rot: im=im.rotate(rot,Image.BICUBIC,expand=True)
    nw=round(im.width*h/im.height);im=im.resize((nw,h),Image.LANCZOS)
    if sh: shadow(c,x,b,nw*.8)
    c.alpha_composite(im,(round(x-nw/2),b-h))
def shape(c,kind,x,y,r,col):
    S=4;m=Image.new('L',(W*S,Hh*S),0);d=ImageDraw.Draw(m);X,Y,Rr=x*S,y*S,r*S
    if kind=='circle': d.ellipse([X-Rr,Y-Rr,X+Rr,Y+Rr],fill=255)
    elif kind=='square': d.rounded_rectangle([X-Rr,Y-Rr,X+Rr,Y+Rr],radius=Rr*.22,fill=255)
    else:
        pts=[(X,Y-Rr),(X+Rr*1.08,Y+Rr*.85),(X-Rr*1.08,Y+Rr*.85)]
        d.polygon(pts,fill=255);k=int(Rr*.24);d.line(pts+[pts[0],pts[1]],fill=255,width=k,joint='curve')
    m=m.resize((W,Hh),Image.LANCZOS)
    shadow(c,x,y+r,r*1.8)
    dark=tuple(int(v*.72) for v in col);g=Image.new('RGB',(1,2*r+20))
    for i in range(g.height):
        t=i/(g.height-1);g.putpixel((0,i),tuple(round(a+(b-a)*t) for a,b in zip(col,dark)))
    f=Image.new('RGBA',(W,Hh),col+(255,));f.paste(g.resize((3*r,g.height)),(int(x-1.5*r),int(y-r-10)))
    hl=Image.new('L',(W,Hh),0);ImageDraw.Draw(hl).ellipse([x-r*.6,y-r*.62,x-r*.05,y-r*.25],fill=170)
    f=Image.composite(Image.new('RGBA',(W,Hh),'white'),f,hl.filter(ImageFilter.GaussianBlur(7)))
    c.paste(f,(0,0),m)
def maze(c,x6=True):
    S=3;l=Image.new('RGBA',(W*S,Hh*S),(0,0,0,0));d=ImageDraw.Draw(l)
    d.rounded_rectangle([170*S,75*S,590*S,272*S],radius=60*S,fill=(78,160,55,255))
    d.rounded_rectangle([170*S,62*S,590*S,258*S],radius=60*S,fill=(132,204,72,255))
    path=[(220,225),(220,110),(300,110),(300,200),(385,200),(385,110),(465,110),(465,200),(535,200),(535,120)]
    pts=[(a*S,b*S) for a,b in path];d.line(pts,fill=(255,240,180,255),width=44*S,joint='curve')
    for p in (pts[0],pts[-1]): d.ellipse([p[0]-22*S,p[1]-22*S,p[0]+22*S,p[1]+22*S],fill=(255,240,180,255))
    for (a,b),(e,f) in zip(path,path[1:]):
        n=int(max(abs(e-a),abs(f-b))//28)+1
        for i in range(n):
            t0,t1=i/n,(i+.5)/n
            d.line([((a+(e-a)*t0)*S,(b+(f-b)*t0)*S),((a+(e-a)*t1)*S,(b+(f-b)*t1)*S)],fill=(47,120,220,255),width=8*S)
    c.alpha_composite(l.resize((W,Hh),Image.LANCZOS))
    put(c,'x_flag',552,132,120,sh=False);put(c,'1f430',220,252,80)
def three(c,a,b,d,hs=(175,240,185)):
    put(c,a,235,266,hs[0]);put(c,d,540,266,hs[2]);put(c,b,385,272,hs[1])
pink=((255,214,232),(255,238,245));lil=((226,212,255),(244,238,255));sky=((186,225,255),(232,246,255));cream=((255,226,178),(255,246,230));mint=((204,238,205),(238,250,235))
green=((165,218,90,255),(135,200,70,255))
def make(key):
    def B(k,g=None,pal=None): return bg(*(pal or cols(k)),g)
    k=key
    if k=='a2_balloons': c=B(k);put(c,'1f388',270,262,215,8,False,150);put(c,'1f388',500,258,205,-8,False,35);put(c,'1f388',385,276,268,0,False)
    elif k=='a2_farm': c=B(k,green,sky);put(c,'1f414',300,270,240);put(c,'1f425',485,268,170)
    elif k=='a2_sounds': c=B(k,green,sky);put(c,'1f404',320,272,250);put(c,'1f3b5',520,190,130,-8,False)
    elif k in('a3_animals','a4_animals'): c=B(k,green,sky);three(c,'1f411','1f404','1f413',(170,250,180))
    elif k in('a5_animals','a6_animals'): c=B(k,green,pal=((214,240,190),(240,250,225)) if k[1]=='5' else cream);three(c,'1f981','1f418','1f992',(190,215,260))
    elif k=='g1_animals': c=B(k,green,mint);three(c,'1f981','1f418','1f993',(190,215,250))
    elif k in('a2_fruits','a3_fruits','a4_fruits'):
        c=B(k);put(c,'1f34c',520,262,175,-12);put(c,'1f34e',300,268,225);put(c,'1f347',435,274,190)
    elif k=='a2_hide': c=B(k);put(c,'1f430',385,190,175,sh=False);put(c,'x_box',385,272,165)
    elif k=='a2_light': c=B(k,pal=((92,78,200),(140,112,228)));three(c,'1f319','2b50','i_sparkle',(150,250,150))
    elif k in('a2_puzzle','a6_puzzles'): c=B(k,None,cream if k[1]=='2' else sky);put(c,'1f9e9',385,272,255)
    elif k=='a2_stack': c=B(k);put(c,'i_blocks',385,272,250)
    elif k=='a3_match': c=B(k);put(c,'1f9e9',290,268,210,8);put(c,'i_search',500,268,215)
    elif k in('a3_shapes','a4_shapes'):
        c=B(k);shape(c,'triangle',385,115,88,(30,170,215));shape(c,'circle',290,188,80,(240,66,82));shape(c,'square',485,190,76,(255,192,30))
    elif k=='a5_think': c=B(k);put(c,'1f9e9',310,268,215,6);put(c,'i_bulb',500,268,220)
    elif k=='g1_think': c=B(k);three(c,'1f9e9','1f9e0','i_bulb',(160,235,185))
    elif k=='a6_memory': c=B(k,green,cream);put(c,'1f9e0',335,262,215);put(c,'i_bulb',505,262,215)
    elif k=='a6_life': c=B(k);three(c,'1f34e','i_bag','1faa5',(160,250,190))
    elif k=='a6_science': c=B(k);put(c,'i_sprout',320,272,245);put(c,'i_search',505,268,205)
    elif k=='a6_maze': c=extend('g1_maze')
    elif k=='n_a2': c=B('a2_colors',None,cream);three(c,'1f9f8','1f388','2b50',(175,240,160))
    elif k=='n_a3': c=B('a2_colors',None,sky);three(c,'1f989','1f682','2b50',(185,215,150))
    elif k=='n_a4': c=B('a2_colors',None,lil);three(c,'i_star','1f989','1f680',(140,250,210))
    elif k=='n_a5': c=B('a2_colors',None,mint);three(c,'1f680','i_map','i_trophy',(190,215,185))
    elif k=='n_a6': c=B('a2_colors',None,cream);three(c,'i_bag','1f68c','i_bell',(180,215,160))
    elif k=='n_g1': c=B('a2_colors',None,sky);three(c,'i_trophy','i_castle','1f5dd',(175,245,160))
    elif k=='n_g3': c=B('a2_colors',None,lil);three(c,'i_books','1f989','i_map',(160,250,175))
    elif k=='n_g4': c=B('a2_colors',None,pink);three(c,'i_microscope','1f9e0','i_chart',(210,215,180))
    else: c=extend(k)
    c.convert('RGB').save(O+k+'.webp',quality=90,method=6)
keys=sorted(f[:-5] for f in os.listdir(H) if f[0] in 'ag' and f.endswith('.webp'))+['n_a2','n_a3','n_a4','n_a5','n_a6','n_g1','n_g3','n_g4']
for k in keys: make(k)
print(len(keys))
s=Image.new('RGB',(4*380,23*168),'#222');d=ImageDraw.Draw(s)
for i,k in enumerate(keys):
    s.paste(Image.open(O+k+'.webp').resize((375,150)),((i%4)*380,(i//4)*168));d.text(((i%4)*380+4,(i//4)*168+153),k,fill='white')
s.crop((0,0,1520,11*168)).save('/tmp/w/c0.png');s.crop((0,11*168,1520,23*168)).save('/tmp/w/c1.png')
