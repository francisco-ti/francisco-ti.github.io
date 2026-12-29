/* O mundo 3D. Um único cenário contínuo no eixo z:
     z   20 a -112  corredor de servidores
     z -140 a -290  placa de circuito
     z -480         globo
   A rolagem escolhe um ponto do caminho da câmera (ver CAMINHO_CASA). */
{
const $ = id => document.getElementById(id), T = THREE;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
let R;
try { R = new T.WebGLRenderer({ canvas: $('cena'), antialias: true, powerPreference: 'high-performance' }); }
catch (erro) { document.documentElement.classList.add('plano'); }
if (R) iniciar();

function iniciar() {
R.outputColorSpace = T.LinearSRGBColorSpace; // as cores já saem prontas dos shaders
const cena = new T.Scene(), cam = new T.PerspectiveCamera(55, 1, .1, 900);
let semente = 7;
const acaso = () => { semente = semente * 16807 % 2147483647; return semente / 2147483647; };
const entre = (a, b) => a + (b - a) * acaso();
const cor = h => new T.Color().setRGB((h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255);

/* ---------- shaders ---------- */
const U = { uT: { value: 0 }, uFundo: { value: cor(0xd92b12) }, uTinta: { value: cor(0x160403) }, uNeon: { value: cor(0xffe45c) }, uClaro: { value: cor(0xffffff) }, uChuva: { value: cor(0xffe226) }, uSombra: { value: cor(0x1b1302) }, uFace: { value: cor(0x0c5a2b) }, uLetras: { value: null },
  uNevoa: { value: .02 }, uLinha: { value: 0 }, uForca: { value: 1 }, uPulso: { value: new T.Vector4(0, 0, 0, 99) },
  uFoco: { value: new T.Vector4() }, uTam: { value: 1 } };
const COMUM = `uniform float uT,uNevoa,uLinha,uForca,uTam;uniform vec3 uFundo,uTinta,uFace,uNeon,uClaro;uniform vec4 uPulso,uFoco;

float acaso(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
const FIM = `vec3 acabar(vec3 c,vec3 p){float d=distance(p,cameraPosition);
  float r=distance(p,uPulso.xyz)-uPulso.w*46.;c=mix(c,uClaro,exp(-r*r*.12)*max(0.,1.-uPulso.w*.55)*(1.-uLinha*.6));
  return mix(c,uFundo,1.-exp(-pow(d*uNevoa,2.)));}`;
let corpo = 'return p;';
const vertice = principal => COMUM + `\nvec3 mundo(vec3 p,float t){\n${corpo}\n}\nvec3 dobrar(vec3 p){return mix(p,mundo(p,uT),uForca);}\n` + principal;
const materiais = [];
const material = (v, f, op = {}) => {
  const m = new T.ShaderMaterial({ uniforms: U, vertexShader: vertice(v), fragmentShader: COMUM + FIM + f, ...op });
  m.userData.v = v; materiais.push(m); return m;
};

/* ---------- caixas: racks, bandejas, luzes, chips ---------- */
const caixas = [];
// tipo: 0 liso, 1 rack, 2 chip, 3 luz. espelho: reflexo abaixo do piso
const caixa = (x, y, z, sx, sy, sz, tipo = 0, grupo = -1, espelho = 0) => caixas.push({ m: [x, y, z, sx, sy, sz], a: [tipo, acaso(), grupo, espelho] });
for (let i = 0; i < 42; i++) {
  if (i % 11 === 10) continue; // corredores laterais
  const z = 16 - i * 3.08;
  for (const l of [-1, 1]) {
    const h = acaso() < .12 ? 5.6 : 7;
    caixa(l * 5.5, h / 2, z, 3, h, 3, 1);
    caixa(l * 5.5, -h / 2, z, 3, h, 3, 1, -1, 1);
    for (const x of [14, 22.5]) caixa(l * x, 3.5, z, 3, 7, 3, 1);
  }
}
for (const x of [-2.9, 2.9]) for (let z = 16; z > -113; z -= 6) { caixa(x, 8.5, z, .9, .12, 6); for (const d of [-.45, .45]) caixa(x + d, 8.7, z, .07, .4, 6); }
for (let z = 14; z > -112; z -= 6) {
  for (let x = -20; x <= 20; x += 10) caixa(x, 9.9, z, 10, .35, .5);
  caixa(0, 9.4, z - 3, 1.1, .12, 3.4, 3); caixa(0, -9.4, z - 3, 1.1, .12, 3.4, 3, -1, 1);
}
// placa de circuito
for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) caixa(-70 + i * 10, -.4, -144 - j * 10.15, 10, .6, 10.15); // em ladrilhos, para poder curvar
const chips = [];
for (let gx = -15; gx <= 15; gx++) for (let gz = 0; gz < 31; gz++) {
  const x = gx * 4.7 + entre(-.5, .5), z = -144 - gz * 4.55 + entre(-.5, .5);
  if (Math.abs(x) < 6.5 || (Math.abs(x) < 17 && z < -250) || acaso() < .22) continue;
  const alto = Math.pow(acaso(), 3) * 11 * Math.min(1, Math.abs(x) / 16) + entre(.5, 1.6);
  const sx = entre(1.6, 3.9), sz = entre(1.6, 3.7), g = (x > 0 ? 1 : 0) + (z < -208 ? 2 : 0);
  caixa(x, alto / 2 - .1, z, sx, alto, sz, 2, g);
  if (acaso() < .4) caixa(x, alto + .15, z, sx * .55, .5, sz * .55, 2, g);
  chips.push([x, z]);
}
caixa(0, .8, -268, 24, 1.8, 24, 2); caixa(0, 2.5, -268, 17, 1.8, 17, 2); caixa(0, 3.9, -268, 9, 1, 9, 3);
{
  const g = new T.BoxGeometry(1, 1, 1), a = new Float32Array(caixas.length * 4);
  const mat = material(`attribute vec4 a;varying vec4 vA;varying vec3 vN,vP,vL,vS;varying vec2 vUv2;
    void main(){vA=a;vUv2=uv;vL=position;vN=normalize(mat3(instanceMatrix)*normal);
    vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec4 p=instanceMatrix*vec4(position,1.);
    if(a.z>-.5){int g=int(a.z+.5);float f=g==0?uFoco.x:g==1?uFoco.y:g==2?uFoco.z:uFoco.w;p.y+=f*(1.4+2.6*a.y+.5*sin(uT*2.+a.y*20.));}
    p.xyz=dobrar(p.xyz);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
    if(a.w>.5&&uLinha>.02)gl_Position=vec4(2.,2.,2.,1.);}`,
  `varying vec4 vA;varying vec3 vN,vP,vL,vS;varying vec2 vUv2;
    void main(){vec3 n=abs(vN);float topo=step(.5,n.y),lado=step(.5,n.x);
    vec3 c=mix(uTinta,uFace,topo*.5+lado*.05+(1.-topo)*(1.-lado)*.24);
    if(vA.x>.5&&vA.x<1.5&&lado>.5){ // frente do rack: 24 gavetas
      vec2 q=vec2(vL.z+.5,vL.y+.5);float fl=q.y*24.,id=floor(fl),fy=fract(fl);float s=acaso(vec2(id,vA.y*91.));
      float nit=1.-smoothstep(.12,.55,fwidth(fl));
      c=mix(c,uFace,.2*step(.1,fy)*step(.06,q.x)*step(q.x,.94)*(.5+s));
      if(q.x>.07&&q.x<.93&&s>.24){float cols=s>.62?22.:9.,fx=q.x*cols,ix=floor(fx);float h=acaso(vec2(ix+id*7.,vA.y*37.+id));
        float ponto=step(.28,fract(fx))*step(fract(fx),.78)*step(.32,fy)*step(fy,.72);
        float pisca=step(.42,h)*(.35+.65*step(0.,sin(uT*(1.5+h*9.)+h*90.)));
        vec3 l=h>.9?uClaro:uNeon*(.45+.55*fract(h*7.));c=mix(c,l,mix(.1,ponto,nit)*pisca);}
      else if(q.x>.12&&q.x<.88)c=mix(c,uTinta,step(.5,fract(q.x*60.))*.7*nit);
    }
    if(vA.x>1.5&&vA.x<2.5){float f=0.;if(vA.z>-.5){int g=int(vA.z+.5);f=g==0?uFoco.x:g==1?uFoco.y:g==2?uFoco.z:uFoco.w;}
      vec2 b=(.5-abs(vUv2-.5))*(topo>.5?vS.xz:vec2(lado>.5?vS.z:vS.x,vS.y));
      if(topo>.5){c=mix(c,uNeon,f*.8);float m=min(b.x,b.y),w=fwidth(m);c=mix(c,uTinta,(1.-smoothstep(.04,.04+w,abs(m-.28)))*.8);
        c=mix(c,uTinta,1.-smoothstep(.12,.12+w,length(vL.xz*vS.xz+vS.xz*.5-.6)));}
      else {float u=vUv2.x*(lado>.5?vS.z:vS.x)*3.;c=mix(c,uNeon,step(.55,fract(u))*step(vP.y,.45)*.5*(1.-smoothstep(.2,.7,fwidth(u))));
        float jy=vL.y*vS.y*2.5,j=step(.6,fract(jy))*step(.3,fract(u*.7))*step(.62,acaso(vec2(floor(jy),floor(u*.7)+vA.y*50.)));
        c=mix(c,uNeon,j*.85*step(1.8,vS.y)*(1.-smoothstep(.2,.7,fwidth(jy))));}}
    if(vA.x>2.5)c=mix(uClaro,uFundo,vA.w*.45);
    vec2 e=min(vUv2,1.-vUv2)/max(fwidth(vUv2),1e-5);float borda=1.-smoothstep(.6,1.6,min(e.x,e.y));
    c=mix(c,uNeon,borda*.6*(1.-smoothstep(.02,.16,max(fwidth(vUv2.x),fwidth(vUv2.y)))));
    c=mix(c,mix(uFundo*(1.+topo*1.6),uNeon,borda*.85),uLinha);
    gl_FragColor=vec4(acabar(c,vP),1.);}`, { side: T.DoubleSide });
  const malha = new T.InstancedMesh(g, mat, caixas.length), M = new T.Matrix4();
  caixas.forEach((c, i) => { const [x, y, z, sx, sy, sz] = c.m; M.makeScale(sx, sy, sz).setPosition(x, y, z); malha.setMatrixAt(i, M); a.set(c.a, i * 4); });
  g.setAttribute('a', new T.InstancedBufferAttribute(a, 4)); malha.frustumCulled = false; cena.add(malha);
}
/* piso translúcido sobre os reflexos */
{
  const g = new T.PlaneGeometry(56, 136, 28, 68).rotateX(-Math.PI / 2).translate(0, 0, -46);
  const m = new T.Mesh(g, material(`varying vec3 vP,vO;void main(){vec3 p=position;vO=p;p=dobrar(p);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `varying vec3 vP,vO;void main(){vec2 q=vO.xz/2.,d=fwidth(q),b=.5-abs(fract(q)-.5);float l=1.-min(smoothstep(0.,d.x*1.5+.012,b.x),smoothstep(0.,d.y*1.5+.012,b.y));
    float som=1.-clamp(max(d.x,d.y)*2.,0.,1.);vec3 c=mix(mix(uTinta,uFace,.16),uNeon,l*som*.3);c=mix(c,mix(uFundo,uNeon,l*som*.25),uLinha);
    gl_FragColor=vec4(acabar(c,vP),mix(.74,1.,uLinha));}`, { transparent: true }));
  m.frustumCulled = false; m.renderOrder = 1; cena.add(m);
}

/* ---------- fitas e cabos com pulsos de dados ---------- */
// cada vértice guarda c = (comprimento, semente, tipo)
const VFIO = `attribute vec3 c;varying vec3 vC,vP;void main(){vC=c;vec4 p=modelMatrix*vec4(position,1.);p.xyz=dobrar(p.xyz);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
const FFIO = `varying vec3 vC,vP;void main(){float f=fract((vC.x-uT*(9.+vC.y*16.))/(24.+vC.y*30.)+vC.y*7.);
  float p=smoothstep(.8,.99,f)*step(f,.995);vec3 b=vC.z<.5?mix(uFace,uNeon,.28):vC.z<1.5?uNeon*.75:vC.z<2.5?uNeon*.6:uFace;
  vec3 q=uClaro;
  vec3 c=mix(b,q,p);c=mix(c,mix(uNeon*.5,uClaro,p),uLinha);gl_FragColor=vec4(acabar(c,vP),1.);}`;
const juntar = lista => {
  const pos = [], c = [], idx = [];
  for (const g of lista) { const o = pos.length / 3; pos.push(...g.pos); c.push(...g.c); for (const i of g.idx) idx.push(i + o); }
  const b = new T.BufferGeometry();
  b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.setAttribute('c', new T.Float32BufferAttribute(c, 3)); b.setIndex(idx);
  return b;
};
const tubo = (curva, raio, tipo, seg = 28) => {
  const g = new T.TubeGeometry(curva, seg, raio, 5), s = acaso(), L = curva.getLength(), c = [];
  for (let i = 0; i <= seg; i++) for (let j = 0; j <= 5; j++) c.push(i / seg * L, s, tipo);
  return { pos: [...g.attributes.position.array], c, idx: [...g.index.array] };
};
const V = (x, y, z) => new T.Vector3(x, y, z), matFio = material(VFIO, FFIO, { side: T.DoubleSide });
{
  const cabos = [];
  for (let i = 0; i < 46; i++) {
    const l = acaso() < .5 ? -1 : 1, z = entre(8, -108), dz = entre(2, 9) * (acaso() < .5 ? -1 : 1), cruza = acaso() < .3;
    const a = V(l * 2.9, 8.5, z), b = cruza ? V(-l * 2.9, 8.5, z + dz) : V(l * entre(4.3, 5.4), 7, z + dz);
    const q = entre(cruza ? .6 : 1.2, cruza ? 1.7 : 3);
    cabos.push(tubo(new T.CubicBezierCurve3(a, V(a.x, a.y - q, a.z + dz * .2), V(b.x * .96, b.y - (cruza ? q : -.5), b.z - dz * .2), b), entre(.035, .075), acaso() < .5 ? 2 : 3));
  }
  const m = new T.Mesh(juntar(cabos), matFio); m.frustumCulled = false; cena.add(m);

  const trilha = (pts, larg) => {
    const pos = [], c = [], idx = [], s = acaso(); let L = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x, z] = pts[i], [X, Z] = pts[i + 1], d = Math.hypot(X - x, Z - z) || 1, n = Math.max(1, Math.ceil(d / 5)), px = -(Z - z) / d * larg, pz = (X - x) / d * larg, o = pos.length / 3;
      for (let k = 0; k <= n; k++) { const u = k / n, a = x + (X - x) * u, b = z + (Z - z) * u; pos.push(a + px, -.05, b + pz, a - px, -.05, b - pz); c.push(L + d * u, s, 0, L + d * u, s, 0); if (k < n) { const w = o + k * 2; idx.push(w, w + 1, w + 2, w + 1, w + 3, w + 2); } }
      L += d;
    }
    return { pos, c, idx };
  };
  const fitas = [];
  for (let i = 0; i < 15; i++) { const x = -4.9 + i * .7, z = entre(-165, -200), j = (i - 7) * .16; fitas.push(trilha([[x, -140], [x, z], [x + j, z - Math.abs(j)], [x + j, -257]], .1)); }
  chips.forEach(([x, z]) => { if (acaso() < .55) return; const l = Math.sign(x), f = l * entre(5.2, 6.4), k = Math.min(Math.abs(x - f), entre(2, 9)); fitas.push(trilha([[x, z], [f + l * k, z], [f, z - k], [f, Math.max(-257, z - k - entre(5, 30))]], .09)); });
  const p = new T.Mesh(juntar(fitas), matFio); p.frustumCulled = false; cena.add(p);
}

/* ---------- globo ---------- */
const globo = new T.Group(), RAIO = 34; globo.position.set(0, 0, -480); cena.add(globo);
const naEsfera = (lat, lon, r = RAIO) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return V(Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r); };
{
  const esfera = new T.Mesh(new T.SphereGeometry(RAIO - .3, 64, 40), material(
    `varying vec3 vN,vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);p.xyz=dobrar(p.xyz);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    `varying vec3 vN,vP;void main(){float l=dot(vN,normalize(vec3(-.5,.6,.62)));vec3 c=mix(uTinta,uFace*.55,smoothstep(-.25,.95,l));float b=1.-max(dot(vN,normalize(cameraPosition-vP)),0.);c+=uNeon*pow(b,3.5)*.7;gl_FragColor=vec4(acabar(mix(c,uFundo*1.4,uLinha),vP),1.);}`));
  const pos = []; let i = 0; const N = 11000;
  for (const d of TERRA.split(' ')) { i += parseInt(d, 36); pos.push(...naEsfera(Math.asin(1 - 2 * (i + .5) / N) * 180 / Math.PI, (i * 137.50776405) % 360 - 180)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const pontos = new T.Points(g, material(
    `varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);p.xyz=dobrar(p.xyz);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;gl_PointSize=max(1.5,.62*uTam/gl_Position.w);}`,
    `varying vec3 vP;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(acabar(uClaro,vP),1.);}`));
  const br = [-15.8, -47.9], arcos = [[38.7, -9.1], [40.7, -74], [51.5, 0], [35.7, 139.7], [-33.9, 18.4], [19.4, -99.1], [28.6, 77.2], [-33.9, 151.2], [52.5, 13.4], [37.8, -122.4], [6.5, 3.4], [-34.6, -58.4]].map(c => {
    const a = naEsfera(...br), b = naEsfera(...c), d = a.distanceTo(b), h = RAIO + d * .32, pts = [];
    const ang = a.angleTo(b), A = a.clone().normalize(), B = b.clone().normalize();
    for (let k = 0; k <= 30; k++) { const u = k / 30, w = A.clone().multiplyScalar(Math.sin((1 - u) * ang)).add(B.clone().multiplyScalar(Math.sin(u * ang))).divideScalar(Math.sin(ang)); pts.push(w.multiplyScalar(RAIO + (h - RAIO) * Math.sin(Math.PI * u))); }
    return tubo(new T.CatmullRomCurve3(pts), .17, 1, 60);
  });
  globo.add(esfera, pontos, new T.Mesh(juntar(arcos), matFio));
  globo.traverse(o => o.frustumCulled = false);
}

/* ---------- chuva de código: colunas de letras que caem em volta da câmera ---------- */
{
  const SINAIS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜ0123456789<>{}=+*:;$#', L = 64;
  const tela = document.createElement('canvas'); tela.width = tela.height = 512;
  const letras = new T.CanvasTexture(tela); letras.flipY = false; U.uLetras.value = letras;
  const desenhar = () => { const x = tela.getContext('2d'); x.clearRect(0, 0, 512, 512); x.font = '52px DotGothic16,"IBM Plex Mono",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 7; x.lineJoin = 'round';
    for (let i = 0; i < L; i++) { x.save(); x.translate(i % 8 * 64 + 32, (i >> 3) * 64 + 34); if (i < 44) x.scale(-1, 1); x.strokeText(SINAIS[i % SINAIS.length], 0, 0); x.fillText(SINAIS[i % SINAIS.length], 0, 0); x.restore(); } letras.needsUpdate = true; };
  desenhar(); document.fonts.load('52px DotGothic16', SINAIS).then(desenhar, () => {});
  const COL = innerWidth < 760 ? 170 : 300, TAM = 18, p = [], s = [];
  for (let i = 0; i < COL; i++) { const x = acaso() * 52, y = acaso() * 40, z = acaso() * 52, v = acaso(); for (let k = 0; k < TAM; k++) { p.push(x, y, z); s.push(k, v); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('s', new T.Float32BufferAttribute(s, 2));
  const m = new T.Points(g, material(`attribute vec2 s;varying float vA,vI,vK;void main(){float passo=.62,v=3.+s.y*6.;
    vec3 q=position;q.xz=mod(q.xz-cameraPosition.xz+26.,52.)-26.+cameraPosition.xz;
    float cabeca=mod(position.y-uT*v-cameraPosition.y+20.,40.)-20.+cameraPosition.y;q.y=floor(cabeca/passo)*passo+s.x*passo;
    vec4 w=viewMatrix*vec4(q,1.);float d=length(w.xyz);vK=s.x;vA=pow(1.-s.x/18.,1.4)*smoothstep(4.,9.,d)*smoothstep(26.,15.,d)*(1.-uLinha);
    vI=floor(acaso(vec2(floor(q.y/passo)*.17+s.y,floor(uT*(1.+s.y*3.)+s.x*.37)*.031))*63.99);
    gl_Position=projectionMatrix*w;gl_PointSize=min(44.,.66*uTam/-w.z);if(vA<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
  `uniform sampler2D uLetras;uniform vec3 uChuva,uSombra;varying float vA,vI,vK;void main(){vec2 c=vec2(mod(vI,8.),floor(vI/8.));vec4 l=texture2D(uLetras,(c+gl_PointCoord)/8.);float a=l.a;
    if(a<.05)discard;gl_FragColor=vec4(mix(uSombra,vK<.5?uClaro:uChuva,l.r),min(1.,a*vA*mix(.6,1.7,l.r)));}`, { transparent: true, depthWrite: false }));
  m.frustumCulled = false; m.renderOrder = 2; cena.add(m);
}

/* ---------- caminho da câmera ---------- */
// a cor de cada trecho: fundo e face pintam o cenário, neon e claro pintam luzes, linhas e a chuva de código
const TOM = {
  amarelo: { fundo: cor(0xffc815), tinta: cor(0x442600), face: cor(0xffd21f), chuva: cor(0xffe226), neon: cor(0xffe45c), claro: cor(0xfffbe3), nevoa: .0165, linha: 0 },
  verde: { fundo: cor(0x0c9a43), tinta: cor(0x03210e), face: cor(0x0c9a43), chuva: cor(0x4dff85), neon: cor(0x7dffa6), claro: cor(0xf0fff4), nevoa: .0080, linha: 0 },
  preto: { fundo: cor(0x0e0f13), tinta: cor(0x0e0f13), face: cor(0x0e0f13), chuva: cor(0xffffff), neon: cor(0xffffff), claro: cor(0xffffff), nevoa: .0023, linha: 1 },
  azul: { fundo: cor(0x1f3ff2), tinta: cor(0x050d3d), face: cor(0x1f3ff2), chuva: cor(0x86c5ff), neon: cor(0x9db8ff), claro: cor(0xffffff), nevoa: .0028, linha: 0 },
};
for (const n in TOM) { TOM[n].nome = n; TOM[n].sombra = n === 'amarelo' ? cor(0x2a1700) : TOM[n].tinta; }
const proj = document.querySelectorAll('#lista-sistema .etapa,#lista-projetos .etapa'), traj = document.querySelectorAll('#lista-trajetoria .marco'), com = document.querySelectorAll('#pagina-comercio>*');
// [elemento, fração da altura no centro da tela, posição, olhar, tom, (posição e olhar em tela estreita)]
const CAMINHO_CASA = [
  [$('inicio'), .5, [0, 2.6, 13], [0, 4.1, -30], 'amarelo'],
  [document.querySelector('.abre'), .5, [0, 5.6, -8], [0, 3.4, -50], 'amarelo'],
  ...[...proj].map((e, i) => { const l = i % 2 ? 1 : -1, z = -24 - i * 63 / Math.max(1, proj.length - 1); return [e, .5, [l * -1.6, 3 + i * .5, z], [l * (innerWidth < 760 ? 1 : 9), 3.2, z - 22], 'amarelo']; }),
  [$('linguagens'), -.42, [0, 4, -108], [0, 3, -160], 'amarelo'],
  [$('linguagens'), 0, [0, 26, -136], [-12, 0, -190], 'verde'],
  [$('linguagens'), .95, [16, 30, -150], [-14, 0, -214], 'verde'],
  [$('trajetoria'), 0, [0, 9, -152], [0, 3, -200], 'verde'],
  ...[...traj].map((e, i) => [e, .5, [(i % 2 ? 1 : -1) * 1.5, 3.4, -166 - i * 40 / Math.max(1, traj.length - 1)], [(i % 2 ? 5 : 8), 2.6, -209 - i * 36 / Math.max(1, traj.length - 1)], 'verde']),
  [$('comercio'), .5, [-22, 21, -226], [16, 0, -184], 'verde'],
  [$('dentro'), -.45, [40, 46, -262], [0, 0, -190], 'verde'],
  [$('dentro'), .35, [92, 88, 40], [-48, 0, -96], 'preto', [120, 150, 90], [0, -34, -120]],
  [$('dentro'), .97, [84, 78, 10], [-44, 0, -114], 'preto', [110, 130, 60], [0, -30, -130]],
  [$('contato'), -.55, [10, 40, -300], [0, 0, -470], 'preto'],
  [$('contato'), .5, [-6, 8, -384], [-35, 0, -480], 'azul', [0, 6, -300], [0, -40, -480]],
];
// página do comércio: sobrevoa a cidade de circuitos e termina no globo
const CAMINHO_COMERCIO = [
  [[0, 20, -132], [-16, 0, -196], 'verde'], [[-26, 30, -150], [8, 0, -205], 'verde'], [[-4, 7, -160], [-22, 3, -205], 'verde'], [[2, 6, -182], [-16, 4, -226], 'verde'],
  [[14, 17, -208], [-14, 0, -262], 'verde'], [[34, 34, -236], [-8, 0, -190], 'verde'], [[30, 44, -300], [0, 0, -440], 'verde'], [[4, 14, -388], [-32, 0, -480], 'azul', [0, 6, -300], [0, -30, -480]],
  [[24, 18, -396], [-14, 0, -480], 'azul', [0, 6, -300], [0, -30, -480]], [[-6, 8, -384], [-35, 0, -480], 'azul', [0, 6, -300], [0, -40, -480]],
].map((c, i) => [com[i], .5, ...c]);
let chaves = [], alturaDoc = 0;
const medir = () => {
  const w = innerWidth, h = innerHeight; alturaDoc = document.documentElement.scrollHeight;
  const estreito = w / h < .8;
  cam.userData.fov = estreito ? 66 : 52;
  R.setPixelRatio(dpr); R.setSize(w, R.domElement.clientHeight || h, false); cam.aspect = w / (R.domElement.clientHeight || h);
  let ant = -1;
  chaves = ($('casa').hidden ? CAMINHO_COMERCIO : CAMINHO_CASA).map(([e, f, p, o, t, pe, oe]) => { const b = e.getBoundingClientRect(); let y = b.top + scrollY + b.height * f - h / 2; y = Math.max(ant + 1, Math.min(y, alturaDoc - h)); ant = y; return { y, p: V(...(estreito && pe || p)), o: V(...(estreito && oe || o)), t: TOM[t] }; });
};
const curva = (k, a, b, c, d, u) => { const u2 = u * u, u3 = u2 * u; const f = (p, q, r, s) => .5 * (2 * q + (r - p) * u + (2 * p - 5 * q + 4 * r - s) * u2 + (3 * q - p - 3 * r + s) * u3); return k.set(f(a.x, b.x, c.x, d.x), f(a.y, b.y, c.y, d.y), f(a.z, b.z, c.z, d.z)); };
const pos = V(0, 0, 0), olho = V(0, 0, 0);
const ARGILA = cor(0xc9d0e6);
let solido = false, linhaExtra = 0;
const situar = y => {
  let i = 0; while (i < chaves.length - 2 && y > chaves[i + 1].y) i++;
  const a = chaves[i], b = chaves[i + 1], z = chaves[i - 1] || a, d = chaves[i + 2] || b, u = Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y)));
  curva(pos, z.p, a.p, b.p, d.p, u); curva(olho, z.o, a.o, b.o, d.o, u);
  const s = T.MathUtils.smoothstep(u, .15, .85);
  U.uFundo.value.lerpColors(a.t.fundo, b.t.fundo, s); U.uTinta.value.lerpColors(a.t.tinta, b.t.tinta, s); U.uFace.value.lerpColors(a.t.face, b.t.face, s); U.uNeon.value.lerpColors(a.t.neon, b.t.neon, s); U.uChuva.value.lerpColors(a.t.chuva, b.t.chuva, s); U.uSombra.value.lerpColors(a.t.sombra, b.t.sombra, s); U.uClaro.value.lerpColors(a.t.claro, b.t.claro, s);
  const tom = (s < .5 ? a : b).t.nome; if (document.documentElement.dataset.tom !== tom) document.documentElement.dataset.tom = tom; // menu e mouse seguem a cor do trecho
  U.uTinta.value.lerp(ARGILA, linhaExtra * T.MathUtils.lerp(a.t.linha, b.t.linha, s)); // maquete sólida: cor clara
  U.uNevoa.value = Math.exp(T.MathUtils.lerp(Math.log(a.t.nevoa), Math.log(b.t.nevoa), s));
  U.uLinha.value = T.MathUtils.lerp(a.t.linha, b.t.linha, s) * (1 - linhaExtra);
};

/* ---------- interação ---------- */
let dpr = Math.min(devicePixelRatio || 1, 1.75), mx = 0, my = 0, px = 0, py = 0, pausado = calmo, sujo = true;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
addEventListener('click', e => { if (pausado || e.target.closest('a,button,textarea,label,.editor')) return;
  const d = V(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / R.domElement.clientHeight * 2, .5).unproject(cam).sub(cam.position).normalize();
  const o = cam.position.clone().addScaledVector(d, 14); U.uPulso.value.set(o.x, o.y, o.z, 0); });
const linhas = [...document.querySelectorAll('#lista-linguagens li')]; let sobre = -1;
linhas.forEach((l, i) => { l.addEventListener('pointerenter', () => sobre = i); l.addEventListener('pointerleave', () => sobre = -1); });

/* editor ao vivo */
const PRONTOS = { 'Normal': 'return p;', 'Onda': 'p.y += sin(p.z * 0.06 + t) * 9.0;\nreturn p;',
  'Torção': 'float a = p.z * 0.012 * sin(t * 0.5);\nfloat x = p.x;\np.x = x * cos(a) - p.y * sin(a);\np.y = x * sin(a) + p.y * cos(a);\nreturn p;',
  'Planeta': 'vec2 d = p.xz - vec2(0.0, -130.0);\np.y -= dot(d, d) * 0.003;\nreturn p;',
  'Explosão': 'float k = 0.5 + 0.5 * sin(t);\nvec3 c = floor(p / 9.0) * 9.0;\nreturn p + sin(c * 1.7) * 9.0 * k;' };
const codigo = $('codigo'), aviso = $('aviso'), modelos = $('modelos');
codigo.value = corpo;
const testar = texto => {
  if (/\b(for|while|do)\b|#/.test(texto)) return 'Laços e diretivas não são aceitos aqui, para não travar a placa de vídeo.';
  const gl = R.getContext(), s = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(s, `#version 300 es\nprecision highp float;uniform float uT;\nvec3 mundo(vec3 p,float t){\n${texto}\n}\nvoid main(){gl_Position=vec4(mundo(vec3(uT),uT),1.);}`);
  gl.compileShader(s); const ok = gl.getShaderParameter(s, gl.COMPILE_STATUS), log = gl.getShaderInfoLog(s) || ''; gl.deleteShader(s);
  if (ok) return '';
  const m = log.match(/ERROR: \d+:(\d+): (.*)/); return m ? `Linha ${Math.min(Math.max(1, m[1] - 3), texto.split('\n').length)}: ${m[2]}` : 'O código não compilou.';
};
const aplicar = () => {
  const texto = codigo.value, erro = testar(texto);
  aviso.classList.toggle('erro', !!erro);
  aviso.textContent = erro || (texto.trim() === 'return p;' ? 'Escreva GLSL aqui ou escolha um exemplo abaixo.' : 'Compilado. O mundo todo já está usando esta função.');
  [...modelos.children].forEach(b => b.setAttribute('aria-pressed', PRONTOS[b.textContent] === texto));
  if (erro || texto === corpo) return;
  corpo = texto; U.uForca.value = pausado ? 1 : 0;
  for (const m of materiais) { m.vertexShader = vertice(m.userData.v); m.needsUpdate = true; }
  sujo = true;
};
let espera; codigo.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(aplicar, 350); });
for (const n in PRONTOS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { codigo.value = PRONTOS[n]; aplicar(); }; modelos.append(b); }
aplicar();
$('solido').onclick = e => { solido = !solido; e.target.setAttribute('aria-pressed', solido); };
const btPausa = $('pausa'); btPausa.setAttribute('aria-pressed', pausado);
btPausa.onclick = () => { pausado = !pausado; btPausa.setAttribute('aria-pressed', pausado); };

/* ---------- quadro a quadro ---------- */
const placas = [...document.querySelectorAll('.placa')], titulo = document.querySelector('h1');
const FMT = new Intl.NumberFormat('pt-BR');
let y = scrollY, antes = performance.now(), quadros = 0, soma = 0, lentos = 0, vel = 0, dedo = 0;
const textos = () => {
  const h = innerHeight;
  if (!calmo) {
    placas.forEach((p, i) => { const b = p.parentElement.getBoundingClientRect(); if (b.bottom < -h || b.top > h * 2) return;
      const d = Math.max(-1, Math.min(1, (b.top + b.height / 2 - h / 2) / h)), l = i % 2 ? 1 : -1; p.style.transform = `rotateY(${l * d * 26}deg) rotateX(${d * -8}deg) translateZ(${-Math.abs(d) * 160}px)`; });
    if (scrollY < h * 1.2) titulo.style.fontStretch = 125 - 63 * Math.min(1, scrollY / (h * .8)) + '%';
  }
  let vivo = sobre;
  if (vivo < 0) { const meio = h / 2; linhas.forEach((l, i) => { const b = l.getBoundingClientRect(); if (b.top < meio && b.bottom + 10 > meio) vivo = i; }); }
  linhas.forEach((l, i) => l.classList.toggle('vivo', i === vivo));
  return vivo;
};
const quadro = agora => {
  requestAnimationFrame(quadro);
  const ms = agora - antes, dt = Math.min(.05, ms / 1000); antes = agora;
  if (document.documentElement.scrollHeight !== alturaDoc) medir();
  const k = calmo || pausado ? 1 : 1 - Math.exp(-dt * 5.5), y0 = y;
  y += (scrollY - y) * k; vel += ((y - y0) / Math.max(dt, .001) / innerHeight - vel) * .12;
  if (!pausado) U.uT.value += dt;
  U.uForca.value = Math.min(1, U.uForca.value + dt * 1.4); U.uPulso.value.w += dt;
  linhaExtra += ((solido ? 1 : 0) - linhaExtra) * (pausado ? 1 : 1 - Math.exp(-dt * 6));
  px += (mx - px) * (1 - Math.exp(-dt * 4)); py += (my - py) * (1 - Math.exp(-dt * 4));
  situar(y);
  const vivo = textos(), F = U.uFoco.value; ['x', 'y', 'z', 'w'].forEach((c, i) => F[c] += ((i === vivo ? 1 : 0) - F[c]) * (pausado ? 1 : 1 - Math.exp(-dt * 5)));
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(olho);
  if (!pausado) { cam.rotateY(-px * .07); cam.rotateX(-py * .045); cam.rotateZ(Math.max(-.05, Math.min(.05, vel * .012 * Math.sign(px || 1)))); }
  cam.fov = cam.userData.fov + (pausado ? 0 : Math.min(16, Math.abs(vel) * 5)); cam.updateProjectionMatrix();
  U.uTam.value = R.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360));
  globo.rotation.set(.12, .75 + Math.sin(U.uT.value * .12) * .35, 0);
  R.setClearColor(U.uFundo.value); R.render(cena, cam);
  quadros++; soma += ms;
  if (soma > 700) {
    const fps = 1000 * quadros / soma; $('m-fps').textContent = Math.round(fps); $('m-tri').textContent = FMT.format(R.info.render.triangles); $('m-cham').textContent = R.info.render.calls;
    // máquina lenta: diminui a resolução do cenário aos poucos
    lentos = fps < 40 ? lentos + 1 : 0; if (lentos > 1 && dpr > .6) { dpr *= .8; lentos = 0; medir(); }
    quadros = soma = 0;
  }
};
addEventListener('resize', medir); addEventListener('trocou', () => { medir(); y = scrollY; vel = 0; }); medir(); requestAnimationFrame(quadro);
}
}
