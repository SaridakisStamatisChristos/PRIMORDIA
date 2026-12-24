// One texture array and one instanced draw for all cells, food and overlays.
const vertex=`#version 300 es
layout(location=0) in vec4 rect;
layout(location=1) in vec4 style;
uniform vec4 camera;
out vec2 uv;
flat out vec3 paint;
void main(){
 vec2 corner=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
 vec2 delta=(corner-.5)*rect.zw;
 float a=style.x;
 vec2 p=rect.xy+mat2(cos(a),sin(a),-sin(a),cos(a))*delta;
 gl_Position=vec4((p-camera.xy)*camera.zw,0.,1.);
 uv=corner;
 paint=style.yzw;
}`
const fragment=`#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2D seabed;
uniform sampler2DArray atlas;
uniform vec2 viewport;
uniform float temperature;
in vec2 uv;
flat in vec3 paint;
out vec4 color;
void main(){
 float layer=paint.x;
 if(layer<0.){
   color=texture(seabed,uv);
   vec3 tint=temperature<14.?vec3(.18,.48,.96):vec3(.95,.29,.12);
   if(temperature<14.||temperature>31.)color.rgb=mix(color.rgb,tint,.15);
 }else if(layer<5.){
   color=texture(atlas,vec3(uv,layer));
 }else if(layer<6.){
   color=vec4(mix(vec3(.27,.78,.96),vec3(1.,.86,.34),paint.z),1.);
 }else{
   float radius=length(uv-.5)*2.;
   float line=1.-smoothstep(.01,.055,abs(radius-.92));
   color=vec4(mix(vec3(1.),vec3(.24,.91,1.),paint.z),line);
 }
 color.a*=paint.y;
 float edge=abs(gl_FragCoord.y/viewport.y-.5);
 color.rgb*=1.-.72*smoothstep(.24,.52,edge);
}`
export function renderer(gl,bed,images){
 const program=gl.createProgram()
 for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(kind)
  gl.shaderSource(shader,source);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const uniform=n=>gl.getUniformLocation(program,n)
 const camera=uniform('camera'),viewport=uniform('viewport'),temp=uniform('temperature')
 const tex=gl.TEXTURE_2D,arr=gl.TEXTURE_2D_ARRAY
 gl.bindTexture(tex,gl.createTexture())
 gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bed)
 gl.generateMipmap(tex)
 gl.uniform1i(uniform('seabed'),0)
 gl.activeTexture(gl.TEXTURE1)
 gl.bindTexture(arr,gl.createTexture())
 gl.texStorage3D(arr,8,gl.RGBA8,180,180,5)
 images.forEach((image,i)=>gl.texSubImage3D(arr,0,0,0,i,180,180,1,gl.RGBA,gl.UNSIGNED_BYTE,image))
 gl.generateMipmap(arr)
 for(const target of [tex,arr]){
  gl.activeTexture(target===tex?gl.TEXTURE0:gl.TEXTURE1)
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(target,key,gl.CLAMP_TO_EDGE)
 }
 gl.uniform1i(uniform('atlas'),1)
 const data=new Float32Array(15000*8)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW)
 for(let i=0;i<2;i++){
  gl.enableVertexAttribArray(i)
  gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)
  gl.vertexAttribDivisor(i,1)
 }
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 gl.clearColor(.015,.05,.08,1)
 let n=0
 function quad(x,y,w,h,a,k,opacity=1,tint=0){
  data[n++]=x;data[n++]=y;data[n++]=w;data[n++]=h
  data[n++]=a;data[n++]=k;data[n++]=opacity;data[n++]=tint
 }
 return (s,id,x,y,w,h,scale,flash)=>{
  gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.uniform4f(camera,x,y,2*scale/w,-2*scale/h)
  gl.uniform2f(viewport,gl.drawingBufferWidth,gl.drawingBufferHeight)
  gl.uniform1f(temp,s.env[0])
  n=0
  quad(600,420,1200,840,0,-1)
  for(const p of s.food)quad(p.x,p.y,14,14,0,4)
  if(s.wall)quad(600,420,6,840,0,5,.65)
  const ids=new Map(s.cells.map(p=>[p.id,p]))
  for(const p of s.cells){
   const b=ids.get(p.parent)
   if(b){
    const dx=b.x-p.x,dy=b.y-p.y
    quad(p.x+dx/2,p.y+dy/2,Math.hypot(dx,dy),3,Math.atan2(dy,dx),5,.84,Math.abs(p.flow)>.001?1:0)
   }
  }
  for(const p of s.cells){
   const r=p.g[0]*5.4
   quad(p.x,p.y,r*(1+.045*Math.sin(s.t*.4+p.id)),r,p.a,p.k)
   const intensity=p.pulseA+p.pulseB
   if(intensity>.05){
    const d=r*(.55+((s.t+p.id)%26)/45)
    quad(p.x,p.y,d,d,0,6,Math.min(.56,intensity),1)
   }
   if(p.sent>.01)quad(p.x,p.y,6,6,0,5,1,1)
   if(p.id===id)quad(p.x,p.y,r*.9,r*.9,0,6)
  }
  if(flash){
   const t=(performance.now()-flash[2])/550
   if(t<1)quad(flash[0],flash[1],t*190,t*190,0,6,1-t,1)
  }
  gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,n)
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n/8)
 }
}
