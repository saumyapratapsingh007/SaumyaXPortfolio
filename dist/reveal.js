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
   const cols=width<650?4:7,rows=Math.ceil(images.length/cols);
   const gap=5,cellW=width/cols,cellH=height/rows;
   paint.fillStyle='#090a10';paint.fillRect(0,0,width,height);
   for(let i=0;i<cols*rows;i++){
     const image=images[i%images.length];
     if(!image.naturalWidth)continue;
     const x=i%cols*cellW+gap/2,y=Math.floor(i/cols)*cellH+gap/2;
     const cw=cellW-gap,ch=cellH-gap;
     const scale=Math.max(cw/image.naturalWidth,ch/image.naturalHeight);
     const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
     paint.save();paint.beginPath();paint.rect(x,y,cw,ch);paint.clip();
     paint.drawImage(image,x+(cw-w)/2,y+(ch-h)/2,w,h);paint.restore();
     paint.strokeStyle='#c7d7ed66';paint.lineWidth=1;paint.strokeRect(x+.5,y+.5,cw-1,ch-1);
   }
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
 const art=document.querySelector('.hero-art');
 const hero=document.querySelector('#home');
 hero.addEventListener('pointermove',event=>{
   const rect=art.getBoundingClientRect();
   art.style.setProperty('--shine', ((event.clientX-rect.left)/rect.width*100)+'%');
 },{passive:true});
})();
