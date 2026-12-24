// Lightweight offline WebGL scene. All shapes are simple shaded 3D solids.
function valley3D(canvas, state) {
 const gl=canvas.getContext('webgl',{antialias:true});
 if(!gl) return null;
 const vertex='attribute vec3 p;attribute vec3 color;uniform mat4 projection;uniform float light;varying vec3 v;void main(){v=color*light;gl_Position=projection*vec4(p,1.);}';
 const fragment='precision mediump float;varying vec3 v;uniform float fog;uniform vec3 sky;void main(){gl_FragColor=vec4(mix(v,sky,fog),1.);}';
 function shader(type,code){const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);return s;}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);gl.useProgram(program);
 const pos=gl.getAttribLocation(program,'p'),col=gl.getAttribLocation(program,'color'),matrix=gl.getUniformLocation(program,'projection');
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(col);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(col,3,gl.FLOAT,false,24,12);
 gl.enable(gl.DEPTH_TEST);let data=[];let transform=null;
 function tri(a,b,c,color){for(const v of [a,b,c])data.push(...(transform?transform(v):v),...color);}
 function box(x,y,z,w,h,d,c){const p=[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],q=p.map(v=>[v[0],v[1]+h,v[2]]);for(let i=0;i<4;i++){const j=(i+1)%4;tri(p[i],p[j],q[j],c);tri(p[i],q[j],q[i],c);}tri(...[q[0],q[1],q[2]],c);tri(...[q[0],q[2],q[3]],c);}
 function cone(x,y,z,r,h,c){const top=[x,y+h,z];for(let i=0;i<12;i++){let a=i*Math.PI/6,b=(i+1)*Math.PI/6;tri([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],top,c);}}
 function draw(){data=[];const hour=Number(state.hour??12);const light=.22+.78*Math.max(0,Math.sin((hour-6)*Math.PI/12));const weather=state.weather||'clear';const camera=state.camera||0;const scroll=state.distance||0;box(0,-1,0,90,.2,90,[.22,.45,.31]);for(let i=0;i<18;i++){let x=(i-9)*6,z=-18-(i%4)*5;cone(x,-.8,z,5,7+i%3*3,[.29,.46,.52]);}for(let i=0;i<16;i++){let z=-i*5+scroll%5;box(0,-.78,z,4,.04,3,[.54,.45,.32]);}
 for(let i=0;i<90;i++){const x=Math.sin(i*12.31)*19,z=-3-i*.43;cone(x,-.78,z,.13,.22,[.45,.56,.22]);}for(let i=0;i<12;i++){const x=9+Math.sin(i*2)*3,z=-8-i*2;box(x,-.77,z,3,.025,2.2,[.24,.48,.65]);}
 // Ger at the old camp and at the destination after the rebuild.
 if(state.step<2||state.step>=5){for(const z of [state.step>=5?-27:-8]){box(-7,-.7,z,4,2,4,[.91,.83,.65]);cone(-7,1.2,z,3,1.7,[.94,.88,.72]);box(-7,-.65,z+2,.9,1.5,.1,[.58,.22,.14]);}}
 const vehicles=[[-4,[.22,.36,.26]],[-2,[.8,.79,.67]],[0,[.57,.63,.69]],[2,[.71,.71,.72]],[4,[.28,.42,.53]]];for(let i=0;i<5;i++){const [x,c]=vehicles[i];let z=i===state.vehicle?3:-3;if(i===state.vehicle&&state.step===3&&Number.isFinite(state.driveX)){const angle=state.driveHeading||0;const dx=state.driveX,dz=state.driveZ||0;transform=([vx,vy,vz])=>{const a=vx-x,b=vz-z;return [x+dx+a*Math.cos(angle)+b*Math.sin(angle),vy,z-dz-a*Math.sin(angle)+b*Math.cos(angle)];};}box(x,-.7,z,1.5,.9,2.8,c);box(x,.2,z-.25,1.3,.65,1.3,c);for(const dx of [-.8,.8])for(const dz of [-.8,.8]){const a=i===state.vehicle?(state.wheelAngle||0):0;for(let j=0;j<12;j++){const b=a+j*Math.PI/6,d=b+Math.PI/6;const p=[x+dx,-.4+.26*Math.cos(b),z+dz+.26*Math.sin(b)],q=[x+dx,-.4+.26*Math.cos(d),z+dz+.26*Math.sin(d)];tri([x+dx,-.4,z+dz],p,q,j%3===0?[.28,.28,.29]:[.07,.08,.1]);}}if(i===state.vehicle&&state.lights){for(const dx of [-.5,.5])box(x+dx,-.25,z-1.42,.3,.2,.06,[1,.95,.55]);}transform=null;}
 if(state.player&&[1,2,4].includes(state.step)){
 const {x,z}=state.player;
 box(x,-.7,z,.45,.7,.28,[.19,.25,.35]);box(x,0,z,.55,.65,.32,[.26,.43,.64]);box(x,.65,z,.32,.32,.32,[.76,.57,.41]);
 if(Object.values(state.parts||{}).includes('carried'))box(x,.15,z+.35,.8,.35,.35,[.66,.49,.29]);
 }
 gl.viewport(0,0,canvas.width,canvas.height);const sky=[.49*light,.73*light,.84*light];gl.clearColor(...sky,1);gl.uniform1f(gl.getUniformLocation(program,'light'),light);gl.uniform1f(gl.getUniformLocation(program,'fog'),weather==='fog'?.55:weather==='rain'?.18:0);gl.uniform3fv(gl.getUniformLocation(program,'sky'),sky);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const aspect=canvas.width/canvas.height;const view=new Float32Array([1/aspect,0,0,0,0,1,0,0,0,0,-1, -1,0,-2.6,-11-camera,1]);gl.uniformMatrix4fv(matrix,false,view);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,data.length/6);}
 draw();return draw;
}
