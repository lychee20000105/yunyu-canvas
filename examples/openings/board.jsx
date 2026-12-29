import Free from './free.jsx'
import React,{memo,useState,useMemo,useRef,useEffect,useCallback,useContext,createContext} from 'react'
import {createRoot} from 'react-dom/client'
import {ReactFlow,ReactFlowProvider,Background,Handle,Position,useReactFlow,addEdge,useNodesState} from '@xyflow/react'
import {FilmSlate,SlidersHorizontal,ArrowsOut,Images,Sun,MoonStars,Check,NotePencil,ArrowRight,ArrowLeft,ArrowCounterClockwise,ArrowClockwise,Plus,Minus,DownloadSimple,ListBullets,TreeStructure,Stack,Question,Trash,ImageSquare,Flask,ShieldCheck,CloudSlash,X,Copy,ArrowSquareOut,CaretRight,ArrowUpRight,Swatches,PencilSimple} from '@phosphor-icons/react'
const key='yunyu-study-draft-04'
const roles=['反差悬念','结果前置','痛点共鸣'], names=['窗边的风','回眸','牵手','向海走去'], marks=['A','B','C']
const presets=[['婚礼那天，最先到场的是风。','我们把誓言留在了这片海边。','怕镜头的他们，只顾着牵手。'],['开场没有音乐，只有窗帘动了。','这一刻，连风都替他们鼓掌。','越想记住一个人，越不知道看哪里。']]
const initial=()=>({
 title:'海风来的时候',brief:'海边婚礼，像在读一封写给彼此的信。',body:'她说，走慢一点吧。\n于是他们沿着海岸，一直走到日落。',pick:1,
 cards:[0,1,2].map((k)=>({text:presets[0][k],frame:[0,1,2][k]})),pos:{source:[228,0],A:[0,196],B:[332,196],C:[664,196]},notes:[],lines:[],version:0
})
function restore(){try {const s=JSON.parse(localStorage.getItem(key));if(s?.cards?.length===3&&s.pos&&Array.isArray(s.notes)&&Array.isArray(s.lines)&&s.cards[s.pick]&&typeof s.body==='string'&&typeof s.title==='string'&&s.cards.every(c=>typeof c.text==='string'&&names[c.frame])&&['source',...marks,...s.notes.map(n=>n.id)].every(k=>s.pos[k]?.length===2&&s.pos[k].every(Number.isFinite)))return s}catch{}return initial()}
function saveFile(name,txt){
 const url=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
const Ctx=createContext(null)
const Frame=({i=0,cls=''})=><div className={'photo f'+i+' '+cls} role="img" aria-label={names[i]}><i/></div>
const IconBtn=({label,children,...props})=><button type="button" className="icon" title={label} aria-label={label} {...props}>{children}</button>
const Source=memo(function Source(){
 const {board,open}=useContext(Ctx)
 return <div className="briefCard base">
   <div className="strip">{[0,1,2,3].map(i=><Frame key={i} i={i}/>)}</div>
   <div className="sourceText"><small><Images size={15}/> 参考镜头 · 04</small><div>{board.brief}</div><button className="flat nodrag" onClick={()=>open('sim')}><Flask size={14}/> 模拟生成开头 <ArrowUpRight size={13}/></button></div>
   <Handle type="source" position={Position.Bottom} isConnectable={false}/>
 </div>
})
const Card=memo(function Card({data:{i}}){
 const {board,update,open}=useContext(Ctx),c=board.cards[i],on=board.pick===i
 return <div className={'base proposal '+(on?'picked':'')}>
  <Handle type="target" position={Position.Top} isConnectable={false}/>
  <div className="still"><Frame i={c.frame}/><span className="letter">{marks[i]}</span><button className="switch nodrag" aria-label={'更换镜头 '+marks[i]} onClick={()=>open('frame'+i)}><Images size={14}/> 换镜头</button></div>
  <div className="copy"><div className="kp"><span>{roles[i]}</span><small>{'0'+(c.frame+1)} ／ {names[c.frame]}</small></div>
  <textarea className="nodrag nowheel nopan" aria-label={'开头 '+marks[i]} maxLength={42} value={c.text} onChange={e=>update({cards:board.cards.map((x,n)=>i===n?{...x,text:e.target.value}:x)},'text'+i)}/>
  <button disabled={!c.text.trim()} aria-pressed={on} onClick={()=>update({pick:i})} className="choose nodrag">{on?<><Check size={16} weight="bold"/> 已选为开场</>:<>选为开场 <ArrowRight size={15}/></>}</button></div>
  <Handle type="source" id="remark" position={Position.Bottom} className="noteLink" title="向便签连线" />
 </div>
})
const Note=memo(function Note({id}){
 const {board,update}=useContext(Ctx),obj=board.notes.find(x=>x.id===id)
 return <div className="note base"><Handle type="target" position={Position.Top}/><div className="line"><b>导演便签</b><IconBtn label="删除便签" onClick={()=>{const pos={...board.pos};delete pos[id];update({pos,notes:board.notes.filter(x=>x!==obj),lines:board.lines.filter(x=>x.target!==id)})}}><Trash/></IconBtn></div>
 <textarea className="nodrag nowheel nopan" maxLength={150} placeholder="写下调色、声音或镜头想法…" aria-label="便签内容" value={obj?.text||''} onChange={e=>update({notes:board.notes.map(x=>x===obj?{...x,text:e.target.value}:x)},id)}/></div>
})
const types={source:Source,proposal:Card,note:Note}
const fitOptions={padding:{x:"30px",y:"36px"},maxZoom:1.13}
function Preview(){
 const {board,update,open}=useContext(Ctx),c=board.cards[board.pick]
 return <aside><div className="line"><b>开场预览</b><span className="ratio">9 ∶ 16</span></div>
 <div className="screen"><Frame i={c.frame}/><span className="letter">{marks[board.pick]}</span><div className="subtitle">{c.text}</div></div>
 <div className="line sub"><small>共用正文</small><PencilSimple size={14}/></div>
 <textarea aria-label="共用正文" value={board.body} maxLength={1000} onChange={e=>update({body:e.target.value},'body')}/>
 <div className="deliver"><button className="solid" disabled={!c.text.trim()||!board.title.trim()} onClick={()=>open('handoff')}>预览交接文案 <ArrowRight size={17}/></button>
 <small>只传标题与脚本，镜头留在画布</small></div>
 </aside>
}
function Modal({type,close}){
 const {board,update,open,fit,say}=useContext(Ctx)
 const dlg=useRef(null)
 useEffect(()=>{dlg.current.showModal()},[])
 const [brief,setBrief]=useState(board.brief)
 const index=Number(type.slice(-1))
 const code={nonce:1,title:board.title.trim(),script:[board.cards[board.pick].text.trim(),board.body.trim()].filter(Boolean).join('\n')}
 let title,body
 if(type.startsWith('frame')){
 title='给开场 '+marks[index]+' 换个镜头'
 body=<div className="frames">{names.map((name,i)=><button key={i} onClick={()=>{update({cards:board.cards.map((x,n)=>index===n?{...x,frame:i}:x)});close()}}><Frame i={i}/><span>{name}{board.cards[index].frame===i&&' ✓'}</span></button>)}</div>
 }else if(type==='sim'){
 title='模拟一次文案请求'
 body=<><p>仅预演确认步骤。不会联网、上传素材或扣费，结果在两组预写的婚礼开头间切换。</p><label>创作意图<textarea maxLength={54} value={brief} onChange={e=>setBrief(e.target.value)}/></label>
 <div className="outbound"><b><ShieldCheck size={17}/> 拟发送范围</b><p>演示文字模型 · 创作意图与三种开头的写作要求。当前外发 0 次，费用 0 元。</p><p>拟用精简接口，不自动附加人设、旧稿、素材摘要或音视频。现有文案接口会带入额外上下文。请勿填写客户资料。</p></div>
 <p>将替换三段开场文字，保留选用的镜头，可撤销。</p><button className="solid" disabled={!brief.trim()} onClick={()=>{const version=1-board.version;update({brief,version,cards:board.cards.map((x,i)=>({...x,text:presets[version][i]}))});close();say('已换成另一组离线示例，可撤销')}}>切换三段示例文案</button></>
 }else if(type==='handoff'){
 title='交接给混剪速写板'
 body=<><p>当前选择 {marks[board.pick]} · {roles[board.pick]}。这是原文预览，尚未清洗或写入云屿。正式版应先检查文案并确认是否覆盖已有草稿。</p>
 <div className="outbound"><b>{code.title}</b><p className="script">{code.script}</p></div>
 <p>镜头与便签不随文案发送。示例 nonce 为 1，接入时由宿主分配。</p>
 <div className="actions"><button onClick={()=>saveFile('云屿-文案草稿.json',JSON.stringify(code,null,2))}><DownloadSimple/> 草稿 JSON</button><button className="solid" onClick={()=>saveFile('云屿-文案.txt',code.title+'\n\n'+code.script)}><DownloadSimple/> 保存文案</button></div></>
 }else if(type==='reset'){
 title='恢复示例画布'
 body=<><p>仅替换开场比较和分镜清单的内容。可撤销，空白画布不受影响。</p><button className="solid" onClick={()=>{update(initial());close();setTimeout(fit,100)}}>恢复原始示例</button></>
 }else if(type==='legal'){
 title='开源许可与版权'
 body=<pre>{document.querySelector('#notices').textContent}</pre>
 }else{
 title='试试这张灵感画布'
 body=<><p>开场比较与空白画布是两种独立演示，内容不互传。示例图片由 AI 生成，未连接工作台、客户资料或付费服务。</p>
 <ol><li>选择 A、B、C 的开头，点画面右下角换镜头。可直接改写开头和正文。</li><li>拖动卡片与空白区，滚轮缩放。用画布上方的「便签」记录想法，从开头底部圆点拖到便签顶端可关联。</li><li>切换分镜清单进行逐项比较，交接预览可下载标题和脚本。</li><li>空白画布仅在内存中保留，刷新即清空。开场比较请只在一个标签页编辑。浏览器允许时自动保存到此文件的本地存储。更换浏览器或移动文件可能丢失演示草稿，请勿填入客户信息。</li></ol>
 <div className="actions"><button onClick={()=>open('legal')}>开源许可</button><button onClick={()=>open('reset')}>恢复开场示例</button></div></>
 }
 return <dialog ref={dlg} onCancel={close} onClick={e=>{if(e.target===dlg.current)close()}}><section><div className="line"><h2>{title}</h2><IconBtn label="关闭" onClick={close}><X/></IconBtn></div>{body}</section></dialog>
}
function App(){
 const [board,set]=useState(restore),[dark,toggle]=useState(false),[mode,view]=useState(window.innerWidth<700?"list":"board"),[dialog,open]=useState(''),[msg,say]=useState(''),[stored,storage]=useState(true)
 const [freeReady,initFree]=useState(false)
 const disk=useRef(undefined),[changedElsewhere,conflict]=useState(false)
 const prev=useRef([]),next=useRef([]),group=useRef(['',0]),[zoom,setZoom]=useState(1),flow=useReactFlow(),zone=useRef()
 const update=(patch,id='')=>{
  const now=Date.now()
  if(!id||group.current[0]!==id||now-group.current[1]>850)prev.current=[...prev.current.slice(-59),board]
  group.current=[id,now];next.current=[];set({...board,...patch})
 }
 const recall=(from,to)=>{if(from.current.length){to.current.push(board);group.current=['',0];set(from.current.pop())}}
 const back=()=>recall(prev,next),forward=()=>recall(next,prev)
 const fit=useCallback(()=>{if(zone.current?.offsetWidth>0&&zone.current?.offsetHeight>0&&mode==='board')flow.fitView({...fitOptions,duration:window.innerWidth<760?0:230})},[flow,mode])
 useEffect(()=>{
  function notify(e){if(e.key===key&&e.newValue!==disk.current)conflict(true)}
  window.addEventListener('storage',notify)
  return ()=>window.removeEventListener('storage',notify)
 },[])
 useEffect(()=>{try{
  const prior=localStorage.getItem(key)
  if(changedElsewhere||(disk.current!==undefined&&prior!==disk.current)){conflict(true);return}
  const nextRaw=JSON.stringify(board)
  localStorage.setItem(key,nextRaw);disk.current=nextRaw;storage(true)
 }catch{storage(false)}},[board,changedElsewhere])
 useEffect(()=>{if(msg){const t=setTimeout(()=>say(''),3300);return ()=>clearTimeout(t)}},[msg])
 useEffect(()=>{function handle(e){
  if(e.isComposing||dialog||mode==='free'||/INPUT|TEXTAREA/.test(e.target.tagName))return
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?forward():back()}
  if(e.key==='0'&&mode==='board')fit()
 };window.addEventListener('keydown',handle);return ()=>window.removeEventListener('keydown',handle)})
 useEffect(()=>{let t;const refit=()=>{clearTimeout(t);t=setTimeout(fit,180)};window.addEventListener('resize',refit);return ()=>{clearTimeout(t);window.removeEventListener('resize',refit)}},[fit])
 const baseNodes=useMemo(()=>Object.entries(board.pos).map(([id,[x,y]])=>({id,type:id==='source'?'source':marks.includes(id)?'proposal':'note',position:{x,y},data:{i:marks.indexOf(id)},deletable:false,selectable:false})),[board.pos])
 const [cards,nodeSet,drag]=useNodesState(baseNodes)
 useEffect(()=>{nodeSet(old=>baseNodes.map(n=>{const b=old.find(t=>t.id===n.id);return b?{...b,position:n.position,dragging:false}:n}))},[baseNodes])
 const lines=useMemo(()=>[...marks.map((target,i)=>({id:'l'+target,source:'source',target,selectable:false,style:{stroke:i===board.pick?'var(--amber)':'var(--wire)',strokeWidth:i===board.pick?2.2:1.5}})),...board.lines.map(l=>({...l,style:{stroke:'var(--amber)',strokeDasharray:'5 4'}}))],[board.pick,board.lines])
 const addNote=()=>{
 const id='n'+Date.now()
 let n=0
 const cells=Object.entries(board.pos).map(([key,[x,y]])=>[x,y,key==='source'?504:key.startsWith('n')?260:296,key==='source'?146:key.startsWith('n')?152:346])
 while(cells.some(([x,y,w,h])=>{const left=35+n%3*332,top=610+Math.floor(n/3)*175;return left<x+w+10&&left+270>x&&top<y+h+10&&top+162>y}))n++
 update({notes:[...board.notes,{id,text:''}],pos:{...board.pos,[id]:[35+n%3*332,610+Math.floor(n/3)*175]}})
 setTimeout(fit,120);say('从开头底部圆点拖到便签顶端即可关联')
 }
 
 const dragEnd=(_,n)=>{update({pos:{...board.pos,[n.id]:[n.position.x,n.position.y]}})}
 const connect=line=>{if(!marks.includes(line.source)||!line.target?.startsWith('n'))return;update({lines:addEdge(line,board.lines.filter(x=>x.target!==line.target))})}
 return <Ctx.Provider value={{board,update,open,fit,say}}><div className={'app'+(dark?' dark':'')}>
 <header><div className="brand"><div className="logo"><Stack weight="duotone" size={25}/></div><b>云屿剪辑台</b><CaretRight/><span>灵感画布</span></div>
 <nav><button className={mode==='free'?'active':''} onClick={()=>{initFree(true);view('free')}}><Stack/>空白画布</button><button className={mode==='board'?'active':''} onClick={()=>view('board')}><TreeStructure/>开场比较</button><button className={mode==='list'?'active':''} onClick={()=>view('list')}><ListBullets/>分镜清单</button></nav>
 <div className="settings"><button className="offline" onClick={()=>open('help')}><CloudSlash/>离线原型</button><IconBtn label={dark?'切换日间':'切换暗房'} onClick={()=>toggle(!dark)}>{dark?<Sun/>:<MoonStars/>}</IconBtn><IconBtn label="使用帮助" onClick={()=>open('help')}><Question/></IconBtn></div></header>
 {freeReady&&<div className={mode==='free'?'freeView':'gone'} inert={mode!=='free'}><Free active={mode==='free'} dark={dark}/></div>}
 <main className={mode==='free'?'gone':''} inert={mode==='free'}><div className="desktop">
 <div className="boardtop"><div><input aria-label="画布名" maxLength={35} value={board.title} onChange={e=>update({title:e.target.value},'title')}/><div className="summary"><span>婚礼短片</span><i/> 3 组开场 <i/> {changedElsewhere?'多窗口冲突 · 已暂停保存':stored?'演示稿本地暂存':'临时浏览 · 无法自动保存'}</div></div>
 <div className="edits"><IconBtn label="撤销" disabled={!prev.current.length} onClick={back}><ArrowCounterClockwise/></IconBtn><IconBtn label="重做" disabled={!next.current.length} onClick={forward}><ArrowClockwise/></IconBtn><button className="noteAdd" onClick={mode==='board'?addNote:()=>open('sim')}>{mode==='board'?<><Plus/>便签</>:<><Flask/>模拟生成</>}</button></div>
 </div>
 <div className={'surface'+(mode==='list'?' hidden':'')} ref={zone} inert={mode==='list'} aria-hidden={mode==='list'}>
 <ReactFlow id="openings" colorMode={dark?'dark':'light'} nodes={cards} edges={lines} fitView fitViewOptions={fitOptions} nodeTypes={types} onNodesChange={drag} onNodeDragStop={dragEnd} onConnect={connect} onEdgesChange={()=>{}} minZoom={.1} maxZoom={2.6} deleteKeyCode={null} onMove={(_,v)=>setZoom(v.zoom)} onInit={r=>setTimeout(()=>setZoom(r.getZoom()),170)} proOptions={{hideAttribution:true}} zoomOnDoubleClick={false} edgesReconnectable={false} selectionOnDrag={false} nodesFocusable={false}>
 <Background gap={21} size={1.02} color="var(--dot)"/>
 </ReactFlow></div>
 {mode==='board'?<footer><span>拖动卡片或空白区，滚轮缩放</span><div className="zoom"><IconBtn label="缩小" onClick={()=>flow.zoomOut({duration:180})}><Minus/></IconBtn><button onClick={()=>flow.zoomTo(1,{duration:200})} title="原始尺寸">{Math.round(zoom*100)}%</button><IconBtn label="放大" onClick={()=>flow.zoomIn({duration:180})}><Plus/></IconBtn><IconBtn label="适应窗口" onClick={fit}><ArrowsOut/></IconBtn></div><button onClick={()=>open('reset')}>恢复示例</button></footer>:
 <div className="list"><p>三个开头共用正文，改动会同步到「开场比较」。</p>{board.cards.map((c,i)=><div key={i} className={i===board.pick?'selected':''}><button className="listshot" title="更换镜头" onClick={()=>open('frame'+i)}><Frame i={c.frame}/></button><div><small>{marks[i]}　{roles[i]}　·　{names[c.frame]}</small><textarea maxLength={42} aria-label={'清单开头 '+marks[i]} value={c.text} onChange={e=>update({cards:board.cards.map((x,n)=>i===n?{...x,text:e.target.value}:x)},'text'+i)}/></div><button className="choose" disabled={!c.text.trim()} onClick={()=>update({pick:i})}>{board.pick===i?'已选用':'选为开场'}</button></div>)}</div>}
 </div><Preview/></main>
 {dialog&&<Modal key={dialog} type={dialog} close={()=>open('')}/>}
 {msg&&<div className="toast" role="status">{msg}</div>}
 </div></Ctx.Provider>
}
createRoot(document.getElementById('root')).render(<ReactFlowProvider><App/></ReactFlowProvider>)
