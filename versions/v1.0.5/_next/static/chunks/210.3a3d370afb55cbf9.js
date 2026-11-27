"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[210],{8210:(t,e,a)=>{a.r(e),a.d(e,{INDIA:()=>o,createEngravedGlobe:()=>c,globeLocation:()=>n,smoothRange:()=>r});var l=a(6339);let o={latitude:22,longitude:78};function n(t,e){let a=t*Math.PI/180,o=e*Math.PI/180;return new l.Pq0(Math.cos(a)*Math.sin(o),Math.sin(a),Math.cos(a)*Math.cos(o))}function r(t,e,a){let l=Math.max(0,Math.min(1,(a-t)/(e-t)));return l*l*(3-2*l)}function i(t,e){let a=document.createElement("canvas");a.width=t,a.height=e;let l=a.getContext("2d",{willReadFrequently:!0});if(!l)throw Error("The engraved globe surface could not be prepared.");return{canvas:a,context:l}}function c(t,e){let a=i(2048,1024),r=2048*(62/360+.25),c=1024*(.5-8/180)-143;a.context.drawImage(t,r-143,c,286,286);let u=(t,e)=>{t.font="600 36px Manrope, Arial, sans-serif",t.textAlign="center",t.fillStyle=e,t.fillText("IK DYNAMIC CONNECT",r,c+320)};u(a.context,"#ffffff");let f=a.context.getImageData(0,0,2048,1024).data,s=t=>{let e=i(2048,1024);return e.context.drawImage(a.canvas,0,0),e.context.globalCompositeOperation="source-in",e.context.fillStyle=t,e.context.fillRect(0,0,2048,1024),e.canvas},h=i(2048,1024);h.context.fillStyle="#142d9f",h.context.fillRect(0,0,2048,1024),h.context.drawImage(s("#0b2077"),0,0),u(h.context,"#667fc6");let d=i(2048,1024);d.context.fillStyle="#808080",d.context.fillRect(0,0,2048,1024),d.context.filter="blur(1.5px)",d.context.drawImage(s("#353535"),0,0);let p=new l.GOR(h.canvas);p.colorSpace=l.er$;let v=new l.GOR(d.canvas);function m(t){let e=((Math.atan2(t.x,t.z)/(2*Math.PI)+.25)%1+1)%1;return f[(2048*Math.min(1023,Math.floor((.5-Math.asin(Math.max(-1,Math.min(1,t.y)))/Math.PI)*1024))+Math.floor(2048*e))*4+3]/255}let x=[],g=[],w=[],M=[],b=[],y=[],A=n(o.latitude,o.longitude),I=new l.Q1f(0xb6cdf8),P=new l.Q1f(0xdfcf75),S=new l.Q1f(5406207),C=0,q=()=>{let t=43758.5453*Math.sin(127.1*++C);return t-Math.floor(t)};function z(t,e,a,l=!1){let o=t.distanceTo(A),n=t.clone().sub(A);1e-4>n.lengthSq()&&n.set(.3,.5,.2),n.normalize();let r=1.8+3.8*q(),i=t.clone().addScaledVector(n,r).addScaledVector(A,1.3*q());x.push(1.009*t.x,1.009*t.y,1.009*t.z),g.push(i.x,i.y,i.z);let c=a&&o<.65?e.clone().lerp(P,1-o/.65):e;w.push(c.r,c.g,c.b),M.push(.12*o),b.push(l?.012:a?.007+.012*q():.009),y.push(+!!a)}for(let t=0;t<e.length;t+=3){let a=new l.Pq0(e[t],e[t+1],e[t+2]).normalize();.15>m(a)&&z(a,I,!1)}for(let t=-58;t<84;t+=1){let e=1/Math.cos(t*Math.PI/180);for(let a=-180;a<180;a+=e){let e=n(t,a);m(e)>.3&&z(e,P,!1,!0)}}for(let t=-78;t<=78;t+=3){let e=3/Math.cos(t*Math.PI/180);for(let a=-180;a<180;a+=e)z(n(t,a),S,!0)}let O=new l.LoY;return O.setAttribute("position",new l.qtW(x,3)),O.setAttribute("aEnd",new l.qtW(g,3)),O.setAttribute("color",new l.qtW(w,3)),O.setAttribute("aDelay",new l.qtW(M,1)),O.setAttribute("aSize",new l.qtW(b,1)),O.setAttribute("aOcean",new l.qtW(y,1)),{map:p,bumpMap:v,geometry:O,material:new l.BKk({transparent:!0,depthWrite:!1,uniforms:{uBurst:{value:0},uOpacity:{value:1},uViewport:{value:800},uPixelRatio:{value:1}},vertexShader:`
      attribute vec3 aEnd;
      attribute vec3 color;
      attribute float aDelay;
      attribute float aSize;
      attribute float aOcean;
      uniform float uBurst;
      uniform float uOpacity;
      uniform float uViewport;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float t = clamp((uBurst - aDelay) / (1.0 - aDelay), 0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        vec3 point = mix(position, aEnd, t);
        vec4 mv = modelViewMatrix * vec4(point, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSize * uViewport * uPixelRatio * (1.0 + uBurst * 2.5) / max(0.3, -mv.z), 1.0, 18.0);
        vColor = color;
        vAlpha = uOpacity * mix(1.0, smoothstep(0.02, 0.22, uBurst), aOcean);
      }`,fragmentShader:`
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float circle = 1.0 - smoothstep(0.28, 0.5, length(gl_PointCoord - 0.5));
        if (circle * vAlpha < 0.01) discard;
        gl_FragColor = vec4(vColor, circle * vAlpha);
        #include <colorspace_fragment>
      }`})}}}}]);