"use client";

import dynamic from "next/dynamic";
import {Component,useCallback,useEffect,useLayoutEffect,useRef,useState,type ReactNode} from "react";
import {ArrowLeft,ArrowRight,Box,Check,ChevronsDown,Download,Flower2,Grape,Layers2,
  MessageCircle,MousePointer2,Move3D,Plus,Minus,RotateCcw,Rotate3D} from "lucide-react";
import styles from "./Explorer.module.css";

const Scene=dynamic(()=>import("./Scene"),{ssr:false});
const organs=[
  {id:"leaf",name:"Lá kép",description:"Mỗi lá kép gồm nhiều lá chét tỏa rộng như bàn tay. Bạn có thể thấy các răng cưa nhỏ dọc theo mép lá."},
  {id:"stem",name:"Thân khí sinh",description:"Thân khí sinh vươn lên từ chồi của thân rễ. Phía ngọn là một vòng lá kép."},
  {id:"fruit",name:"Hoa và quả",description:"Hoa nhỏ xếp thành tán. Quả chín có màu đỏ, thường có chấm đen ở đỉnh. Hãy chuyển mùa để quan sát sự khác biệt."},
  {id:"rhizome",name:"Thân rễ",description:"Thân rễ phát triển theo chiều ngang dưới lớp mùn. Những vết sẹo tròn là dấu tích của các thân khí sinh trước đây."},
  {id:"root",name:"Rễ củ và rễ con",description:"Phần rễ phình to giúp dự trữ chất dinh dưỡng. Các rễ nhỏ phân nhánh giúp cây hấp thu nước và khoáng chất."},
];
const projection=[[.2202,.3477],[.4938,.4746],[.5617,.139],[.3917,.627],[.5583,.7418]];
const posterFocus=[[.5,.5,1],[.29,.345,1.74],[.5,.47,1.99],[.52,.147,4.25],[.407,.635,3.02],[.56,.759,2.01]];
const two=(index:number)=>String(index).padStart(2,"0");
const header=()=>window.matchMedia("(max-width: 768px)").matches?68:80;
type Props={parts:typeof organs;onAsk:(question:string)=>void};
type SceneBoundaryProps={children:ReactNode;onFailure:()=>void};
class SceneBoundary extends Component<SceneBoundaryProps,{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFailure();}
  render(){return this.state.failed?null:this.props.children;}
}

