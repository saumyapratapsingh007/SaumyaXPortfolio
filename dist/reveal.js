(() => {
 const hero=document.querySelector('#home');
 const canvas=document.querySelector('#photo-reveal');
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const collage=document.createElement('canvas'), paint=collage.getContext('2d');
 const mask=document.createElement('canvas'), ink=mask.getContext('2d');
 let width=1,height=1,frame=0,last=0;
 const drops=[];
 const images=["portraits/photo-01.jpg", "portraits/photo-02.jpg", "portraits/photo-03.jpg", "portraits/photo-04.jpg", "portraits/photo-05.jpg", "portraits/photo-06.jpg", "portraits/photo-07.jpg", "portraits/photo-08.jpg", "portraits/photo-09.jpg", "portraits/photo-10.jpg", "portraits/photo-11.jpg", "portraits/photo-12.jpg", "portraits/photo-13.jpg", "portraits/photo-14.jpg", "portraits/photo-15.jpg", "portraits/photo-16.jpg", "portraits/photo-17.jpg", "portraits/photo-18.jpg", "portraits/photo-19.jpg", "portraits/photo-20.jpg", "portraits/photo-21.jpg", "portraits/photo-22.jpg", "portraits/photo-23.jpg", "portraits/photo-24.jpg", "portraits/photo-25.jpg", "portraits/photo-26.jpg", "portraits/photo-27.jpg", "portraits/photo-28.jpg", "portraits/photo-29.jpg", "portraits/photo-30.jpg", "portraits/photo-31.jpg", "portraits/photo-32.jpg", "portraits/photo-33.jpg", "portraits/photo-34.jpg", "portraits/photo-35.jpg", "portraits/photo-36.jpg", "portraits/photo-37.jpg", "portraits/photo-38.jpg", "portraits/photo-39.jpg", "portraits/photo-40.jpg", "portraits/photo-41.jpg", "portraits/photo-42.jpg"].map(src=>{const image=new Image();image.onload=layout;image.src=src;return image;});
 function layout(){
   width=Math.round(hero.clientWidth);height=Math.round(hero.clientHeight);
   for(const c of [canvas,collage,mask]){c.width=width;c.height=height;}
   const cols=width<650?5:9,rows=Math.ceil(images.length/cols);
   const cellW=width/cols,cellH=height/rows;
   images.forEach((image,i)=>{
     if(!image.naturalWidth)return;
     const scale=Math.max(cellW/image.width,cellH/image.height);
     const w=image.width*scale,h=image.height*scale;
     const x=i%cols*cellW,y=Math.floor(i/cols)*cellH;
     paint.save();paint.translate(x+cellW/2+Math.sin(i*7)*cellW*.2,y+cellH/2+Math.cos(i*9)*cellH*.2);paint.rotate(Math.sin(i*13)*.24);paint.beginPath();paint.rect(-cellW*.6,-cellH*.6,cellW*1.2,cellH*1.2);paint.clip();
     paint.drawImage(image,-w*.6,-h*.6,w*1.2,h*1.2);paint.restore();
   });
 }
 function wake(){if(!frame)frame=requestAnimationFrame(render);}
 function reveal(event){
   const rect=hero.getBoundingClientRect();
   drops.push({x:event.clientX-rect.left,y:event.clientY-rect.top,life:1});
   if(drops.length>40)drops.shift();wake();
 }
 hero.addEventListener('pointermove',reveal,{passive:true});
 hero.addEventListener('pointerdown',reveal,{passive:true});
 function render(now){
   frame=0;
   const dt=Math.min((now-(last||now))/1000,.05);last=now;
   ink.clearRect(0,0,width,height);
   for(let i=drops.length-1;i>=0;i--){
     const d=drops[i];d.life-=dt/0.85;
     if(d.life<=0){drops.splice(i,1);continue;}
     const r=Math.min(width*.24,190)*(0.7+d.life*.3);
     const glow=ink.createRadialGradient(d.x,d.y,0,d.x,d.y,r);
     glow.addColorStop(0,'rgba(255,255,255,'+d.life+')');
     glow.addColorStop(.55,'rgba(255,255,255,'+d.life*.85+')');
     glow.addColorStop(1,'rgba(255,255,255,0)');
     ink.fillStyle=glow;ink.beginPath();ink.arc(d.x,d.y,r,0,Math.PI*2);ink.fill();
   }
   ctx.clearRect(0,0,width,height);ctx.globalCompositeOperation='source-over';
   ctx.drawImage(collage,0,0);ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0);
   ctx.globalCompositeOperation='source-over';
   if(drops.length)wake();
 }
 new ResizeObserver(()=>{layout();wake();}).observe(hero);
})();

(() => {
 const video=document.querySelector('.hero-film');
 let timer;
 function playOnScroll(){
   const box=video.getBoundingClientRect();
   if(document.hidden || box.bottom<=0 || box.top>=innerHeight)return;
   video.muted=true;
   video.play().catch(()=>{});
   clearTimeout(timer);timer=setTimeout(()=>video.pause(),140);
 }
 window.addEventListener('wheel',playOnScroll,{passive:true});
 window.addEventListener('scroll',playOnScroll,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();});
})();
