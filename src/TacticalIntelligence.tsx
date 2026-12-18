import * as React from "react"
import { kind, loc, completed, end, progress, entry, goal, shotXg, player, summary } from "./analytics.mjs"

type Props = { language?: string; initialMatch?: string; initialView?: string; style?: React.CSSProperties }
type E = any
const C = { bg:"#0B1518", card:"#14282B", inset:"#0E2023", line:"#294348", text:"#EFF7F3", muted:"#B5C9C6", lime:"#C0ED78", blue:"#8DB9D9", pitch:"#183A35" }
const matches = [
  {id:3943043, date:"14.07.2024", rival:"England", es:"Inglaterra", score:"2–1", stage:"Final", stageES:"Final"},
  {id:3942752, date:"09.07.2024", rival:"France", es:"Francia", score:"2–1", stage:"Semi-final", stageES:"Semifinal"},
  {id:3942226, date:"05.07.2024", rival:"Germany", es:"Alemania", score:"2–1", stage:"Quarter-final", stageES:"Cuartos"},
  {id:3941018, date:"30.06.2024", rival:"Georgia", es:"Georgia", score:"4–1", stage:"Round of 16", stageES:"Octavos"},
  {id:3930179, date:"24.06.2024", rival:"Albania", es:"Albania", score:"1–0", stage:"Group stage", stageES:"Fase de grupos"},
  {id:3930172, date:"20.06.2024", rival:"Italy", es:"Italia", score:"1–0", stage:"Group stage", stageES:"Fase de grupos"},
  {id:3930160, date:"15.06.2024", rival:"Croatia", es:"Croacia", score:"3–0", stage:"Group stage", stageES:"Fase de grupos"},
]
const BASE="https://raw.githubusercontent.com/hudl/open-data/master/"
const cache = new Map<number,{events:E[];names:Record<string,string>;numbers:Record<string,number>}>()
const carryColour="#74D3C3"
const card:React.CSSProperties={background:C.card,border:"1px solid "+C.line,borderRadius:14,padding:16,minWidth:0,boxSizing:"border-box"}
const control:React.CSSProperties={border:"1px solid "+C.line,borderRadius:8,padding:"10px 12px",background:C.inset,color:C.text,fontFamily:"inherit",fontSize:13,minWidth:0,width:"100%",boxSizing:"border-box"}
const button:React.CSSProperties={...control,width:"auto",cursor:"pointer",fontWeight:650}
const row:React.CSSProperties={display:"flex",flexWrap:"wrap",gap:8,alignItems:"center"}
function Pitch({children, label}:{children:React.ReactNode;label:string}){
 return <svg viewBox="-3 -3 126 86" role="img" aria-label={label} style={{width:"100%",height:"auto",display:"block",background:C.pitch,borderRadius:10}}>
  {Array.from({length:6},(_,i)=><rect key={i} x={i*20} y={0} width={20} height={80} fill={i%2?"#1D4139":"#193A35"}/>)}
  <g stroke="#86ADA4" strokeWidth=".35" fill="none" opacity=".8"><rect x="0" y="0" width="120" height="80"/><path d="M60 0V80 M0 18H18V62H0 M120 18H102V62H120 M0 30H6V50H0 M120 30H114V50H120 M0 36H-2V44H0 M120 36H122V44H120"/><circle cx="60" cy="40" r="10"/><circle cx="12" cy="40" r=".6" fill="#86ADA4"/><circle cx="108" cy="40" r=".6" fill="#86ADA4"/><circle cx="60" cy="40" r=".5" fill="#86ADA4"/><path d="M18 32 A10 10 0 0 1 18 48 M102 32 A10 10 0 0 0 102 48"/></g>
  {children}
 </svg>
}
function Timeline({a,b,en,fmt}:{a:E[];b:E[];en:boolean;fmt:(n:number,d?:number)=>string}){
 const maxMinute=Math.max(90,...a.map(e=>(e.minute||0)+(e.second||0)/60),...b.map(e=>(e.minute||0)+(e.second||0)/60)), maxXg=Math.max(.5,summary(a).xg,summary(b).xg)*1.12
 const X=(n:number)=>14+n/maxMinute*284,Y=(n:number)=>84-n/maxXg*65
 function line(es:E[]){let u=0,last=0;let points="M"+X(0)+" "+Y(0);const dots:any[]=[];for(const e of es.filter(e=>kind(e)==="Shot").sort((x,y)=>x.index-y.index)){u+=shotXg(e);last=e.minute+(e.second||0)/60;points+=" H"+X(last)+" V"+Y(u);if(goal(e))dots.push({x:X(last),y:Y(u),p:player(e)})};return {path:points+" H"+X(maxMinute),dots}}
 const A=line(a),B=line(b)
 return <svg viewBox="0 0 310 100" style={{width:"100%",height:"auto",display:"block"}} role="img" aria-label={en?"Cumulative expected goals by minute":"Goles esperados acumulados por minuto"}>
  {[0,.25,.5,.75,1].map((v,i)=><g key={v}><line x1="14" x2="298" y1={Y(maxXg*v)} y2={Y(maxXg*v)} stroke={C.line} strokeWidth=".4"/><text x="12" y={Y(maxXg*v)+1} textAnchor="end" fontSize="5.6" fill={C.muted}>{fmt(maxXg*v,1)}</text></g>)}
  {[0,15,30,45,60,75,90,...(maxMinute>100?[120]:[])].map(m=><g key={m}><line x1={X(m)} x2={X(m)} y1="14" y2="84" stroke={C.line} strokeWidth=".4"/><text x={X(m)} y="93" textAnchor="middle" fill={C.muted} fontSize="6">{m}′</text></g>)}
  {[{line:A,col:C.lime},{line:B,col:C.blue}].map((d,i)=><g key={i}><path d={d.line.path} stroke={d.col} strokeWidth="1.25" fill="none"/>{d.line.dots.map((p,j)=><circle key={j} cx={p.x} cy={p.y} r="2" fill={d.col} stroke={C.bg} strokeWidth=".45"><title>{p.p}</title></circle>)}</g>)}
 </svg>
}

