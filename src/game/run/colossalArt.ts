import { drawSeascape } from './art.ts';
import type { RegionId } from './maps.ts';

/** Original native-canvas encounter illustration, built on the existing four-pixel art grid. */
export function drawColossalArt(canvas: HTMLCanvasElement, region: RegionId, seed: string): void {
  drawSeascape(canvas,region,seed);
  const ctx=canvas.getContext('2d')!,cx=Math.floor(canvas.width/8)*4;
  const box=(x:number,y:number,w:number,h:number,color:string)=>{ctx.fillStyle=color;ctx.fillRect(cx+x,y,w,h);};
  const dark='#102431',metal='#426271',light='#8eb2bb',gold='#f4c78b',reef='#69aa89',coral='#dc8d88';
  if (region==='shoreline') {
    // Huge crab legs and split pincers under a coral island.
    for (const side of [-1,1]) {
      for (let i=0;i<3;i++) {
        box(side<0?-200-i*20:120+i*20,172+i*16,80,16,dark);
        box(side<0?-216-i*20:184+i*20,180+i*16,20,40,'#8c6857');
      }
      const x=side<0?-268:196;
      box(x,112,72,64,dark);box(x+8,120,56,48,'#bd8a65');
      box(x+20,108,16,48,dark);box(x+4,100,24,24,gold);box(x+40,100,24,24,gold);
    }
    box(-156,100,312,88,dark);box(-140,84,280,92,'#7a8f68');box(-120,72,240,80,reef);
    box(-132,168,264,44,'#986e57');box(-112,164,224,20,'#bd8a65');
    for(const x of [-80,64]) {box(x,152,16,32,dark);box(x+4,152,8,8,gold);}
    for(const [x,y] of [[-100,32],[-28,12],[64,28]]) {
      box(x,y,12,64,coral);box(x-20,y+12,12,32,coral);box(x-20,y+36,52,12,coral);box(x+20,y,12,48,coral);
    }
    for(const x of [-120,-52,28,96]) {box(x,76,32,16,'#b6c78d');box(x+8,68,16,16,'#b6c78d');}
  } else if (region==='ocean') {
    // Rasterize the silhouette in four-pixel strips, including the sloping jaw.
    const shape=(color:string,points:number[][])=>{
      for(let y=0;y<256;y+=4){
        const cuts:number[]=[];
        points.forEach(([x1,y1],i)=>{
          const [x2,y2]=points[(i+1)%points.length];
          if((y1>y+2)!==(y2>y+2))cuts.push(4*Math.round((x1+(y+2-y1)*(x2-x1)/(y2-y1))/4));
        });
        cuts.sort((a,b)=>a-b);
        for(let i=0;i<cuts.length;i+=2)box(cuts[i],y,cuts[i+1]-cuts[i],4,color);
      }
    };
    const ink='#030816',hide='#101632',blue='#202e55',rim='#506498',glow='#52f5ed';
    for(const [i,color] of ['#18355b','#142c50','#102545','#0b1e39','#08182f','#061329','#050f21','#040c1c'].entries())
      box(-canvas.width,i*32,canvas.width*2,32,color);
    for(let i=0;i<64;i++)box(((i*73)%192-96)*4,(i*37%64)*4,4,4,i%5?'#1c3658':'#396285');
    // Swept flukes, tapering tail stock and a massive square sperm-whale brow.
    shape(ink,[[-164,108],[-216,56],[-244,28],[-288,16],[-272,52],[-236,80],[-272,96],[-292,128],[-244,120],[-212,96],[-156,152]]);
    shape(blue,[[-280,24],[-248,36],[-216,68],[-244,60]]);
    shape(blue,[[-280,120],[-260,100],[-224,84],[-244,104]]);
    shape(ink,[[-220,68],[-156,100],[-96,80],[-76,56],[-44,64],[48,32],[104,20],[200,20],[244,40],[264,72],[264,120],[244,144],[212,140],[112,148],[196,188],[244,184],[228,208],[168,216],[64,212],[-32,196],[-116,168],[-196,116]]);
    shape(hide,[[-208,80],[-156,108],[-76,80],[56,36],[132,24],[196,24],[240,44],[256,76],[256,120],[232,132],[128,128],[56,148],[4,184],[-96,168],[-180,116]]);
    shape(blue,[[-180,100],[-144,108],[-32,72],[84,36],[128,24],[200,28],[236,44],[256,76],[216,56],[148,52],[48,64],[-88,108],[-144,120]]);
    shape(rim,[[-76,84],[84,32],[132,24],[196,24],[224,40],[184,32],[112,36],[44,52]]);
    shape('#41658b',[[-148,144],[-16,184],[60,176],[164,204],[228,196],[208,208],[112,212],[-16,192]]);
    shape(ink,[[36,144],[-12,212],[-96,240],[-68,208],[-48,152]]);
    shape(blue,[[-48,160],[-68,216],[-20,184],[4,152]]);
    for(let i=0;i<3;i++)shape(rim,[[172+i*16,60],[180+i*16,60],[148+i*16,100]]);
    // A cold pinpoint under the brow and two irregular rows of teeth.
    shape(ink,[[60,88],[100,96],[140,76],[116,112],[88,116]]);
    shape('#138ca6',[[76,96],[116,100],[100,112],[88,108]]);
    box(88,100,20,4,glow);box(96,100,8,8,'#dbffff');
    shape('#02040e',[[56,144],[132,124],[256,128],[244,140],[116,144],[216,184],[240,184],[192,200],[132,188]]);
    shape('#293b61',[[68,152],[116,160],[208,184],[240,184],[212,192],[156,184]]);
    for(let i=0;i<10;i++){
      const x=100+i*16,y=i<2?136-i*4:132;
      shape('#b6cfe3',[[x,y],[x+12,y],[x+4,y+(i%3===0?24:16)]]);
    }
    for(let i=0;i<8;i++){
      const x=88+i*16,y=164+i*4;
      shape('#799ac0',[[x,y],[x+8,y-12-i%2*8],[x+12,y+4]]);
    }
    for(let i=0;i<9;i++)box(-168+i*20,128+Math.round(5*Math.sin(i/4))*4,4,4,i%3?'#27738e':glow);
  } else {
    box(-canvas.width,0,canvas.width*2,256,'#101b2b');
    // Observatory sphere, metal braces, six mechanical legs, and an exposed laser lens.
    for(const side of [-1,1])for(let i=0;i<3;i++){
      box(side<0?-200-i*24:120+i*24,132+i*28,80,12,metal);
      box(side<0?-212-i*24:188+i*24,140+i*28,16,48,light);
      box(side<0?-228-i*24:184+i*24,184+i*20,36,8,metal);
    }
    box(-128,48,256,144,dark);box(-112,32,224,176,metal);box(-88,20,176,200,metal);
    box(-104,60,208,120,light);box(-88,44,176,152,light);
    box(-72,52,144,144,dark);box(-88,68,176,112,dark);
    box(-56,68,112,112,'#716c86');box(-72,84,144,80,'#716c86');
    box(-40,84,80,80,'#cc686f');box(-24,100,48,48,'#f3aaa2');box(-8,112,16,24,'#fff0d4');
    box(-12,124,24,132,'#d45e78');box(-4,124,8,132,'#fff0d4');
    for(const x of [-100,84])for(const y of [52,92,172])box(x,y,12,8,gold);
    box(-48,8,8,24,light);box(-64,4,40,8,light);box(56,0,8,24,metal);
  }
}
