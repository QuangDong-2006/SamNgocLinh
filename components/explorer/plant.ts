import {
  BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute,
  Group, Mesh, MeshStandardMaterial, Vector3,
} from "three";

// One unit corresponds approximately to a decimetre in this specimen.
const V = (x=0, y=0, z=0) => new Vector3(x, y, z);
const up = V(0, 1), TAU = Math.PI * 2;
const { sin, cos, pow, PI, abs } = Math;
const tint = (hex: string) => new Color(hex);
const polar = (angle:number) => V(cos(angle), 0, sin(angle));
const offset = (v:Vector3, x:number, y:number, z:number) => v.clone().add(V(x,y,z));
const smooth = (t:number) => t * t * (3 - 2 * t);
const interpolate = (values:number[], t:number) => {
  const index = t * (values.length - 1), i = Math.min(values.length - 2, Math.floor(index));
  return values[i] + (values[i+1]-values[i]) * smooth(index-i);
};

/** Batch every surface belonging to an organ in one indexed mesh. */
class Tissue {
  pos:number[] = [];
  colors:number[] = [];
  faces:number[] = [];
  constructor(readonly compact:boolean) {}
  grid(rows:number, cols:number, closed:boolean, sample:(t:number, u:number) => [Vector3,Color]) {
    const start = this.pos.length / 3;
    // Keep the same sample stream in both LODs so all branches and annotations
    // stay in place. Preserve serrations along the open leaflet margins.
    const rowStride=this.compact && closed && rows>=8 ? 2 : 1;
    const colStride=this.compact && cols>=10 && (closed || cols%2===0) ? 2 : 1;
    const step = Math.ceil(cols/colStride) + (closed ? 0 : 1);
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c < cols+(closed ? 0 : 1); c++) {
        const [p, color] = sample(r/rows, c/cols);
        if ((r<rows && r%rowStride) || c%colStride) continue;
        this.pos.push(p.x, p.y, p.z);
        this.colors.push(color.r, color.g, color.b);
        if (r && (closed || c < cols)) {
          const prev = start + (Math.ceil(r/rowStride)-1)*step;
          const a = prev+c/colStride;
          const b = prev+(c/colStride+1)%step;
          this.faces.push(a,b,a+step, a+step,b,b+step);
        }
      }
    }
  }

  branch(path:Vector3[], radii:number[], color:Color, endColor=color, n=12, segments=7,
    profile?:(t:number, a:number) => [number,number]) {
    const curve = new CatmullRomCurve3(path);
    // Parallel-transported frames keep curved roots and stems from twisting.
    const frames = curve.computeFrenetFrames(n,false);
    const points = curve.getSpacedPoints(n);
    this.grid(n,segments,true,(t,u) => {
      const i = Math.round(t*n), a = u * TAU;
      const [size,light] = profile ? profile(t,a) : [1,1];
      const r = interpolate(radii,t) * size;
      const p = points[i].clone().addScaledVector(frames.normals[i],cos(a)*r)
        .addScaledVector(frames.binormals[i],sin(a)*r);
      return [p,color.clone().lerp(endColor,t).multiplyScalar(light)];
    });
  }

  ellipsoid(center:Vector3, radius:Vector3, color:Color, n=7, cols=10, axis=up,
    profile?:(t:number, a:number) => [number,number]) {
    const xaxis = V(0,0,1).cross(axis);
    if (xaxis.lengthSq() < .0001) xaxis.copy(V(1));
    xaxis.normalize();
    const zaxis = axis.clone().cross(xaxis);
    this.grid(n,cols,true,(t,u) => {
      const a = TAU*u, v = PI*(t-.5);
      const [size,light] = profile ? profile(t,a) : [1,1];
      const p = center.clone().addScaledVector(axis,sin(v)*radius.y)
        .addScaledVector(xaxis,cos(v)*cos(a)*radius.x*size)
        .addScaledVector(zaxis,cos(v)*sin(a)*radius.z*size);
      return [p,color.clone().multiplyScalar(light)];
    });
  }

  object(name:string, part:string, roughness:number) {
    const geo = new BufferGeometry();
    geo.setAttribute("position",new Float32BufferAttribute(this.pos,3));
    geo.setAttribute("color",new Float32BufferAttribute(this.colors,3));
    geo.setIndex(this.faces);
    geo.computeVertexNormals();
    const mat = new MeshStandardMaterial({vertexColors:true, side:DoubleSide, roughness});
    const mesh = new Mesh(geo,mat);
    mesh.name = name;
    mesh.userData.part = part;
    return mesh;
  }
}

