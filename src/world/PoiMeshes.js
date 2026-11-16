// Recognizable landmark exterior accents made from original procedural geometry.
// Game collision and enterable shells come from World, not these roof/field details.
import * as THREE from 'three';
export function createPoiMeshes({scene,mapData}) {
  const root=new THREE.Group();root.name='Bentonville landmark exteriors';scene.add(root);
  const materials=new Map();
  const material=(color)=> {if(!materials.has(color)) materials.set(color,new THREE.MeshStandardMaterial({color,roughness:0.85,side:THREE.DoubleSide}));return materials.get(color);};
  function box(g,x,y,z,w,h,d,color) {const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));mesh.position.set(x,y,z);g.add(mesh);return mesh;}
  function label(g,text,x,y,z,color='#fff6dc') {
    // The label is an external landmark wayfinding sign, never a fake building facade.
    if(typeof document==='undefined') return box(g,x,y,z,16,3,0.2,color);
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=128;const c=canvas.getContext('2d');
    c.fillStyle='#15103a';c.fillRect(0,0,1024,128);c.fillStyle=color;c.font='bold 54px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,512,64,990);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(36,4.5),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));mesh.position.set(x,y,z);g.add(mesh);return mesh;
  }
  function field(g,x,z,color) {
    box(g,x,0.035,z,64,0.05,108,color);
    for(let i=-5;i<=5;i++) box(g,x,0.07,z+i*9,60,0.02,0.18,'#f6f2db');
    box(g,x-30,0.075,z,0.2,0.02,100,'#fff6dc');box(g,x+30,0.075,z,0.2,0.02,100,'#fff6dc');
    for(const end of [-1,1]) {box(g,x,6,z+end*53,0.2,12,0.2,'#f9db47');box(g,x,9,z+end*53,10,0.25,0.25,'#f9db47');
      for(const side of [-1,1]) box(g,x+side*5,11,z+end*53,0.2,4,0.2,'#f9db47');}
    for(let i=0;i<4;i++) box(g,x-42-i*2,0.4+i*0.5,z,2,0.8,70,'#9cabb3');
  }
  for(const p of mapData.poiProfiles || []) {
    const g=new THREE.Group();g.name=p.key;g.position.set(p.x,0,p.z);root.add(g);
    if(p.type==='school') {
      // School colors, low academic wings, roof fascia and athletic grounds;
      // layouts below are gameplay inventions, not real campus/interior plans.
      for(const [x,z,w,d,h] of p.buildings) {
        box(g,x,h+0.2,z,w+0.6,0.5,d+0.6,p.color);
        box(g,x,h-0.7,z+d/2+0.12,w,0.8,0.16,p.color);
        for(let k=-2;k<=2;k++) box(g,x+k*(w/6),h-2,z+d/2+0.18,2.8,1.4,0.12,'#a4c6d2');
      }
      field(g,...p.field,'#467f47');label(g,p.name,-70,11,36,p.color==='#bc8d23'?'#ffe36b':'#cbdffc');
    } else if(p.type==='square') {
      box(g,0,0.04,0,45,0.08,45,'#c8beaa');box(g,0,0.1,0,28,0.12,28,'#6e9d53');
      const fountain=new THREE.Mesh(new THREE.CylinderGeometry(4.5,5,0.6,24),material('#c7c2b6'));fountain.position.set(0,0.4,0);g.add(fountain);
      const water=new THREE.Mesh(new THREE.CylinderGeometry(4,4,0.12,24),material('#78bccc'));water.position.set(0,0.75,0);g.add(water);
      box(g,0,1.5,0,1,2,1,'#dfd9c5');label(g,'BENTONVILLE SQUARE',0,7,32);
    } else if(p.type==='museum') {
      // Copper-toned curved roof ribs echo the pavilion/bridge language.
      for(const offset of [-60,0,60]) {
        const positions=[],indices=[];
        for(let i=0;i<=16;i++) {const angle=i/16*Math.PI;for(const z of [-35,35]) positions.push(offset+Math.cos(angle)*18,10+Math.sin(angle)*7,z);}
        for(let i=0;i<16;i++){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}
        const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
        g.add(new THREE.Mesh(geometry,material('#987958')));
        for(let i=-3;i<=3;i++) {const rib=new THREE.Mesh(new THREE.TorusGeometry(18,0.18,6,24,Math.PI),material('#d9cbb7'));rib.scale.y=7/18;rib.position.set(offset,10,i*10);g.add(rib);}
      }
      label(g,'CRYSTAL BRIDGES',0,20,75);
    } else if(p.type==='office') {
      // Campus wayfinding, rooftop solar bands and walking-plaza visual identity.
      label(g,'WALMART HOME OFFICE',0,10,0,'#ffc21f');
      for(let i=0;i<6;i++) {const a=i*Math.PI/3;box(g,Math.cos(a)*10,15+Math.sin(a)*10,0,1.8,5,0.5,'#ffc21f').rotation.z=-a;}
      for(let i=0;i<4;i++) box(g,-75+i*36,0.08,60,25,0.08,4,'#d0bca0');
    } else if(p.type==='park') {
      field(g,-80,30,'#4c915c');
      for(const [x,z] of [[60,-70],[100,-70],[60,0],[100,0]]) {box(g,x,0.04,z,30,0.05,18,'#508b87');box(g,x,0.08,z,0.2,0.02,18,'#e9e4d7');}
      const diamond=new THREE.Mesh(new THREE.CircleGeometry(20,4),material('#c69b72'));diamond.rotation.x=-Math.PI/2;diamond.rotation.z=Math.PI/4;diamond.position.set(90,0.05,100);g.add(diamond);
      label(g,'MEMORIAL PARK',0,7,-130);
    }
  }
  return {root,update(position,distance=1800){for(const g of root.children) g.visible=Math.hypot(g.position.x-position.x,g.position.z-position.z)<distance+500;},dispose(){const owned=new Set(materials.values());root.traverse(o=>{o.geometry?.dispose();if(o.material?.map)o.material.map.dispose();if(o.material&&!owned.has(o.material))o.material.dispose();});for(const m of owned)m.dispose();scene.remove(root);}};
}
