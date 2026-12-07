/* GFX: the WebGL (PixiJS) layer, for moving drawing onto the GPU step by step (docs/design.md section 7).

   How it fits in:
   - Pixi renders into its own off-screen WebGL canvas, the same pixel size as `cv`.
   - render() calls GFX.flush() right after the effects (ufx/fxs) are drawn. Whatever was queued this frame is
     drawn with the 2D context's current transform (RS, camera, shake) and copied onto the 2D canvas there,
     so GPU drawings sit in the right layer, show up in recorded clips and use the same W×H game units.
   - If WebGL is missing or fails, GFX.ok stays false: callers check it and keep their old 2D drawing.
   - Nothing here draws random numbers (the order of Math.random calls is the game's result).

   Drawing (immediate mode, like ctx: call it every frame from a draw() while the thing should show):
     const tex=GFX.bake(key,w,h,c=>{...})   // a picture drawn once with 2D commands, centred on (0,0), w×h game units
     GFX.spr(tex,x,y,rot,alpha,add,sx,sy)   // place it this frame; add=true blends like 'lighter'
   Borrowed (mirror) effects: bake a second picture with gray() colours. */
/* IMG: pictures drawn once with 2D commands (glows included) and stamped with ctx.drawImage afterwards. No WebGL pass,
   so it suits small things drawn every frame in their own layer (a blade's glow, an eye, a halo): a GPU 'now' pass per
   item costs more than the shadowBlur it replaces. Works everywhere ctx draws (portraits, monoLayer) and without WebGL.
     const im=IMG.get(key,w,h,fn,S?)   // w×h game units centred on (0,0); S = pixels per unit (default 2: glows are soft)
     IMG.put(im,x,y,rot,alpha,add,sx,sy) · IMG.putM(im,a,b,c,d,e,f,alpha,add)  // add=true: 'lighter'
   Kept under IMG.MAX bytes: the least recently used pictures are dropped and redrawn when needed again. */
let IMG_ON=true; // false = draw these glows the old way (shadowBlur), for comparing; tools/perf.js --nogpu turns it off
const IMG={m:new Map(),bytes:0,MAX:48e6,
  get(key,w,h,fn,S=2){let im=IMG.m.get(key);if(im){IMG.m.delete(key);IMG.m.set(key,im);return im}
    const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*S));c.height=Math.max(1,Math.ceil(h*S));
    const x=c.getContext('2d');x.setTransform(S,0,0,S,c.width/2,c.height/2);fn(x,S);
    im={c,w:c.width/S,h:c.height/S,b:c.width*c.height*4};IMG.m.set(key,im);IMG.bytes+=im.b;
    for(const [k,o] of IMG.m){if(IMG.bytes<=IMG.MAX||o===im)break;IMG.m.delete(k);IMG.bytes-=o.b}
    return im},
  put(im,x,y,rot,alpha,add,sx=1,sy=1){if(alpha<=0)return;ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);if(sx!==1||sy!==1)ctx.scale(sx,sy);
    ctx.globalAlpha*=alpha;if(add)ctx.globalCompositeOperation='lighter';ctx.drawImage(im.c,-im.w/2,-im.h/2,im.w,im.h);ctx.restore()},
  putM(im,a,b,c,d,e,f,alpha,add){if(alpha<=0)return;ctx.save();ctx.transform(a,b,c,d,e,f);
    ctx.globalAlpha*=alpha;if(add)ctx.globalCompositeOperation='lighter';ctx.drawImage(im.c,-im.w/2,-im.h/2,im.w,im.h);ctx.restore()},
};
/* lowGlow: the soft glow of a shape that changes every frame (rings, slash arcs, bolts), where no picture can be drawn once.
   A shadowBlur costs in proportion to the pixels it covers, and a blur is smooth, so the glow alone is drawn on a small
   scratch canvas (1/k of the size each way, k up to 4, keeping the blur at least 2 px there) and scaled back up onto ctx.
   Same width as the old glow on every screen (shadowBlur is in device pixels, so is this). No WebGL, works in monoLayer.
     if(lowGlow(x0,y0,x1,y1,blur,col,c=>{...})){ ...draw the sharp shape without shadow... } else { ...old way... }
   (x0,y0)-(x1,y1): the shape's box in the current ctx units · shape(c): its fill/stroke calls on c (only their shadow is kept,
   summed like 'lighter') · the glow lands with ctx's own globalAlpha and composite · false when IMG_ON is off */
