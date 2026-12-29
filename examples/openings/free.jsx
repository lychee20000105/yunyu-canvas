import React,{useState,useRef,useEffect,memo} from 'react'
import {ReactFlow,ReactFlowProvider,Background,Handle,Position,useReactFlow,addEdge,useNodesState,useEdgesState} from '@xyflow/react'
import {Images,NotePencil,Plus,Minus,ArrowsOut,Trash,Copy,ArrowBendDownRight,UploadSimple,Flask,Check,Folders,DownloadSimple,Star} from '@phosphor-icons/react'
const samples=['海风吹起了窗纱。','她回头看了一眼海。','他们悄悄勾住了手指。','日落之前，他们走得很慢。','那天，风比我们先到。','有些话，藏在回头那一刻。','紧张的时候，就牵我的手。','沿着海岸，走成了两行脚印。','窗户开着，浪声漫进屋子。','风吹过头纱，她笑了。','誓言说完，手一直没有松。','从这里，走向往后的每一天。']
let uid=1
const fresh=()=>String(uid++)
const Pic=({v})=>v.url?<img className="imported" src={v.url} draggable="false" alt="临时本机图片"/>:v.f===null?<div className="inknote">手记</div>:<div className={'photo f'+v.f}><i/></div>
const Card=memo(function Card({data,selected}){
 const v=data.takes[data.show]
 return <div className={'freeCard base'+(selected?' selected':'')+(data.pin===data.show?' pinned':'')}>
 <Handle type="target" position={Position.Left}/>
 <div className="miniTop"><span>{data.group?'组 '+data.group+'　':''}{data.label}</span><span>{data.pin===data.show&&<Star size={13} weight="fill"/>} V{data.show+1}</span></div>
 {v.f===null&&!v.url?<div className="pureText">{v.text||'选中后在右侧写字'}</div>:<><div className="freePhoto"><Pic v={v}/></div><div className="freeText">{v.text||'未填写文案'}</div></>}
 <Handle type="source" position={Position.Right}/></div>
})
const nodeTypes={tile:Card},defaults={style:{stroke:'var(--amber)',strokeWidth:1.8}}
function create(v,x,y,label){
 const id=fresh()
 return {id,type:'tile',position:{x,y},data:{label:label||'素材 '+id,takes:[v],show:0,pin:null,group:''}}
}
function Space({dark,active}){
 const [nodes,setNodes,changes]=useNodesState([]),[edges,setEdges,edgeChanges]=useEdgesState([]),[msg,notice]=useState(''),[zoom,z]=useState(1)
 const flow=useReactFlow(),file=useRef(null),area=useRef(null),groups=useRef(1),urls=useRef([]),[reset,askReset]=useState(false)
 const picked=nodes.filter(x=>x.selected),target=picked[0],data=target?.data,v=data?.takes[data.show]
 const fit=()=>{if(area.current?.offsetWidth>0&&area.current?.offsetHeight>0&&flow.getNodes().length)flow.fitView({padding:'35px',maxZoom:1.12,duration:window.innerWidth<760?0:180})}
 useEffect(()=>{if(msg){const id=setTimeout(()=>notice(''),3000);return ()=>clearTimeout(id)}},[msg])
 useEffect(()=>{if(active){const t=setTimeout(()=>{if(!flow.viewportInitialized||nodes.length<1)return;fit()},160);return ()=>clearTimeout(t)}},[active])
 useEffect(()=>{const warn=e=>{if(urls.current.length>0){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',warn);return ()=>window.removeEventListener('beforeunload',warn)},[])
 function setSelected(update){setNodes(ns=>ns.map(n=>n.selected?{...n,data:{...n.data,...update}}:n))}
 function freePosition(x,y,extra=[]){
  while([...nodes,...extra].some(t=>Math.abs(t.position.x-x)<252&&Math.abs(t.position.y-y)<214))y+=236
  return {x,y}
 }
 function append(batch,links=[]){
  setNodes(ns=>[...ns.map(n=>n.selected?{...n,selected:false}:n),...batch.map((n,i)=>({...n,selected:i===0}))])
  if(links.length)setEdges(es=>[...es,...links])
  setTimeout(fit,120)
 }
 function examples(){
  const start=nodes.length?Math.max(...nodes.map(n=>n.position.y))+264:0
  append(samples.map((text,i)=>create({f:i%4,text},i%4*286,start+Math.floor(i/4)*242,'镜头 '+String(i+1).padStart(2,'0'))))
 }
 function simple(f){
  const {x,y}=freePosition(0,0)
  append([create({f,text:f===null?'':samples[f]},x,y,f===null?'手记':undefined)])
 }
 function assetFiles(files,pt){
  const arr=Array.from(files).filter(f=>['image/png','image/jpeg','image/webp'].includes(f.type)&&f.size<=12*1024*1024).slice(0,12)
  if(!arr.length){notice('每次最多 12 张 JPG、PNG 或 WebP，单张不超过 12 MB');return}
  const start=pt||{x:0,y:nodes.length?Math.max(...nodes.map(n=>n.position.y))+260:0},batch=[]
  arr.forEach((f,i)=>{const url=URL.createObjectURL(f);urls.current.push(url);const p=freePosition(start.x+(i%4)*280,start.y+Math.floor(i/4)*242,batch)
  batch.push(create({f:null,url,text:''},p.x,p.y,'临时图片 '+(i+1)))})
  append(batch);notice('已放入 '+arr.length+' 张临时图，刷新即清空。')
 }
 function branch(link){
  if(!target)return
  const p=freePosition(target.position.x+322,target.position.y)
  const child=create({...v},p.x,p.y,(link?'分支 ':'副本 ')+uid)
  append([child],link?[{source:target.id,target:child.id,id:'e'+fresh()}]:[])
 }
 function generate(){
  const i=(data.takes.length+Number(target.id))%samples.length
  const cand={...v,text:samples[i]}
  setSelected({takes:[...data.takes,cand],show:data.takes.length})
  notice('已添加一版预写开头。其他卡片和已采用版本保持原样。')
 }
 function remove(){
  const ids=new Set(picked.map(n=>n.id));const remain=nodes.filter(n=>!ids.has(n.id))
  setNodes(remain);setEdges(es=>es.filter(e=>!ids.has(e.source)&&!ids.has(e.target)&&!e.selected))
  const used=new Set(remain.flatMap(n=>n.data.takes.map(v=>v.url)))
  urls.current=urls.current.filter(u=>{if(!used.has(u)){URL.revokeObjectURL(u);return false}return true})
 }
 function clear(){urls.current.forEach(x=>URL.revokeObjectURL(x));urls.current=[];setNodes([]);setEdges([]);askReset(false)}
 function download(){
  const adopted=nodes.filter(n=>n.data.pin!==null).map(n=>({card:n.data.label,id:n.id,version:n.data.pin+1,text:n.data.takes[n.data.pin].text}))
  const url=URL.createObjectURL(new Blob([JSON.stringify({kind:'yunyu-board-review',ordered:false,adopted},null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='云屿-已采用文案清单.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2e3)
 }
 const pinned=nodes.filter(n=>n.data.pin!==null).length
 return <main className="free">
 <div className="desktop"><div className="freeTop"><div><b>自由创作</b><small>仅在内存中　·　刷新即清空</small></div>
  <div className="edits">
  <button onClick={examples}><Images/>铺开 12 张示例</button><button onClick={()=>simple(null)}><NotePencil/>手记</button>
  <button className="noteAdd" onClick={()=>file.current.click()}><UploadSimple/>本机图片</button>
  <input type="file" ref={file} hidden multiple accept="image/jpeg,image/webp,image/png" onChange={e=>{assetFiles(e.target.files);e.target.value=''}}/>
  </div></div>
 <div ref={area} className="surface" onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect='copy'}} onDrop={e=>{e.preventDefault();assetFiles(e.dataTransfer.files,flow.screenToFlowPosition({x:e.clientX,y:e.clientY}))}}>
 <ReactFlow id="freeboard" nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={changes} onEdgesChange={edgeChanges} defaultEdgeOptions={defaults} onConnect={c=>{if(c.source!==c.target)setEdges(es=>addEdge(c,es))}} onMove={(_,view)=>z(view.zoom)} minZoom={.05} maxZoom={2} proOptions={{hideAttribution:true}} deleteKeyCode={null} colorMode={dark?'dark':'light'} multiSelectionKeyCode={['Meta','Control','Shift']}>
 <Background gap={21} size={1.1} color="var(--dot)"/></ReactFlow>
 {!nodes.length&&<div className="welcome"><div className="stackPics">{[0,3,1].map(f=><div className="spread" key={f}><Pic v={{f}}/></div>)}</div><h2>把灵感摊开来</h2><p>拖入本机图片，或从一张示例图开始。</p><button className="solid" onClick={()=>simple(1)}>放入第一张参考图 <Plus/></button></div>}
 </div>
 <footer><span>{nodes.length} 张卡　·　{edges.length} 条关联</span>
 <div className="zoom"><button aria-label="自由缩小" onClick={()=>flow.zoomOut()}><Minus/></button><button onClick={()=>flow.zoomTo(1)}>{Math.round(zoom*100)}%</button><button aria-label="自由放大" onClick={()=>flow.zoomIn()}><Plus/></button><button aria-label="显示全部" onClick={fit}><ArrowsOut/></button></div>
 {reset?<div className="line"><button onClick={()=>askReset(false)}>取消</button><button onClick={clear}>确认清空</button></div>:<button disabled={!nodes.length} onClick={()=>askReset(true)}>清空画布</button>}</footer>
 </div>
 <aside><div className="line"><b>{picked.length>1?'多选 '+picked.length+' 张':data?.label||'创作素材'}</b><small>已采用 {pinned}</small></div>
 {picked.length===1?<><div className="inspectorPic"><Pic v={v}/></div><div className="line"><b>备选文案</b><small>{data.pin!==null?'已采用 V'+(data.pin+1):'未采用'}</small></div>
 <div className="versions">{data.takes.map((_,i)=><button key={i} className={i===data.show?'on':''} onClick={()=>setSelected({show:i})}>V{i+1}{data.pin===i?' ✓':''}</button>)}</div>
 <textarea aria-label="自由创注文案" placeholder="写一句画面或口播想法" maxLength={240} value={v.text} disabled={data.pin===data.show} onChange={e=>setSelected({takes:data.takes.map((t,i)=>i===data.show?{...t,text:e.target.value}:t)})}/>
 <div className="pairs"><button onClick={()=>branch(true)}><ArrowBendDownRight/>新建分支</button><button onClick={()=>branch(false)}><Copy/>复制</button>
 <button onClick={generate}><Flask/>模拟新版本</button><button onClick={remove}><Trash/>删除卡片</button></div>
 <button className="solid" disabled={!v.text.trim()||data.pin===data.show} onClick={()=>setSelected({pin:data.show})}><Check/>{data.pin===data.show?'已锁定此版':'采用此版'}</button>
 <p>模拟只替换当前卡片的示例句。锁定后可新建分支继续写。</p></>:picked.length>1?<><p>拖动选中卡片可一起移动。批量标组只写同一个组号，连线与排布不变。</p><button className="solid" onClick={()=>setSelected({group:groups.current++})}><Folders/>标为同一组</button><button onClick={()=>setSelected({group:''})}>移除组号</button><button onClick={remove}><Trash/>删除所选卡片</button></>:<>
 <div className="palette">{[0,1,2,3].map(f=><button key={f} onClick={()=>simple(f)} aria-label={'示例图 '+(f+1)}><Pic v={{f}}/></button>)}</div>
 <p>点击上方示例图，或一次铺开 12 张不同文案的示例卡。配图取自 4 幅合成图。</p><p>从右侧圆点拖到另一张卡左端建立关联。按住 Shift 点选多张卡可批量标组。</p><p>选中一张卡，新建两个分支。只给其中一张试新版本，采用后导出文案清单。</p>
 {edges.some(e=>e.selected)&&<button onClick={remove}>删除选中关联</button>}</>}
 <div className="deliver"><button className="outline" disabled={!pinned} onClick={download}><DownloadSimple/>导出已采用文案</button><small>仅导出文字和版本，未排剪辑顺序</small></div>
 </aside>{msg&&<div role="status" className="toast">{msg}</div>}
 </main>
}
export default function Free(props){return <ReactFlowProvider><Space {...props}/></ReactFlowProvider>}
