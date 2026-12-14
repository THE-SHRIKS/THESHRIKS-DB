import { ACC, type Scene } from "./pixel";
const fract=(n:number)=>n-Math.floor(n);
const box=(x:number,y:number,cx:number,cy:number,w:number,h:number)=>Math.max(Math.abs(x-cx)-w,Math.abs(y-cy)-h);
const edge=(x:number,y:number,cx:number,cy:number,w:number,h:number)=>Math.abs(box(x,y,cx,cy,w,h))<.009;
const line=(x:number,y:number,x1:number,y1:number,x2:number,y2:number)=>{
 const dx=x2-x1,dy=y2-y1,k=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(x-x1-k*dx,y-y1-k*dy)<.009;
};
const accent=ACC+1;
function scene(mode:number):Scene{return(x,y,t,a)=>{
 const c=a/2; let v=0; const cycle=fract(t*.13); const n=Math.floor(cycle*6);
 const node=(cx:number,cy:number,w=.095,h=.065,active=false)=>{
 if(edge(x,y,cx,cy,w,h))v=active?accent:1;
 if(box(x,y,cx,cy,w*.72,h*.45)<0 && fract((x-cx)*34)<.48)v=active?ACC+.65:.63;
 };
 const connect=(x1:number,y1:number,x2:number,y2:number,active=false)=>{if(line(x,y,x1,y1,x2,y2))v=active?accent:.65;};
 if(mode===0){for(let i=0;i<5;i++){const p=fract(cycle+i/5);node(c-.44+p*.60,.32+i*.09,.055,.031,i===n);};node(c+.30,.5,.15,.27,true);}
 if(mode===1){for(let i=0;i<6;i++){node(c-.47+i*.18,.5,.069,.09,i<=n);if(i<5)connect(c-.4+i*.18,.5,c-.36+i*.18,.5,i<n);}}
 if(mode===2){for(let i=0;i<4;i++){let cx=c-.36+i*.24;node(cx,.5,.09,.13,i<=n);if(i<3)connect(cx+.09,.5,cx+.15,.5,true);if(Math.abs(y-.69)<.008&&Math.abs(x-cx)<.07)v=.6;}}
 if(mode===3){for(let i=0;i<7;i++){let yy=.80-i*.09;node(c,yy,.32,.035,i<=n);};if(Math.abs(x-c)<.008&&y<.15+cycle*.15)v=accent;}
 if(mode===4||mode===6){node(c,.2,.25,.07,true);connect(c,.27,c,.42,true);for(let i=0;i<3;i++){let cx=c-.34+i*.34;connect(c,.42,cx,.42,true);connect(cx,.42,cx,.61,true);node(cx,.68,.14,.09,i===n%3);}}
 if(mode===5){for(let i=0;i<5;i++){node(c-.31,.2+i*.14,.13,.045,i<=n);node(c+.31,.2+i*.14,.13,.045,i<=n);if(i<=n)connect(c-.18,.2+i*.14,c+.18,.2+i*.14,true);}}
 if(mode===7){for(let i=0;i<6;i++){let cx=a*(i+.5)/6;node(cx,.5,Math.min(.13,a/14),.10,i<=n);if(i<5)connect(cx+.13,.5,cx+a/6-.13,.5,i<=n);}}
 return v;
};}
export const WALK_ORDER=["input","order","hash","wal","projection","replay"];
export const SCENES:Record<string,Scene>={input:scene(0),order:scene(1),hash:scene(2),wal:scene(3),projection:scene(4),replay:scene(5),graph:scene(6),trail:scene(7)};
