// Developer utility. Regenerate the accessible 2D views and the downloadable GLB
// from the same procedural specimen. Run with node components/explorer/render-previews.mjs.
import {build} from "esbuild";
import {chromium} from "@playwright/test";
import {writeFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";

const folder=path.dirname(fileURLToPath(import.meta.url));
const output=path.resolve(folder,"../../public/model");
const browser=await chromium.launch({channel:"chrome",headless:true,args:["--enable-unsafe-swiftshader","--use-angle=swiftshader"]});
try {
  const page=await browser.newPage();
  page.on("console",msg=>console.log(msg.text()));
  const {outputFiles}=await build({
    stdin:{
      contents:`
      import {createSpecimen} from "./plant";
      import {lights,showSeason,frameCamera,pinLocations} from "./view";
      import {Scene,OrthographicCamera,WebGLRenderer} from "three";
      import {GLTFExporter} from "three/addons/exporters/GLTFExporter.js";
      const plant = createSpecimen();
      const scene = new Scene();
      scene.add(lights(),plant);
      const camera=new OrthographicCamera(-3,3,3,-3,.01,100);
      const dim=1900;
      frameCamera(camera,dim,dim,0);
      console.log("Pins",JSON.stringify(pinLocations.map(position=>{
        const vec=position.clone().project(camera);
        return [(vec.x+1)/2,(-vec.y+1)/2].map(x=>Math.round(x*10000)/10000)
      })));
      const renderer = new WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
      renderer.setSize(dim,dim);
      window.renderView=(flower,soil)=>{
        showSeason(plant,flower,soil);
        renderer.render(scene,camera);
        return renderer.domElement.toDataURL("image/webp",.95).split(",")[1];
      };
      window.glb=async()=>{
        showSeason(plant,false,false);
        const binary=await new GLTFExporter().parseAsync(plant,{binary:true});
        return new Promise(resolve=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result.split(",")[1]);
          reader.readAsDataURL(new Blob([binary]));
        });
      };
      `,resolveDir:folder
    },bundle:true,write:false
  });
  await page.addScriptTag({content:outputFiles[0].text});
  for(const flowers of [false,true]) for(const soil of [false,true]) {
    const file = "panax"+(flowers?"-hoa":"")+(soil?"-dat":"")+".webp";
    const bytes=await page.evaluate(([flower,soil])=>window.renderView(flower,soil),[flowers,soil]);
    await writeFile(path.join(output,file),Buffer.from(bytes,"base64"));
    console.log(file,bytes.length);
  }
  const glb = await page.evaluate(()=>window.glb());
  await writeFile(path.join(output,"panax-vietnamensis.glb"),Buffer.from(glb,"base64"));
  console.log("GLB",glb.length);
} finally { await browser.close(); }