export default function Explorer({parts,onAsk}:Props){
  const [number,setNumber]=useState(0);
  const [free,setFree]=useState(false);
  const [flower,setFlower]=useState(false);
  const [soil,setSoil]=useState(false);
  const [reset,setReset]=useState(0);
  const [reduced,setReduced]=useState(false);
  const [webgl,setWebgl]=useState<boolean|null>(null);
  const [ready,setReady]=useState(false);
  const [posterZoom,setPosterZoom]=useState(1);
  const [short,setShort]=useState(false);
  const section=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null);
  const zoomRef=useRef<((factor:number)=>void)|null>(null);
  const pins=useRef<(HTMLButtonElement|null)[]>([]);
  const initialMode=useRef(true),stepRef=useRef(0);
  const list=organs.map(organ=>parts.find(part=>part.id===organ.id)??organ);
  const active=list[number-1];
  const hiddenSoil=number>=4 || !soil;
  const available=webgl && ready;
  const showFallback=useCallback(()=>setWebgl(false),[]);
  const onReady=useCallback(()=>setReady(true),[]);
  const showStep=useCallback((index:number)=>{
    stepRef.current=index;
    setNumber(index);
    setPosterZoom(1);
    if(index>=4) setSoil(false);
  },[]);
  const storyPosition=useCallback((index:number)=>{
    if(!section.current||!stage.current) return;
    const start=section.current.getBoundingClientRect().top+window.scrollY-header();
    const length=section.current.offsetHeight-stage.current.offsetHeight;
    window.scrollTo({top:start+length*index/5,behavior:"instant"});
  },[]);
  const select=useCallback((index:number)=>{
    if(stepRef.current===index) setReset(val=>val+1);
    showStep(index);
    if(!free&&!short)storyPosition(index);
  },[storyPosition,showStep,free,short]);
  useEffect(()=>{
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    const portrait=window.matchMedia("(max-width: 768px) and (max-height: 659px), (min-width: 769px) and (max-height: 599px)");
    const refresh=()=>{setReduced(motion.matches);setShort(portrait.matches);};
    refresh();
    motion.addEventListener("change",refresh);
    portrait.addEventListener("change",refresh);
    try {
      const context=document.createElement("canvas").getContext("webgl2");
      setWebgl(Boolean(context));
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    }catch{setWebgl(false);}
    return ()=>{
      motion.removeEventListener("change",refresh);
      portrait.removeEventListener("change",refresh);
    };
  },[]);
  useLayoutEffect(()=>{
    if(initialMode.current){initialMode.current=false;return;}
    if(!short) storyPosition(free?0:stepRef.current);
  },[free,short,storyPosition]);

  useEffect(()=>{
    if(free||short)return;
    let disposed=false,trigger:{kill:()=>void}|undefined;
    const synchronize=(state:{progress:number})=>{
      const index=Math.round(state.progress*5);
      if(!disposed && index!==stepRef.current)showStep(index);
    };
    void Promise.all([import("gsap"),import("gsap/ScrollTrigger")]).then(([{gsap},{ScrollTrigger}])=>{
      if(disposed||!section.current||!stage.current)return;
      gsap.registerPlugin(ScrollTrigger);
      trigger=ScrollTrigger.create({
        trigger:section.current,
        start:()=>"top top+="+header(),
        end:()=>"+="+Math.max(1,section.current!.offsetHeight-stage.current!.offsetHeight),
        onUpdate:synchronize,onRefresh:synchronize,invalidateOnRefresh:true
      });
    });
    return ()=>{disposed=true;trigger?.kill();};
  },[free,short,showStep]);

  const zoom=(factor:number)=>{
    if(available)zoomRef.current?.(factor);
    else setPosterZoom(v=>Math.max(.66,Math.min(3,v*factor)));
  };
  const [px,py,scale]=posterFocus[number];
  const detail=active?.description??"Từ tán lá dưới ánh rừng đến phần rễ ẩn trong lớp mùn, khám phá năm bộ phận của cây sâm Ngọc Linh.";
  const image="/model/panax"+(flower?"-hoa":"")+(hiddenSoil?"":"-dat")+".webp";
  const name=active?.name??"Sâm Ngọc Linh";
  const hint=short?"Chọn một bộ phận":free?(webgl===false?"Chọn điểm để khám phá":"Kéo để xoay, dùng + / − để thu phóng"):"Cuộn để khám phá";
  const changeSeason=(bloom:boolean)=>{
    setFlower(bloom);
    if(number!==0&&number!==3)select(3);
  };
  const showPins=number===0;
  return <section ref={section} aria-label="Khám phá cấu tạo sâm Ngọc Linh"
    className={styles.explorer+" "+(free||short?"":styles.story)}>
    <div className={styles.gallery} ref={stage}>
      <div className={styles.diorama}>
        <div className={styles.compass} aria-hidden="true"><i/><i/></div>
        <div className={styles.toolbar}>
          <div className={styles.seasons} role="group" aria-label="Mùa sinh trưởng">
            <button aria-pressed={!flower} onClick={()=>changeSeason(false)}><Grape size={16}/>Mùa quả</button>
            <button aria-pressed={flower} onClick={()=>changeSeason(true)}><Flower2 size={16}/>Mùa hoa</button>
          </div>
          <button className={styles.soil} aria-pressed={hiddenSoil} onClick={()=>{
            if(number!==0) select(0);
            setSoil(hiddenSoil);
          }}><Layers2 size={17}/>{hiddenSoil?"Phủ đất":"Xem dưới đất"}</button>
        </div>
        <div className={styles.surface}
          aria-label={webgl===false?"Hình cây sâm tương tác":"Mô hình cây sâm 3D tương tác"}>
          {!available&&<div className={styles.paper} style={{transform:"scale("+scale*posterZoom+") translate("+(50-px*100)+"%,"+(50-py*100)+"%)"}}>
            {/* These transparent orthographic renders are also the interactive non-WebGL view. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img draggable={false} alt="Sâm Ngọc Linh trưởng thành" src={image}/>
            {showPins&&projection.map(([x,y],i)=><button key={i} className={styles.pin} onClick={()=>select(i+1)}
              hidden={!hiddenSoil&&i>=3} title={list[i].name} aria-label={"Khám phá "+list[i].name}
              style={{left:x*100+"%",top:y*100+"%",transform:"translate(-50%,-50%) scale("+1/posterZoom+")"}}>{i+1}</button>)}
          </div>}
          {webgl&&<SceneBoundary onFailure={showFallback}>
            <div className={styles.canvas} style={{visibility:ready?"visible":"hidden"}}>
              <Scene step={number} onPart={select} reset={reset} free={free} flower={flower}
                reduced={reduced} onReady={onReady} onUnavailable={showFallback} soil={!hiddenSoil}
                zoomRef={zoomRef} pins={pins}/>
              {list.map((part,i)=><button key={part.id} ref={element=>{pins.current[i]=element;}}
                hidden={!showPins||(!hiddenSoil&&i>=3)} className={styles.pin}
                title={part.name} aria-label={"Khám phá "+part.name} onClick={()=>select(i+1)}>{i+1}</button>)}
            </div>
          </SceneBoundary>}
        </div>
        <div className={styles.tools}>
          <button onClick={()=>zoom(1.22)} title="Phóng to" aria-label="Phóng to"><Plus size={18}/></button>
          <button onClick={()=>zoom(1/1.22)} title="Thu nhỏ" aria-label="Thu nhỏ"><Minus size={18}/></button>
          <button onClick={()=>{setSoil(false);select(0);}} title="Góc nhìn ban đầu" aria-label="Góc nhìn ban đầu"><RotateCcw size={17}/></button>
          <a download href="/model/panax-vietnamensis.glb" aria-label="Tải mô hình 3D GLB" title="Tải mô hình 3D GLB"><Download size={17}/></a>
        </div>
        <div className={styles.tip}>
          {short?<MousePointer2 size={15}/>:free?<Rotate3D size={18}/>:<ChevronsDown size={16}/>}{hint}
        </div>
        <div className={styles.legend}><Box size={14}/>{webgl===false?"Minh họa 2D":ready?"Minh họa 3D":"Đang tải 3D"}</div>
      </div>
      <div className={styles.side}>
        <div className={styles.content}>
          <div className={styles.modes} role="group" aria-label="Chế độ khám phá">
            <button aria-pressed={!free} onClick={()=>setFree(false)}><ChevronsDown size={16}/>Theo câu chuyện</button>
            <button aria-pressed={free} onClick={()=>setFree(true)}><Move3D size={16}/>Khám phá tự do</button>
          </div>
          <div className={styles.info} aria-live="polite" aria-atomic="true">
            <div className={styles.caption}><i/>{active?"Bộ phận "+two(number)+" / 05":"Cấu tạo thực vật"}</div>
            <h1>{name}</h1>
            {!active&&<div className={styles.latin}>Panax vietnamensis</div>}
            <p>{detail}</p>
          </div>
          <div className={styles.parts} role="group" aria-label="Các bộ phận">
            {list.map((part,i)=><button key={part.id} aria-label={part.name} aria-pressed={number===i+1}
              onClick={()=>select(i+1)} title={part.name}>
              <span>{two(i+1)}</span>
              <b>{part.name}</b>
              {number===i+1?<Check size={16}/>:<ArrowRight size={16}/>}
            </button>)}
          </div>
          <div className={styles.actions}>
            <button className={styles.ask} onClick={()=>onAsk(active?
              "Cho tôi tìm hiểu về "+active.name.toLocaleLowerCase("vi-VN")+" của sâm Ngọc Linh.":"Sâm Ngọc Linh có những đặc điểm nhận dạng nào?")}>
              <MessageCircle size={17}/>{active?"Hỏi AI về phần này":"Hỏi trợ lý AI"}
            </button>
            <div className={styles.steps}>
              <button disabled={!number} onClick={()=>select(number-1)} aria-label="Phần trước" title="Phần trước"><ArrowLeft size={18}/></button>
              <button onClick={()=>select(number===5?0:number+1)} aria-label={number===5?"Về tổng quan":"Phần tiếp theo"}
                title={number===5?"Về tổng quan":"Phần tiếp theo"}>{number===5?<RotateCcw size={17}/>:<ArrowRight size={18}/>}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