export function createSpecimen(compact=false) {
  let seed = 24101973;
  const rand = () => (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const jitter = (s:number) => (rand()-.5)*s*2;
  const tissue=()=>new Tissue(compact);
  const stem=tissue(), leaf=tissue(), umbel=tissue(), fruit=tissue(), flower=tissue();
  const rhizome=tissue(), root=tissue(), soil=tissue();
  const base = V(.08,-.62,-.01), apex = V(0,1.10,0), crown = V(.09,2.03,-.1);
  const stemGreen = tint("#61772f"), lightGreen = tint("#94ad48"), petiole = tint("#718534");
  stem.branch([base,V(.065,-.46),V(-.048,.38,-.045),apex],
    [.09,.048,.042,.037,.036,.047],tint("#794331"),stemGreen,40,14,
    (t,a)=>[1+.045*cos(9*a+t), .9+.1*cos(9*a+t)]);
  stem.ellipsoid(apex,V(.055,.057,.06),stemGreen);
  stem.branch([apex,V(-.02,1.61,-.03),crown],[.027,.022,.016],stemGreen,lightGreen,14);

  function leaflet(start:Vector3, direction:number, length:number, width:number,
    slope:number, twist:number, bend:number, hue:number) {
    const along = polar(direction), across = polar(direction+PI/2);
    const teeth = Math.round(13+length*9);
    // Serrations, asymmetric taper, slightly undulating edges and arched mid-ribs.
    const blade = (t:number, u:number) => {
      const tooth = t*teeth % 1;
      const toothFactor = 1 - .055*(1-abs(2*tooth-1));
      const span = width * pow(Math.max(.00001,sin(t*PI)),.76) * (1.21-.43*t) * (1+.035*sin(8*t+u));
      const side = u * span * (1-(1-toothFactor)*pow(abs(u),3));
      const x = t*length + .017*sin(PI*t)*tooth*pow(abs(u),3);
      const p = start.clone().addScaledVector(along,x)
        .addScaledVector(across,side*cos(twist*t)+bend*sin(t*PI));
      p.y += length * (t*slope+.205*sin(PI*t)) + side*sin(twist*t)
        - span*(.27*abs(u)+.13*u*u) + .017*u*u*sin(t*21+u*4)*sin(PI*t);
      return p;
    };
    const dark = tint("#143d1c"), bright = tint("#569429");
    leaf.grid(teeth*2,12,false,(t,v) => {
      const u = v*2-1, rim = abs(u);
      const factor = .05+hue*.36+pow(rim,2)*.27+.25*t+.035*sin(55*t-3*rim);
      const color = dark.clone().lerp(bright,factor).multiplyScalar(.88+jitter(.08));
      if (rim===1) color.lerp(tint("#9baa45"),.18);
      return [blade(t,u),color];
    });
    const vein = tint("#98b64b");
    const raised = (t:number,u:number,h=.004) => blade(t,u).addScaledVector(up,h);
    leaf.branch(Array.from({length:12},(_,i)=>raised(i/11,0)),[.009,.006,.002,.0006],vein,stemGreen,18,5);
    for (let j=0;j<8;j++) for (const sign of [-1,1]) {
      const t = j*.098+.07 + (sign>0?.018:0);
      const delta = Math.min(.182,(1-t)*.74);
      const path = [0,.27,.53,.84,1].map(u=>raised(t+delta*(.48*u+.52*u*u),sign*u*.94,.003));
      leaf.branch(path,[.0033,.002,.0004],tint("#739336"),tint("#637f36"),6,3);
    }
  }
  // Four compound leaves in a single whorl. Two short lateral leaflets
  // flank three longer leaflets, with the terminal leaflet the longest.
  for (const [angle,lift,droop,scale] of [
    [.49,.28,-.45,1.05], [2.39,.21,-.39,1.03], [3.82,.49,-.25,.95], [5.57,.40,-.12,.98],
  ]) {
    const joint = apex.clone().addScaledVector(polar(angle),.91*scale).addScaledVector(up,lift);
    leaf.branch([apex,apex.clone().lerp(joint,.5).addScaledVector(up,.047),joint],
      [.029,.019,.015],stemGreen,petiole,12,7);
    leaf.ellipsoid(joint,V(.029,.026,.033),lightGreen);
    for(let i=-2;i<=2;i++) {
      const a = angle + [-1.15,-.49,0,.54,1.24][i+2] + jitter(.07);
      const start = joint.clone().addScaledVector(polar(a),i===0?.126:.084);
      start.y += jitter(.015);
      leaf.branch([joint,start],[.011,.008],petiole,petiole,3,5);
      leaflet(start,a,[.62,.99,1.31,1.12,.65][i+2]*scale+jitter(.068),
        [.142,.211,.24,.21,.138][i+2]+jitter(.019),droop+jitter(.16),
        Math.sign(cos(a))*.42+jitter(.56),jitter(.116),rand());
    }
  }

  // Fibonacci-distributed pedicels form a rounded umbel with no repeating rows.
  umbel.ellipsoid(crown,V(.043,.04,.04),lightGreen);
  for(let i=0;i<48;i++) {
    const t = i/48, a = i*2.39996, el = Math.acos(1-t*1.12);
    const axis = V(cos(a)*sin(el),cos(el),sin(a)*sin(el));
    const point = crown.clone().addScaledVector(axis,.365+jitter(.025));
    point.y += .165+jitter(.014);
    const mid = crown.clone().lerp(point,.47);
    mid.y -= .045;
    umbel.branch([crown,mid,point],[.009,.006,.008],tint("#a1ab45"),tint("#aac151"),6,5);
    const r = .064+jitter(.012);
    const c = tint("#b90d0d").lerp(tint("#ff4621"),rand());
    const fruitAxis = axis.clone().lerp(up,.28).normalize();
    fruit.ellipsoid(point,V(1.12*r,r,.96*r),c,9,13,fruitAxis,
      (s,az)=>[1+.13*cos(az*2)-.11*pow(s,4), .49+s*.69]);
    fruit.ellipsoid(point.clone().addScaledVector(fruitAxis,r*.966),V(.015,.006,.015),
      tint("#281710"),4,7,fruitAxis);
    flower.ellipsoid(point,V(.024,.027,.023),tint("#99a731"),5,7,axis);
    const localX = V(1).cross(fruitAxis).normalize(), localY = fruitAxis.clone().cross(localX);
    for(let j=0;j<5;j++) {
      const b = j*TAU/5+a;
      const petal = localX.clone().multiplyScalar(cos(b)).addScaledVector(localY,sin(b)).addScaledVector(fruitAxis,.38).normalize();
      const tip = point.clone().addScaledVector(fruitAxis,.022);
      flower.ellipsoid(tip.clone().addScaledVector(petal,.034),V(.019,.038,.012),
        tint("#faf3be"),4,6,petal);
      const stamen = tip.clone().addScaledVector(fruitAxis,.033).addScaledVector(petal,.026);
      flower.branch([tip,stamen],[.0025,.0016],lightGreen,tint("#dfd258"),2,3);
      flower.ellipsoid(stamen,V(.006,.009,.007),tint("#d98e12"),3,5);
    }
  }

  const ochre = tint("#a3733f"), honey = tint("#d8ac6f"), bark = tint("#785029");
  const gnarl = (t:number,a:number):[number,number] => {
    const ridge = sin(22*t+1.25*sin(a*4)+sin(a*3+21*t)), growth = abs(sin(141*t+sin(3*a+6*t)+.6*cos(5*a)));
    const pits = pow(growth, .22);
    return [1+.085*ridge+.052*cos(7*a+t*17)+.105*(pits-1)+jitter(.018),
      .62+.33*pits+.12*ridge+jitter(.15)];
  };
  const tendril = (start:Vector3, length:number, angle:number, radius:number) => {
    const points = [start];
    for(let j=1;j<=6;j++) {
      const p = points[j-1].clone().addScaledVector(polar(angle+jitter(1.13)),length/8);
      p.y -= length*(.072+j*.024)+jitter(.032);
      points.push(p);
    }
    root.branch(points,[radius,radius*.71,radius*.24,.0009],ochre,honey,22,6);
    for(let i=1;i<6;i++) {
      const p = points[i], a = angle+(i%2?-1:1)*1.3;
      const tip = p.clone().addScaledVector(polar(a),length*(.12+rand()*.18));
      root.branch([p,offset(tip,jitter(.04),-.075,jitter(.035)),offset(tip,jitter(.07),-.22,jitter(.05))],
        [radius*.26,.003,.0008],ochre,honey,8,4);
    }
  };
  const rhizomeCenters:Vector3[]=[];
  for(let i=0;i<8;i++) {
    const t = i/7;
    rhizomeCenters.push(V(.08-1.11*t,-.68-.23*t+.07*sin(t*TAU),-.013+.091*sin(t*8)));
  }
  rhizome.branch(rhizomeCenters,[.101,.17,.138,.118,.14,.115,.107,.008],bark,ochre,90,21,gnarl);
  for(let i=1;i<8;i++) {
    const center=rhizomeCenters[i], r=.154-i*.006+jitter(.012);
    rhizome.ellipsoid(center,V(r*1.17,r,r*.87),ochre,18,24,up,gnarl);
    // Dark annual scar nested inside a raised circular callus.
    const axis=V(jitter(.2),1,.45+jitter(.46)).normalize();
    const neck=center.clone().addScaledVector(axis,r*.88);
    const scar=.049+.01*sin(8*i);
    rhizome.ellipsoid(neck,V(.072,.041,.067),tint("#9c6737"),9,14,axis);
    rhizome.ellipsoid(neck.clone().addScaledVector(axis,.029),V(scar,.018,scar),tint("#ba8b51"),6,13,axis);
    rhizome.ellipsoid(neck.clone().addScaledVector(axis,.039),V(scar*.63,.009,scar*.55),tint("#664329"),5,12,axis);
    if (i%2) tendril(center,.53+rand()*.48,PI+jitter(1.5),.029);
  }
  root.branch([base,V(.27,-.81,.04),V(.38,-1.15,.08),V(.32,-1.48,.18),V(.44,-1.74,.21)],
    [.12,.181,.236,.26,.232,.147,.128,.043,.007],ochre,honey,102,35,gnarl);
  for(const [x,z,f] of [[.63,.13,1],[.13,.08,.8],[.48,-.21,.92]]) {
    const end=V(x,-1.93*f,z);
    root.branch([V(.31,-1.06,.08),V(x,-1.25,z),V(x+.056,-1.42,z+.02),end],
      [.062,.101,.073,.046,.014],ochre,honey,39,13,gnarl);
    tendril(end,.51,jitter(2),.022);
  }
  for(let i=0;i<12;i++) {
    const p=V(.29+jitter(.11),-.8-rand()*.71,.07+jitter(.115));
    tendril(p,.57+rand()*.4,jitter(1.7),.012+rand()*.019);
  }
  for(let i=0;i<6;i++) {
    const x = jitter(.27);
    rhizome.branch([V(.12,-.69), V(.17+x*.15,-.56,.03),V(.16+.31*x,-.451,.014)],
      [.033,.047,.004],bark,tint("#a37555"),9,7);
  }

  // A small, removable disc of humus marks the soil line.
  const earth=tint("#49331e"), moss=tint("#586128");
  soil.branch([V(0,-.89),V(0,-.49)],[.001,1.02,1.46,1.53,1.45,.001],
    earth,moss,24,73,(t,a)=>[1+.032*cos(7*a)+.014*cos(23*a),.81+jitter(.22)]);
  for(let i=0;i<192;i++) {
    const a=rand()*TAU,d=1.42*Math.sqrt(rand()),r=.061+rand()*.108;
    const point=polar(a).multiplyScalar(d);
    point.y=-.52+jitter(.034);
    soil.ellipsoid(point,V(r,.47*r,r*.83),moss.clone().lerp(earth,rand()),4,7,up,
      ()=>[1+jitter(.2),.74+jitter(.32)]);
  }
  const group = new Group();
  group.name = "Panax vietnamensis";
  group.add(stem.object("Thân khí sinh","stem",.63),leaf.object("Lá kép","leaf",.69),
    umbel.object("Cuống tán","fruit",.64),fruit.object("Quả","fruit",.33),
    flower.object("Hoa","fruit",.66),rhizome.object("Thân rễ","rhizome",.94),
    root.object("Rễ củ","root",.96),soil.object("Đất mùn","soil",1));
  return group;
}