let LOWG=null;
function lowGlow(x0,y0,x1,y1,blur,col,shape){
  if(!IMG_ON)return false;
  const m=ctx.getTransform(),cw=ctx.canvas.width,ch=ctx.canvas.height,e=blur*1.6; // the glow reaches about 1.5×blur device px past the shape
  let ax=1e9,ay=1e9,bx=-1e9,by=-1e9;
  for(const [x,y] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]]){const px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f;ax=Math.min(ax,px);ay=Math.min(ay,py);bx=Math.max(bx,px);by=Math.max(by,py)}
  ax=Math.max(0,Math.floor(ax-e));ay=Math.max(0,Math.floor(ay-e));bx=Math.min(cw,Math.ceil(bx+e));by=Math.min(ch,Math.ceil(by+e));if(bx<=ax||by<=ay)return true;
  const k=Math.max(1,Math.min(4,Math.floor(blur/4))),w=Math.ceil((bx-ax)/k),h=Math.ceil((by-ay)/k),O=60000;
  if(!LOWG)LOWG=document.createElement('canvas');
  if(LOWG.width<w||LOWG.height<h){LOWG.width=Math.max(LOWG.width,w);LOWG.height=Math.max(LOWG.height,h)}
  const c=LOWG.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.shadowBlur=0;c.lineJoin='miter';c.lineCap='butt';c.clearRect(0,0,w+2,h+2);
  // the shape itself is drawn far off to the left and only its shadow is moved into view
  c.globalCompositeOperation='lighter';c.shadowColor=col;c.shadowBlur=blur/k;c.shadowOffsetX=O;c.shadowOffsetY=0;
  c.setTransform(m.a/k,m.b/k,m.c/k,m.d/k,(m.e-ax)/k-O,(m.f-ay)/k);
  shape(c);
  c.shadowBlur=0;c.shadowOffsetX=0;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.shadowBlur=0;ctx.drawImage(LOWG,0,0,w,h,ax,ay,w*k,h*k);ctx.restore();
  return true;
}
const GFX={ok:false,r:null,canvas:null,world:null,
  passes:null,             // [normal, add]: each is {c:Container, pool:[Sprite], n:used this frame}
  texs:{},BAKE:3,          // baked pictures by key; drawn at 3 px per game unit (sharp up to 1440p)
  async init(){
    if(typeof PIXI==='undefined'||GFX.r)return;
    try{
      // Pixi's accessibility layer puts a hidden red button on phones; the game has its own UI, so leave it out
      if(PIXI.AccessibilitySystem)PIXI.extensions.remove(PIXI.AccessibilitySystem);
      const r=await PIXI.autoDetectRenderer({preference:'webgl',width:cv.width,height:cv.height,resolution:1,
        backgroundAlpha:0,antialias:true,premultipliedAlpha:true,hello:false});
      GFX.r=r;GFX.canvas=r.canvas;GFX.world=new PIXI.Container();
      GFX.passes=[0,1].map(add=>{const c=new PIXI.Container();GFX.world.addChild(c);return {c,pool:[],n:0,add}});
      GFX.ok=true;
      // warm up once (compile shaders, blend modes) so the first effect of a match does not hitch
      const w=GFX.spr(PIXI.Texture.WHITE,0,0,0,.001,false),v=GFX.spr(PIXI.Texture.WHITE,0,0,0,.001,true);
      for(const p of GFX.passes){p.c.visible=true}r.render({container:GFX.world});w.visible=v.visible=false;for(const p of GFX.passes)p.n=0;
    }catch(e){GFX.ok=false;console.warn('GFX: WebGL unavailable, drawing in 2D',e&&e.message)}
  },
  bake(key,w,h,fn){
    let t=GFX.texs[key];if(t)return t;
    const S=GFX.BAKE,c=document.createElement('canvas');c.width=Math.ceil(w*S);c.height=Math.ceil(h*S);
    const x=c.getContext('2d');x.setTransform(S,0,0,S,c.width/2,c.height/2);fn(x);
    t=PIXI.Texture.from(c);return GFX.texs[key]=t;
  },
  spr(tex,x,y,rot,alpha,add,sx,sy){
    const p=GFX.passes[add?1:0];let s=p.pool[p.n];
    if(!s){s=new PIXI.Sprite(tex);s.anchor.set(.5);if(add)s.blendMode='add';p.c.addChild(s);p.pool.push(s)}
    p.n++;s.visible=true;if(s.texture!==tex)s.texture=tex;
    const k=1/GFX.BAKE;s.position.set(x,y);s.rotation=rot||0;s.alpha=alpha;s.scale.set((sx||1)*k,(sy||1)*k);
    return s;
  },
  // drawn right away, in its own place among the 2D drawing (keeps the layer order exactly; also works inside monoLayer):
  //   GFX.nowSpr(tex,x,y,rot,alpha,sx,sy,tint) ... GFX.nowDraw(x0,y0,x1,y1,over?)  — the box is in game units, only it is copied
  //   tint: a colour that multiplies the picture (bake it white once and use it for every colour), default none
  // 'now' sprites add light ('lighter') unless nowDraw(...,true); the shared queue (spr/flush) is left alone
  // whether 'now' drawing can be used where ctx draws now: WebGL works and ctx is the arena-sized canvas (or monoLayer's
  // scratch canvas of the same size). The roster portraits are other sizes: they keep 2D, or the renderer would resize every frame
  here(){return GFX.ok&&ctx.canvas.width===cv.width&&ctx.canvas.height===cv.height},
  nowSpr(tex,x,y,rot,alpha,sx,sy,tint){
    let N=GFX.nowL;if(!N){N=GFX.nowL={c:new PIXI.Container(),pool:[],n:0}}
    let s=N.pool[N.n];if(!s){s=new PIXI.Sprite(tex);s.anchor.set(.5);s.blendMode='add';N.c.addChild(s);N.pool.push(s)}
    N.n++;s.visible=true;if(s.texture!==tex)s.texture=tex;
    const k=1/GFX.BAKE;s.position.set(x,y);s.rotation=rot||0;s.skew.set(0,0);s.alpha=alpha;s.scale.set((sx||1)*k,(sy||1)*k);s.tint=tint||0xffffff;
    return s;
  },
  // the same with any 2D transform: the picture's centre goes to (e,f) and a,b,c,d (as in ctx.transform) map its game units
  nowSprM(tex,a,b,c,d,e,f,alpha,tint){
    const s=GFX.nowSpr(tex,0,0,0,alpha,1,1,tint),k=1/GFX.BAKE;s.setFromMatrix(new PIXI.Matrix(a*k,b*k,c*k,d*k,e,f));
  },
  // over=true: drawn like ordinary 2D drawing (source-over) instead of adding light
  nowDraw(x0,y0,x1,y1,over){
    const N=GFX.nowL;if(!N||!N.n)return;
    for(let i=N.n;i<N.pool.length&&N.pool[i].visible;i++)N.pool[i].visible=false;
    for(let i=0;i<N.n;i++)N.pool[i].blendMode=over?'normal':'add';N.n=0;
    const cw=ctx.canvas.width,ch=ctx.canvas.height,m=ctx.getTransform(),r=GFX.r;
    let ax=1e9,ay=1e9,bx=-1e9,by=-1e9;
    for(const [x,y] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]]){const px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f;ax=Math.min(ax,px);ay=Math.min(ay,py);bx=Math.max(bx,px);by=Math.max(by,py)}
    ax=Math.max(0,Math.floor(ax));ay=Math.max(0,Math.floor(ay));bx=Math.min(cw,Math.ceil(bx));by=Math.min(ch,Math.ceil(by));if(bx<=ax||by<=ay)return;
    if(r.width!==cw||r.height!==ch)r.resize(cw,ch);
    N.c.setFromMatrix(new PIXI.Matrix(m.a,m.b,m.c,m.d,m.e,m.f));r.render({container:N.c,clear:true});
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation=over?'source-over':'lighter';ctx.drawImage(GFX.canvas,ax,ay,bx-ax,by-ay,ax,ay,bx-ax,by-ay);ctx.restore();
  },
  // greyscale a whole 2D layer on the GPU (what monoLayer draws: borrowed moves), like the 2D filter
  // 'grayscale(1) contrast(1.15)' but once per layer instead of once per drawing command; returns the result canvas
  gray(src){
    let g=GFX.grayL;
    if(!g||g.w!==src.width||g.h!==src.height){
      if(g){g.c.destroy({children:true});g.tex.destroy(true)}
      const tex=new PIXI.Texture({source:new PIXI.CanvasSource({resource:src})}),sp=new PIXI.Sprite(tex),f=new PIXI.ColorMatrixFilter(),c=new PIXI.Container();
      const k=1.15,o=.5-.5*k,l=[.2126*k,.7152*k,.0722*k,0,o];f.matrix=[...l,...l,...l,0,0,0,1,0];
      sp.filters=[f];c.addChild(sp);g=GFX.grayL={c,tex,w:src.width,h:src.height};
    }else g.tex.source.update();
    const r=GFX.r;if(r.width!==src.width||r.height!==src.height)r.resize(src.width,src.height);
    r.render({container:g.c,clear:true});return GFX.canvas;
  },
  // draw this frame's queue onto ctx at ctx's current transform: the normal pass, then the 'lighter' pass
  flush(){
    if(!GFX.ok)return;
    let any=false;for(const p of GFX.passes){for(let i=p.n;i<p.pool.length&&p.pool[i].visible;i++)p.pool[i].visible=false;p.c.visible=p.n>0;if(p.n)any=true}
    if(any){
      const r=GFX.r;if(r.width!==cv.width||r.height!==cv.height)r.resize(cv.width,cv.height);
      const m=ctx.getTransform();GFX.world.setFromMatrix(new PIXI.Matrix(m.a,m.b,m.c,m.d,m.e,m.f));
      const [nm,ad]=GFX.passes;
      for(const p of [nm,ad]){if(!p.n)continue;
        nm.c.visible=p===nm;ad.c.visible=p===ad;r.render({container:GFX.world,clear:true});
        ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation=p.add?'lighter':'source-over';ctx.drawImage(GFX.canvas,0,0);ctx.restore()}
    }
    for(const p of GFX.passes)p.n=0;
  },
};
GFX.init();
