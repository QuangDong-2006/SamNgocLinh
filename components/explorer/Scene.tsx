"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Mesh, OrthographicCamera, Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createSpecimen } from "./plant";
import { focus, frameCamera, lights, pinLocations, showSeason } from "./view";

type SceneProps = {
  step:number;
  free:boolean;
  soil:boolean;
  flower:boolean;
  reduced:boolean;
  reset:number;
  onPart:(step:number)=>void;
  onReady:()=>void;
  onUnavailable:()=>void;
  zoomRef:RefObject<((factor:number)=>void)|null>;
  pins:RefObject<(HTMLButtonElement|null)[]>;
};
const partIds=["","leaf","stem","fruit","rhizome","root"];

function PlantView({step,free,soil,flower,reset,reduced,onReady,onUnavailable,onPart,pins,zoomRef}:SceneProps) {
  const {camera:cam,gl,size,invalidate}=useThree();
  const camera = cam as OrthographicCamera;
  const compact = size.width<520 || (navigator.hardwareConcurrency>0 && navigator.hardwareConcurrency<=4);
  const plant = useMemo(()=>createSpecimen(compact),[compact]);
  const studio = useMemo(lights,[]);
  const orbit = useMemo(()=>new OrbitControls(camera),[camera]);
  const goal = useRef<{position:Vector3; target:Vector3; zoom:number}|null>(null);
  const initial = useRef(true);
  const projected = useMemo(()=>new Vector3(),[]);

  useLayoutEffect(()=>{
    const element=gl.domElement;
    orbit.connect(element);
    orbit.enablePan = false;
    orbit.minZoom=.62;
    orbit.maxZoom=6;
    orbit.minPolarAngle=.13;
    orbit.maxPolarAngle=Math.PI-.2;
    orbit.rotateSpeed=.72;
    const cancel=()=>{goal.current=null;};
    const update=()=>invalidate();
    orbit.addEventListener("start",cancel);
    orbit.addEventListener("change",update);
    element.addEventListener("webglcontextlost",onUnavailable);
    return ()=>{
      orbit.removeEventListener("start",cancel);
      orbit.removeEventListener("change",update);
      orbit.dispose();
      element.removeEventListener("webglcontextlost",onUnavailable);
    };
  },[gl,orbit,onUnavailable,invalidate]);
  useLayoutEffect(()=>{
    orbit.enabled=true;
    orbit.enableZoom=free;
    gl.domElement.style.touchAction=free?"none":"pan-y";
    showSeason(plant,flower,soil);
    invalidate();
  },[gl,plant,orbit,free,soil,flower,invalidate]);

  useLayoutEffect(()=>{
    const before = camera.position.clone(), prevZoom=camera.zoom;
    frameCamera(camera,size.width,size.height,step);
    const target = new Vector3().fromArray(focus[step].target);
    if (initial.current || reduced) {
      goal.current=null;
      orbit.target.copy(target);
      orbit.update();
    } else {
      goal.current={position:camera.position.clone(),target,zoom:camera.zoom};
      camera.position.copy(before);
      camera.zoom=prevZoom;
      camera.updateProjectionMatrix();
      orbit.update();
    }
    initial.current=false;
    invalidate();
  },[camera,size.width,size.height,orbit,reduced,step,reset,invalidate]);

  useLayoutEffect(()=>{
    zoomRef.current=(factor:number)=>{
      const {position,target,zoom}=goal.current??{position:camera.position.clone(),
        target:orbit.target.clone(),zoom:camera.zoom};
      goal.current={position,target,zoom:Math.min(6,Math.max(.62,zoom*factor))};
      invalidate();
    };
    return ()=>{zoomRef.current=null;};
  },[zoomRef,orbit,camera,invalidate]);

  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{invalidate(); onReady();});
    return ()=>{
      cancelAnimationFrame(frame);
      plant.traverse(child=>{
        if (child instanceof Mesh) {child.geometry.dispose();child.material.dispose();}
      });
    };
  },[plant,invalidate,onReady]);

  useFrame((_state,delta)=>{
    const end=goal.current;
    if(end) {
      const done=reduced||camera.position.distanceTo(end.position)+
        orbit.target.distanceTo(end.target)+Math.abs(camera.zoom-end.zoom)<.001;
      const mix=done?1:1-Math.exp(-Math.min(.045,delta)*10);
      camera.position.lerp(end.position,mix);
      orbit.target.lerp(end.target,mix);
      camera.zoom += (end.zoom-camera.zoom)*mix;
      camera.updateProjectionMatrix();
      orbit.update();
      if (done) goal.current=null;
      else invalidate();
    }
    camera.updateMatrixWorld();
    pinLocations.forEach((pin,i)=>{
      const marker=pins.current[i];
      if(!marker) return;
      projected.copy(pin).project(camera);
      const x=(projected.x+1)*size.width/2, y=(1-projected.y)*size.height/2;
      marker.style.left=x+"px";
      marker.style.top=y+"px";
      marker.style.visibility=x<15||y<15||x>size.width-15||y>size.height-15?"hidden":"visible";
    });
  });
  return <>
    <primitive object={studio}/>
    <primitive object={plant} onClick={(event:{delta:number;object:Mesh;stopPropagation:()=>void})=>{
      if(event.delta>5 || !event.object.visible) return;
      event.stopPropagation();
      const index=partIds.indexOf(event.object.userData.part);
      if(index>0) onPart(index);
    }}/>
  </>;
}

export default function Scene(props:SceneProps) {
  const camera=useMemo(()=>new OrthographicCamera(-3,3,3,-3,.01,100),[]);
  return <Canvas camera={camera} flat frameloop="demand" dpr={[1,1.8]}
    gl={{alpha:true,antialias:true,powerPreference:"low-power"}}
    style={{touchAction:props.free?"none":"pan-y"}}>
    <PlantView {...props}/>
  </Canvas>;
}
