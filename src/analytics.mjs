export const kind=(e)=>e.type?.name
export const loc=(e)=> Array.isArray(e.location)&&e.location.length>=2
export const completed=(e)=>kind(e)==="Pass"&&!e.pass?.outcome
export const end=(e)=>kind(e)==="Pass"?e.pass?.end_location:e.carry?.end_location
export const move=(e)=>loc(e)&&Array.isArray(end(e))&&(completed(e)||kind(e)==="Carry")
export const progress=(e)=>move(e)&&end(e)[0]-e.location[0]>=10
export const entry=(e)=>move(e)&&e.location[0]<80&&end(e)[0]>=80
export const goal=(e)=>kind(e)==="Shot"&&e.shot?.outcome?.name==="Goal"
export const shotXg=(e)=>Number(e.shot?.statsbomb_xg)||0
export const player=(e)=>e.player?.name||""
export function summary(a){
 const p=a.filter(e=>kind(e)==="Pass"), c=p.filter(completed), s=a.filter(e=>kind(e)==="Shot")
 return {pass:p.length, comp:c.length, acc:p.length?100*c.length/p.length:0, shots:s.length,xg:s.reduce((n,e)=>n+shotXg(e),0), prog:a.filter(progress).length, entries:a.filter(entry).length, pressure:a.filter(e=>kind(e)==="Pressure").length, goals:s.filter(goal).length}
}
