/* GFX: the WebGL (PixiJS) layer, the start of moving drawing onto the GPU (docs/design.md section 7).
   For now it is preparation only: nothing draws into it, so the game looks and plays exactly as before.

   How it fits in:
   - Pixi renders into its own off-screen WebGL canvas, the same pixel size as `cv`.
   - render() calls GFX.flush() at one point in the frame. If GFX.world has anything in it, Pixi draws it with
     the 2D context's current transform (RS, camera, shake), then the result is copied onto the 2D canvas there.
     So GPU drawings sit in the right layer, show up in recorded clips, and use the same W×H game units.
   - If WebGL is missing or fails, GFX.ok stays false and everything keeps drawing in 2D as before.
   - The rule about Math.random still holds: nothing here draws random numbers. */
const GFX={ok:false,r:null,world:null,canvas:null,
  async init(){
    if(typeof PIXI==='undefined'||GFX.r)return;
    try{
      // Pixi's accessibility layer puts a hidden red button on phones; the game has its own UI, so leave it out
      if(PIXI.AccessibilitySystem)PIXI.extensions.remove(PIXI.AccessibilitySystem);
      const r=await PIXI.autoDetectRenderer({preference:'webgl',width:cv.width,height:cv.height,resolution:1,
        backgroundAlpha:0,antialias:true,premultipliedAlpha:true,hello:false});
      GFX.r=r;GFX.canvas=r.canvas;GFX.world=new PIXI.Container();GFX.ok=true;
    }catch(e){GFX.ok=false;console.warn('GFX: WebGL unavailable, drawing in 2D',e&&e.message)}
  },
  // copy what is in GFX.world onto ctx, at ctx's current transform (does nothing while world is empty)
  flush(){
    if(!GFX.ok||!GFX.world.children.length)return;
    const r=GFX.r;if(r.width!==cv.width||r.height!==cv.height)r.resize(cv.width,cv.height);
    const m=ctx.getTransform();GFX.world.setFromMatrix(new PIXI.Matrix(m.a,m.b,m.c,m.d,m.e,m.f));
    r.render({container:GFX.world,clear:true});
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(GFX.canvas,0,0);ctx.restore();
  },
};
GFX.init();