export default function TacticalIntelligence({language="Español", initialMatch="3943043",initialView="network",style}:Props){
 const en = /^en/i.test(language)
 const t=(es:string,enText:string)=>en?enText:es
 const fmt=(n:number,d=0)=>n.toLocaleString(en?"en-GB":"es-ES",{minimumFractionDigits:d,maximumFractionDigits:d})
 const [id,setId]=React.useState(Number(initialMatch)||matches[0].id),[data,setData]=React.useState<E[]>([]),[names,setNames]=React.useState<Record<string,string>>({}),[numbers,setNumbers]=React.useState<Record<string,number>>({}),[loadedID,setLoadedID]=React.useState(0),[error,setError]=React.useState(false),[retry,setRetry]=React.useState(0)
 const [focus,setFocus]=React.useState("Spain"),[period,setPeriod]=React.useState("all"),[mode,setMode]=React.useState(initialView),[selected,setSelected]=React.useState(""),[openPlay,setOpenPlay]=React.useState(false)
 React.useEffect(()=>{const n=Number(initialMatch);if(matches.some(x=>x.id===n)){setId(n);setFocus("Spain");setPeriod("all");setSelected("")}},[initialMatch])
 React.useEffect(()=>setMode(initialView),[initialView])
 const m=matches.find(x=>x.id===id)||matches[0]
 const short=(s:string)=>names[s]||s
 const teamName=(s:string)=>s==="Spain"?t("España","Spain"):s===m.rival?t(m.es,m.rival):s
 React.useEffect(()=>{
  let alive=true;const c=new AbortController();setError(false)
  const cached=cache.get(id)
  if(cached){setData(cached.events);setNames(cached.names);setNumbers(cached.numbers);setLoadedID(id);return ()=>{alive=false}}
  const timeout=setTimeout(()=>c.abort(),20000)
  Promise.all([fetch(BASE+"data/events/"+id+".json",{signal:c.signal}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()}),fetch(BASE+"data/lineups/"+id+".json",{signal:c.signal}).then(r=>r.ok?r.json():[]).catch(()=>[]) ]).then(([events,lineups])=>{if(!Array.isArray(events)||!events.length)throw Error("No events");const nick:Record<string,string>={},nums:Record<string,number>={};for(const team of lineups||[])for(const p of team.lineup||[]){nick[p.player_name]=p.player_nickname||p.player_name;if(typeof p.jersey_number==="number")nums[p.player_name]=p.jersey_number;}cache.set(id,{events,names:nick,numbers:nums});if(alive){setData(events);setNames(nick);setNumbers(nums);setLoadedID(id)}}).catch(()=>{if(alive)setError(true)}).finally(()=>clearTimeout(timeout))
  return ()=>{alive=false;c.abort();clearTimeout(timeout)}
 },[id,retry])
 const all=loadedID===id?data:[]
 const filtered=all.filter(e=>(period==="all"||(period==="et"?e.period===3||e.period===4:e.period===Number(period)))&&(!openPlay||e.play_pattern?.name==="Regular Play"))
 const a=filtered.filter(e=>e.team?.name==="Spain"),b=filtered.filter(e=>e.team?.name===m.rival),active=focus==="Spain"?a:b
 const A=summary(a),B=summary(b)
 const teamEvents=selected?active.filter(e=>player(e)===selected):active
 const players=[...new Set(active.map(player).filter(Boolean))].sort((a,b)=>a.localeCompare(b))
 const modeNames:any={progress:t("Progresión","Progression"),pass:t("Pases completados","Completed passes"),network:t("Red de pases","Pass network"),pressure:t("Presiones","Pressures"),shots:t("Mapa de tiros","Shot map")}
 const sample=teamEvents.filter(e=>mode==="progress"?progress(e):mode==="pass"?completed(e)&&loc(e)&&Array.isArray(end(e)):mode==="pressure"?kind(e)==="Pressure"&&loc(e):mode==="shots"?kind(e)==="Shot"&&loc(e):false)
 const colour=focus==="Spain"?C.lime:C.blue
 const counts:Record<string,number>={};for(const e of sample){const key=Math.min(11,Math.floor(e.location[0]/10))+":"+Math.min(7,Math.floor(e.location[1]/10));counts[key]=(counts[key]||0)+1}
 const maxCount=Math.max(1,...Object.values(counts))
 const nodes:Record<string,{x:number;y:number;n:number;name:string}>={},edges:Record<string,{a:string;b:string;n:number}>={}
 function note(n:string,xy:number[]){if(!n||!Array.isArray(xy))return;const p=nodes[n]||(nodes[n]={x:0,y:0,n:0,name:n});p.x+=xy[0];p.y+=xy[1];p.n++}
 for(const e of active.filter(e=>completed(e)&&loc(e)&&Array.isArray(end(e)))){const p=player(e),q=e.pass?.recipient?.name||"";note(p,e.location);note(q,end(e));if(p&&q){const key=[p,q].sort().join("|");const edge=edges[key]||(edges[key]={a:p,b:q,n:0});edge.n++}}
 const visible=Object.values(nodes).filter(p=>p.n>=6).sort((a,b)=>(numbers[a.name]||999)-(numbers[b.name]||999)||a.name.localeCompare(b.name)); const nodeLabel=(p:{name:string})=>numbers[p.name]!==undefined?String(numbers[p.name]):short(p.name).split(" ").map(w=>w[0]).slice(0,3).join("");
 const radiusFor=(p:typeof visible[number])=>{const nearest=Math.min(999,...visible.filter(q=>q.name!==p.name).map(q=>Math.hypot(p.x/p.n-q.x/q.n,p.y/p.n-q.y/q.n))); return Math.max(.45,Math.min(2.75,1.45+Math.sqrt(p.n)*.12,nearest/2-.17))};
 const visibleNames=new Set(visible.map(p=>p.name))
 const links=Object.values(edges).filter(e=>e.n>=3&&visibleNames.has(e.a)&&visibleNames.has(e.b)&&(!selected||e.a===selected||e.b===selected))
 const ranked=players.map(p=>({p,...summary(active.filter(e=>player(e)===p))})).sort((x,y)=>y.prog-x.prog||y.comp-x.comp)
 
 const stats=[{label:"xG",v:A.xg,w:B.xg,d:2},{label:t("Tiros","Shots"),v:A.shots,w:B.shots},{label:t("Pases completados","Completed passes"),v:A.comp,w:B.comp},{label:t("Pases intentados","Attempted passes"),v:A.pass,w:B.pass},{label:t("Precisión de pase","Pass accuracy"),v:A.acc,w:B.acc,d:1,suffix:"%"},{label:t("Acciones progresivas","Progressive actions"),v:A.prog,w:B.prog},{label:t("Entradas último tercio","Final-third entries"),v:A.entries,w:B.entries},{label:t("Presiones","Pressures"),v:A.pressure,w:B.pressure}]
 const label=(title:string,child:React.ReactNode)=><label style={{display:"grid",gap:5,flex:"1 1 180px",minWidth:0,color:C.muted,fontSize:12,fontWeight:700}}>{title}{child}</label>
 const switchMatch=(n:number)=>{setId(n);setFocus("Spain");setPeriod("all");setSelected("")}
 const section=(title:string,desc?:string)=><div style={{marginBottom:12}}><h2 style={{fontSize:20,lineHeight:1.2,margin:"0 0 5px",fontFamily:"Space Grotesk, Inter, sans-serif"}}>{title}</h2>{desc&&<div style={{color:C.muted,fontSize:12,lineHeight:1.5}}>{desc}</div>}</div>
 return <main style={{...style,width:"100%",height:"auto",background:C.bg,color:C.text,boxSizing:"border-box",fontFamily:"Inter, sans-serif",fontSize:14,display:"grid",gap:14}}>
  <section style={{...card,background:"linear-gradient(130deg,#1B3936,#14282B 65%)",display:"grid",gap:12}}>
   <div style={{...row,justifyContent:"space-between"}}><span style={{fontSize:12,color:C.lime,fontWeight:750,letterSpacing:1}}>{t("EUROCOPA 2024 · ESTUDIO DE CASO","EURO 2024 · CASE STUDY")}</span><span style={{fontSize:12,color:C.muted}}>{m.date} · {t(m.stageES,m.stage)}</span></div>
   <div style={{display:"flex",alignItems:"center",justifyContent:"center",flexWrap:"wrap",gap:16,textAlign:"center"}}><div style={{flex:"1 1 84px",fontSize:20,fontWeight:750,color:C.lime}}>{teamName("Spain")}</div><div style={{fontSize:44,fontWeight:800,fontVariantNumeric:"tabular-nums",letterSpacing:-1.6}}>{m.score}</div><div style={{flex:"1 1 84px",fontSize:20,fontWeight:750,color:C.blue}}>{teamName(m.rival)}</div></div>
   <div style={row}>{label(t("Partido","Match"),<select style={control} value={id} onChange={e=>switchMatch(Number(e.target.value))}>{matches.map(x=><option key={x.id} value={x.id}>{t(x.stageES,x.stage)} · {t(x.es,x.rival)} ({x.score})</option>)}</select>)}
    {label(t("Periodo","Period"),<select style={control} value={period} onChange={e=>{setPeriod(e.target.value);setSelected("")}}><option value="all">{t("Partido completo","Full match")}</option><option value="1">{t("Primera parte","First half")}</option><option value="2">{t("Segunda parte","Second half")}</option>{m.rival==="Germany"&&<option value="et">{t("Prórroga","Extra time")}</option>}</select>)}
    {label(t("Fase de juego","Play pattern"),<select style={control} value={openPlay?"regular":"all"} onChange={e=>{setOpenPlay(e.target.value==="regular");setSelected("")}}><option value="all">{t("Todos los eventos","All events")}</option><option value="regular">{t("Juego regular (StatsBomb)","Regular play (StatsBomb)")}</option></select>)}
   </div>
   <div style={{...row,justifyContent:"space-between"}}><span style={{fontSize:12,color:C.muted}}>{t("Marcador final · España a la izquierda","Full-time score · Spain on the left")}</span><button style={button} onClick={()=>{setPeriod("all");setOpenPlay(false);setSelected("");setFocus("Spain");setMode(initialView)}}>{t("Restablecer filtros","Reset filters")}</button></div>
  </section>
  {loadedID!==id?<section style={{...card,minHeight:300,display:"grid",placeItems:"center",textAlign:"center"}}><div><h2 style={{fontSize:22}}>{error?t("No se pudieron cargar los eventos","Could not load the match events"):t("Cargando eventos reales…","Loading real match events…")}</h2><p style={{color:C.muted}}>{t("Fuente: repositorio abierto de StatsBomb.","Source: StatsBomb Open Data.")}</p>{error&&<button style={{...button,background:C.lime,color:C.bg}} onClick={()=>setRetry(x=>x+1)}>{t("Reintentar","Try again")}</button>}</div></section>:<>
  <section style={card}>{section(t("Comparación táctica","Tactical comparison"),t("Métricas de ambos equipos para el periodo y patrón de juego seleccionados.","Both teams' metrics for the selected period and play pattern."))}
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,clamp(145px,23%,235px)),1fr))",gap:9}}>{stats.map(s=><div key={s.label} style={{background:C.inset,borderRadius:9,padding:11,display:"grid",gap:8}}><span style={{fontSize:12,color:C.muted}}>{s.label}</span><div style={{display:"flex",justifyContent:"space-between",fontSize:20,fontWeight:750}}><span style={{color:C.lime}}>{fmt(s.v,s.d)}{s.suffix||""}</span><span style={{color:C.blue}}>{fmt(s.w,s.d)}{s.suffix||""}</span></div><div style={{display:"flex",gap:3}}><div style={{height:5,flex:Math.max(.001,s.v),background:C.lime,borderRadius:5}}/><div style={{height:5,flex:Math.max(.001,s.w),background:C.blue,borderRadius:5}}/></div></div>)}</div>
   <div style={{...row,marginTop:10,fontSize:12}}><span style={{color:C.lime}}>● {teamName("Spain")}</span><span style={{color:C.blue}}>● {teamName(m.rival)}</span><span style={{marginLeft:"auto",color:C.muted}}>{fmt(filtered.length)} {t("eventos en el filtro","filtered events")}</span></div>
  </section>
  <section style={card}>{section(t("Explorador espacial","Spatial explorer"),t("Coordenadas normalizadas del equipo seleccionado. Ataca de izquierda a derecha.","Normalised team coordinates. Attacks from left to right."))}
   <div style={{...row,marginBottom:10}}>{["Spain",m.rival].map(s=><button key={s} onClick={()=>{setFocus(s);setSelected("")}} style={{...button,background:focus===s?colour:C.inset,color:focus===s?C.bg:C.text}}>{teamName(s)}</button>)}</div>
   <div style={{...row,marginBottom:12}}>{Object.entries(modeNames).map(([v,name])=><button key={v} onClick={()=>setMode(v)} style={{...button,fontSize:12,background:mode===v?"#30483F":C.inset,borderColor:mode===v?C.lime:C.line,color:mode===v?C.lime:C.text}}>{String(name)}</button>)}</div>
   {label(t("Jugador","Player"),<select style={control} value={selected} onChange={e=>setSelected(e.target.value)}><option value="">{t("Todos los jugadores","All players")}</option>{players.map(p=><option key={p} value={p}>{short(p)}</option>)}</select>)}
   <div style={{marginTop:12}}><Pitch label={modeNames[mode]}>
    {mode==="pressure"&&Object.entries(counts).map(([k,n])=>{const [x,y]=k.split(":").map(Number);return <rect key={k} x={x*10} y={y*10} width="10" height="10" fill={colour} opacity={.12+.78*n/maxCount}><title>{n} {t("presiones","pressures")}</title></rect>})}
    {(mode==="progress"||mode==="pass")&&sample.map((e,i)=><g key={e.id||i}><line x1={e.location[0]} y1={e.location[1]} x2={end(e)[0]} y2={end(e)[1]} stroke={kind(e)==="Carry"?carryColour:colour} strokeWidth={mode==="progress" ? .32 : .22} opacity={mode==="progress" ? .65 : .24}/><circle cx={end(e)[0]} cy={end(e)[1]} r=".5" fill={kind(e)==="Carry"?carryColour:colour} opacity=".7"><title>{player(e)} · {e.minute}′</title></circle></g>)}
    {mode==="shots"&&sample.map((e,i)=><circle key={e.id||i} cx={e.location[0]} cy={e.location[1]} r={1.2+Math.sqrt(shotXg(e))*4.8} fill={goal(e)?colour:"#173B34"} stroke={colour} strokeWidth=".6" opacity=".95"><title>{player(e)} · {e.minute}′ · xG {fmt(shotXg(e),2)} · {goal(e)?t("Gol","Goal"):t("Sin gol","No goal")}</title></circle>)}
    {mode==="network"&&links.map((e,i)=>{const p=nodes[e.a],q=nodes[e.b];return <line key={i} x1={p.x/p.n} y1={p.y/p.n} x2={q.x/q.n} y2={q.y/q.n} stroke={colour} strokeWidth={Math.min(1.7,.18+e.n*.07)} opacity=".47"><title>{short(e.a)} / {short(e.b)} · {e.n}</title></line>})}
    {mode==="network"&&visible.map(p=><g key={p.name} onClick={()=>setSelected(selected===p.name?"":p.name)} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setSelected(selected===p.name?"":p.name)}}} aria-label={p.name} style={{cursor:"pointer",opacity:selected&&selected!==p.name ? 0.45 : 1}}><circle cx={p.x/p.n} cy={p.y/p.n} r={radiusFor(p)} fill={colour} stroke="#122722" strokeWidth=".26"><title>{p.name} · {p.n} {t("acciones de pase","passing involvements")}</title></circle>{radiusFor(p)>=.9&&<text x={p.x/p.n} y={p.y/p.n+Math.min(.78,radiusFor(p)*.3)} fontSize={Math.min(2.25,radiusFor(p)*1.06)} fontWeight="800" fill="#122722" textAnchor="middle" pointerEvents="none">{nodeLabel(p)}</text>}</g>)}
   </Pitch></div>
   <div style={{...row,justifyContent:"space-between",marginTop:9,fontSize:12,color:C.muted}}><b style={{color:colour}}>{mode==="network"?links.length+" "+t("conexiones","connections"):sample.length+" "+t("acciones","actions")}</b>
    <span>{mode==="pressure"?t("Más intenso = más presiones","Brighter = more pressures"):mode==="network"?t("≥3 pases entre la pareja · tamaño del nodo según implicación en pases (ajustado si coincide)","≥3 passes per pair · node size reflects passing involvement (adjusted if crowded)"):mode==="shots"?t("Tamaño = xG · relleno = gol","Size = xG · filled = goal"):mode==="progress"?t("Color del equipo: pase · turquesa: conducción · avance ≥10 u.","Team colour: pass · turquoise: carry · forward ≥10 units"):t("Pases exitosos · inicio y fin","Successful passes · start and end")}</span>
   </div>
   {mode==="network"&&<div style={{...row,marginTop:12}}>{visible.map(p=><button key={p.name} onClick={()=>setSelected(selected===p.name?"":p.name)} aria-pressed={selected===p.name} style={{...button,fontSize:11,padding:"6px 9px",color:selected===p.name?C.bg:C.text,background:selected===p.name?colour:C.inset}}><b style={{color:selected===p.name?C.bg:colour,marginRight:5}}>{nodeLabel(p)}</b>{short(p.name)}</button>)}</div>}
  </section>
  <section style={card}>{section(t("Evolución del xG","xG timeline"),t("Acumulación por minuto del partido completo, independientemente de los filtros.","Full-match cumulative xG by minute, independent of filters."))}<Timeline a={all.filter(e=>e.team?.name==="Spain")} b={all.filter(e=>e.team?.name===m.rival)} en={en} fmt={fmt}/><div style={{...row,fontSize:12}}><span style={{color:C.lime}}>● {teamName("Spain")}</span><span style={{color:C.blue}}>● {teamName(m.rival)}</span><span style={{color:C.muted,marginLeft:"auto"}}>{t("Punto = tiro convertido (no autogoles)","Dot = converted shot (excludes own goals)")}</span></div></section>
  <section style={card}>{section(t("Contribución individual","Individual contribution"),t("Selecciona un jugador para aislar sus acciones en el mapa. Orden por progresión y pases completados. Desplaza la tabla horizontalmente si lo necesitas.","Select a player to isolate their actions on the pitch. Sorted by progression and completed passes. Scroll the table horizontally if needed."))}
   <div style={{overflowX:"auto"}}><table style={{borderCollapse:"collapse",width:"100%",minWidth:480,fontSize:12,textAlign:"right",fontVariantNumeric:"tabular-nums"}}><thead><tr style={{color:C.muted}}>{[t("Jugador","Player"),t("Pases","Passes"),t("Progresión","Progression"),t("Últ. tercio","Final third"),t("Presiones","Pressures"),"xG"].map((x,i)=><th key={x} style={{padding:8,textAlign:i===0?"left":"right",borderBottom:"1px solid "+C.line}}>{x}</th>)}</tr></thead><tbody>{ranked.map(p=><tr key={p.p} style={{background:selected===p.p?"#284339":"transparent",borderBottom:"1px solid "+C.line}}><td style={{textAlign:"left",padding:6}}><button style={{...button,background:"transparent",border:"none",color:selected===p.p?C.lime:C.text,textAlign:"left",padding:"5px 2px"}} onClick={()=>setSelected(selected===p.p?"":p.p)}>{short(p.p)}</button></td><td>{p.comp}</td><td>{p.prog}</td><td>{p.entries}</td><td>{p.pressure}</td><td>{fmt(p.xg,2)}</td></tr>)}</tbody></table></div>
  </section>
  </>}
  <section style={{...card,background:C.inset}}>
   {section(t("Metodología y fuente","Methodology and source"))}
   <ul style={{paddingLeft:20,margin:"0 0 14px",color:C.muted,lineHeight:1.65,fontSize:12}}>
    <li>{t("Pases completados: eventos Pass sin outcome de error. Precisión = completados / intentados.","Completed passes: Pass events without an unsuccessful outcome. Accuracy = completed / attempts.")}</li>
    <li>{t("Progresión: pase completado o conducción con avance longitudinal ≥10 unidades en el campo normalizado 120 × 80. No equivale al criterio de otros proveedores.","Progression: completed pass or carry moving forward ≥10 units on the normalised 120 × 80 pitch. Not equivalent to other providers' definitions.")}</li>
    <li>{t("Entrada en último tercio: acción completada que inicia con x <80 y finaliza con x ≥80. Presión: evento Pressure registrado por StatsBomb.","Final-third entry: completed action starting at x <80 and ending at x ≥80. Pressure: StatsBomb-recorded Pressure event.")}</li>
    <li>{t("xG: suma de statsbomb_xg de los tiros del filtro. Las posiciones medias de red representan acciones de pase, no posiciones reales de tracking ni formación.","xG: sum of statsbomb_xg for filtered shots. Mean network positions represent passing events, not tracking-based positions or a formation.")}</li>
    <li>{t("Análisis descriptivo de eventos históricos. No permite inferir distancias, velocidad física ni posicionamiento continuo sin datos de tracking.","Descriptive analysis of historical events. Cannot infer distances, physical speed or continuous positioning without tracking data.")}</li>
   </ul>
   <div style={{...row,borderTop:"1px solid "+C.line,paddingTop:12}}><img src={BASE+"img/SB%20-%20Icon%20Lockup%20-%20Colour%20positive.png"} alt="StatsBomb" style={{width:104,maxHeight:42,objectFit:"contain",background:"#fff",padding:6,borderRadius:5}}/><a href="https://github.com/hudl/open-data" target="_blank" rel="noreferrer" style={{color:C.lime,fontSize:12,fontWeight:700}}>{t("Datos: StatsBomb Open Data · consulta el repositorio","Data: StatsBomb Open Data · view repository")} ↗</a></div>
  </section>
 </main>
}
