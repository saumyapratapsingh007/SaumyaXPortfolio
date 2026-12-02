(() => {
  'use strict';
  const hero = document.querySelector('#home');
  const work = document.querySelector('#work');
  const canvas = document.querySelector('#aurora');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  let scrollFrame = 0;

  // Scroll position drives the entrance in both directions, including anchor navigation.
  function updateEntrance() {
    scrollFrame = 0;
    let top = 0;
    for (let element = work; element; element = element.offsetParent) top += element.offsetTop;
    const progress = clamp((innerHeight + scrollY - top) / (innerHeight * .68));
    work.style.setProperty('--entry', progress);
    work.classList.toggle('work-arriving', progress > 0 && progress < 1);
  }
  function scheduleEntrance() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateEntrance);
  }
  window.addEventListener('scroll', scheduleEntrance, {passive:true});
  window.addEventListener('resize', scheduleEntrance);
  updateEntrance();
  work.classList.add('motion-ready');

  const gl = canvas.getContext('webgl', {alpha:true, antialias:false, depth:false});
  if (!gl) { hero.classList.add('aurora-fallback'); return; }
  const vertexSource = 'attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}';
  const fragmentSource = `precision mediump float;
    uniform vec2 resolution, pointer;
    uniform float time, pulse;
    void main(){
      vec2 uv=gl_FragCoord.xy/resolution;
      float aspect=resolution.x/resolution.y;
      vec2 p=(uv-.5)*vec2(aspect,1.);
      vec2 mouse=(pointer-.5)*vec2(aspect,1.);
      float pull=exp(-length(p-mouse)*2.5);
      vec3 color=vec3(0.);
      for(int i=0;i<5;i++){
        float lane=float(i);
        float curve=.24*sin(p.x*2.2+time*.42+lane*.48)
          +.08*sin(p.x*5.-time*.63+lane)
          +(lane-2.)*.045;
        curve+=mouse.y*pull*.55+sin(time*2.+p.x*8.)*pulse*.07;
        float d=abs(p.y-curve);
        float width=.0035+lane*.0007+pulse*.004;
        float core=width/(d+width);
        float light=pow(core,2.)+exp(-d*15.)*.11;
        vec3 tint=mix(vec3(.02,.82,1.),vec3(.64,.19,1.),lane/4.);
        color+=tint*light*(.5+pulse*.5);
      }
      float alpha=clamp(max(color.r,max(color.g,color.b)),0.,.82);
      gl_FragColor=vec4(color,alpha);
    }`;
  let frame = 0, time = 0, last = 0, pulse = 0, visible = true;
  const target = [.55,.5], pointer = [...target];
  let program, buffer, resolutionLocation, pointerLocation, timeLocation, pulseLocation;
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader); throw Error('Aurora shader failed');
    }
    return shader;
  }
  function setup() {
    try {
      const vertex = compile(gl.VERTEX_SHADER,vertexSource);
      const fragment = compile(gl.FRAGMENT_SHADER,fragmentSource);
      program=gl.createProgram();
      gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
      gl.deleteShader(vertex);gl.deleteShader(fragment);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('Aurora linking failed');
      gl.useProgram(program);
      buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const attribute=gl.getAttribLocation(program,'position');
      gl.enableVertexAttribArray(attribute);gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
      resolutionLocation=gl.getUniformLocation(program,'resolution');
      pointerLocation=gl.getUniformLocation(program,'pointer');
      timeLocation=gl.getUniformLocation(program,'time');
      pulseLocation=gl.getUniformLocation(program,'pulse');
      canvas.dataset.renderer='webgl';
      hero.classList.remove('aurora-fallback');
      wake();
    } catch {
      hero.classList.add('aurora-fallback');
    }
  }
  function wake() {
    if(!frame && visible && !document.hidden && !gl.isContextLost() && program)
      frame=requestAnimationFrame(render);
  }
  function render(now) {
    frame=0;
    if(!visible || document.hidden || gl.isContextLost()) {last=0;return;}
    const delta=Math.min((now-(last||now))/1000,.05);
    last=now;
    const rect=canvas.getBoundingClientRect();
    const scale=Math.min(1,1000/Math.max(rect.width,rect.height));
    const width=Math.max(1,Math.round(rect.width*scale));
    const height=Math.max(1,Math.round(rect.height*scale));
    if(canvas.width!==width || canvas.height!==height){
      canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);
    }
    if(!reduced.matches) time+=delta;
    pointer[0]+=(target[0]-pointer[0])*.12;
    pointer[1]+=(target[1]-pointer[1])*.12;
    pulse=Math.max(0,pulse-delta*1.4);
    gl.uniform2f(resolutionLocation,width,height);
    gl.uniform2f(pointerLocation,...pointer);
    gl.uniform1f(timeLocation,time);gl.uniform1f(pulseLocation,pulse);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(!reduced.matches)wake();
  }
  function move(event){
    const rect=hero.getBoundingClientRect();
    target[0]=clamp((event.clientX-rect.left)/rect.width);
    target[1]=1-clamp((event.clientY-rect.top)/rect.height);
    wake();
  }
  hero.addEventListener('pointermove',move,{passive:true});
  hero.addEventListener('pointerdown',event=>{move(event);if(!reduced.matches)pulse=1;},{passive:true});
  new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible)wake();else{cancelAnimationFrame(frame);frame=0;last=0;}
  }).observe(hero);
  document.addEventListener('visibilitychange',()=>{last=0;wake();});
  new ResizeObserver(wake).observe(canvas);
  reduced.addEventListener('change',wake);
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();cancelAnimationFrame(frame);frame=0;
    hero.classList.add('aurora-fallback');
  });
  canvas.addEventListener('webglcontextrestored',setup);
  setup();
})();

