import { AmbientLight, DirectionalLight, Group, HemisphereLight, OrthographicCamera, Vector3 } from "three";

export const specimenSize=5.75;
export const focus = [
  { target:[0,.105,0], eye:[2.64,3.65,9], zoom:1 },
  { target:[-1.06,1.16,.84], eye:[-.4,7.5,8], zoom:2.18 },
  { target:[0,.36,0], eye:[1.4,.14,8], zoom:1.96 },
  { target:[.085,2.19,-.1], eye:[.5,4.4,8], zoom:4.1 },
  { target:[-.44,-.74,0], eye:[1.2,3.45,8], zoom:2.88 },
  { target:[.23,-1.42,.115], eye:[2.6,.3,9], zoom:2.36 },
];
export const pinLocations=[
  new Vector3(-1.41,1.23,.91),new Vector3(-.05,.24,-.044),new Vector3(.375,2.38,.018),
  new Vector3(-.652,-.754,-.01),new Vector3(.399,-1.28,.17),
];

export function lights() {
  const group=new Group();
  const top = new HemisphereLight(0xfffbe7,0xb59e83,1.48);
  const key = new DirectionalLight(0xfff5df,2.35);
  key.position.set(-4,6,3);
  const rim = new DirectionalLight(0xfffeda,1.9);
  rim.position.set(1,3,-3);
  const fill = new DirectionalLight(0xe3ebff,.8);
  fill.position.set(3,-2,3);
  group.add(top,key,rim,fill,new AmbientLight(0xf8ffdc,.12));
  return group;
}
export function showSeason(plant:Group, flower:boolean, soil:boolean) {
  for(const mesh of plant.children) {
    if(mesh.name==="Hoa") mesh.visible=flower;
    if(mesh.name==="Quả") mesh.visible=!flower;
    if(mesh.userData.part==="soil") mesh.visible=soil;
    if(["root","rhizome"].includes(mesh.userData.part)) mesh.visible=!soil;
  }
}

export function frameCamera(camera:OrthographicCamera, width:number, height:number, step:number) {
  const half = specimenSize/2;
  const box = focus[step];
  const center = new Vector3().fromArray(box.target);
  camera.position.fromArray(box.eye).add(center);
  camera.lookAt(center);
  camera.up.set(0,1,0);
  camera.left = -half * Math.max(width/height,1);
  camera.right = -camera.left;
  camera.top = half * Math.max(height/width,1);
  camera.bottom = -camera.top;
  camera.zoom = box.zoom;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
