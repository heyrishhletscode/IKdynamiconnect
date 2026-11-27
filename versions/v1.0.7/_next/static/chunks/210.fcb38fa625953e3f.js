"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[210],{8210:(t,e,a)=>{a.r(e),a.d(e,{INDIA:()=>l,createEngravedGlobe:()=>c,globeLocation:()=>n,smoothRange:()=>r});var o=a(6339);let l={latitude:22,longitude:78};function n(t,e){let a=t*Math.PI/180,l=e*Math.PI/180;return new o.Pq0(Math.cos(a)*Math.sin(l),Math.sin(a),Math.cos(a)*Math.cos(l))}function r(t,e,a){let o=Math.max(0,Math.min(1,(a-t)/(e-t)));return o*o*(3-2*o)}function i(t,e){let a=document.createElement("canvas");a.width=t,a.height=e;let o=a.getContext("2d",{willReadFrequently:!0});if(!o)throw Error("The engraved globe surface could not be prepared.");return{canvas:a,context:o}}function c(t,e,a){let r=i(2048,1024),c=2048*(85/360+.25),u=1024*(.5-8/180)-110;r.context.drawImage(t,c-110,u,220,220);let s=(t,e,a=!1)=>{t.font="800 54px Manrope, Arial, sans-serif",t.textAlign="center",a&&(t.lineJoin="round",t.lineWidth=5,t.strokeStyle="#0d247a",t.strokeText("IK DYNAMIC CONNECT",c,u+265)),t.fillStyle=e,t.fillText("IK DYNAMIC CONNECT",c,u+265)};s(r.context,"#ffffff");let f=r.context.getImageData(0,0,2048,1024).data,h=t=>{let e=i(2048,1024);return e.context.drawImage(r.canvas,0,0),e.context.globalCompositeOperation="source-in",e.context.fillStyle=t,e.context.fillRect(0,0,2048,1024),e.canvas},d=i(2048,1024);d.context.drawImage(e,0,0,2048,1024),d.context.drawImage(h("#edda5d"),0,0),s(d.context,"#fff17d",!0);let p=i(2048,1024);p.context.fillStyle="#808080",p.context.fillRect(0,0,2048,1024),p.context.filter="blur(1.5px)",p.context.drawImage(h("#353535"),0,0);let m=new o.GOR(d.canvas);m.colorSpace=o.er$;let v=new o.GOR(p.canvas);function x(t){let e=((Math.atan2(t.x,t.z)/(2*Math.PI)+.25)%1+1)%1;return f[(2048*Math.min(1023,Math.floor((.5-Math.asin(Math.max(-1,Math.min(1,t.y)))/Math.PI)*1024))+Math.floor(2048*e))*4+3]/255}let g=[],w=[],M=[],b=[],y=[],I=[],A=n(l.latitude,l.longitude),C=new o.Q1f(0xb6cdf8),P=new o.Q1f(0xdfcf75),S=new o.Q1f(5406207),O=0,q=()=>{let t=43758.5453*Math.sin(127.1*++O);return t-Math.floor(t)};function z(t,e,a,o=!1){let l=t.distanceTo(A),n=t.clone().sub(A);1e-4>n.lengthSq()&&n.set(.3,.5,.2),n.normalize();let r=1.8+3.8*q(),i=t.clone().addScaledVector(n,r).addScaledVector(A,1.3*q());g.push(1.009*t.x,1.009*t.y,1.009*t.z),w.push(i.x,i.y,i.z);let c=a&&l<.65?e.clone().lerp(P,1-l/.65):e;M.push(c.r,c.g,c.b),b.push(.12*l),y.push(o?.012:a?.007+.012*q():.009),I.push(+!!a)}for(let t=0;t<a.length;t+=3){let e=new o.Pq0(a[t],a[t+1],a[t+2]).normalize();.15>x(e)&&z(e,C,!1)}for(let t=-58;t<84;t+=1){let e=1/Math.cos(t*Math.PI/180);for(let a=-180;a<180;a+=e){let e=n(t,a);x(e)>.3&&z(e,P,!1,!0)}}for(let t=-78;t<=78;t+=3){let e=3/Math.cos(t*Math.PI/180);for(let a=-180;a<180;a+=e)z(n(t,a),S,!0)}let E=new o.LoY;return E.setAttribute("position",new o.qtW(g,3)),E.setAttribute("aEnd",new o.qtW(w,3)),E.setAttribute("color",new o.qtW(M,3)),E.setAttribute("aDelay",new o.qtW(b,1)),E.setAttribute("aSize",new o.qtW(y,1)),E.setAttribute("aOcean",new o.qtW(I,1)),{map:m,bumpMap:v,geometry:E,material:new o.BKk({transparent:!0,depthWrite:!1,uniforms:{uBurst:{value:0},uOpacity:{value:1},uViewport:{value:800},uPixelRatio:{value:1}},vertexShader:`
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
        vAlpha = uOpacity * mix(mix(0.18, 1.0, smoothstep(0.0, 0.2, uBurst)), smoothstep(0.02, 0.22, uBurst), aOcean);
      }`,fragmentShader:`
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float circle = 1.0 - smoothstep(0.28, 0.5, length(gl_PointCoord - 0.5));
        if (circle * vAlpha < 0.01) discard;
        gl_FragColor = vec4(vColor, circle * vAlpha);
        #include <colorspace_fragment>
      }`})}}}}]);