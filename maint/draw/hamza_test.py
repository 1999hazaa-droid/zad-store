import sys, os
sys.path.insert(0, os.path.dirname(__file__)); sys.argv = [sys.argv[0], ".", "out/hamza"]
exec(open(os.path.join(os.path.dirname(__file__), "draw_test.py")).read().replace("\nmain()\n", "\n"))
base = serve()
with sync_playwright() as p:
    br = p.chromium.launch()
    for w, h in ((390, 844), (844, 390), (820, 1180)):
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True, service_workers="block")
        ctx.route("**/*", route); ctx.add_init_script(kid(5)); pg = ctx.new_page()
        pg.goto(base + "games/#g=k5_trace"); pg.wait_for_timeout(1800)
        lv = pg.locator(".lvpick button:visible")
        if lv.count(): lv.first.click(force=True)
        pg.wait_for_timeout(2000)
        print(w, h, pg.evaluate("""async()=>{await document.fonts.load('800 200px Cairo','أ');const c0=document.querySelector('.tr-cv'),W=parseInt(c0.style.width),H=parseInt(c0.style.height),o={};
          for(const [n,k,y] of [['before',.78,.55],['after',.72,.59]]){const c=document.createElement('canvas');c.width=W;c.height=H+200;const g=c.getContext('2d');g.font=`800 ${Math.round(H*k)}px Cairo,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('أ',W/2,H*y+100);const d=g.getImageData(0,0,W,H+200).data;let a=1e9,b=-1;for(let j=0;j<H+200;j++)for(let i=0;i<W;i++)if(d[(j*W+i)*4+3]>100){a=Math.min(a,j);b=Math.max(b,j)}o[n]={W,H,topGap:a-100,bottomGap:H-(b-100)}}return o}"""))
        ctx.close()
    br.close()
