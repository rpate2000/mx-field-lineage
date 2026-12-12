"use strict";
const get = (id) => document.getElementById(id);
const decisions = {
  pass: ["Pass", "All selected fields keep their meaning. Passes this lab’s release checks."],
  review: ["Hold for review", "A source value is ambiguous. Verify it before approving the conversion."],
  blocked: ["Block release", "A field lost information or changed meaning. Correct the mapping and retest."]
};
const states = {preserved:"Exact match",normalized:"Meaning kept",review:"Review needed",blocked:"Meaning changed"};
let current=window.LINEAGE[0], issues=false, expanded=null;
const make=(tag,cls,val)=>{const el=document.createElement(tag); if(cls)el.className=cls; if(val!==undefined)el.textContent=val; return el;};
const buttons=window.LINEAGE.map((item,index)=>{
 const b=make("button","case",item.title); b.type="button"; b.dataset.order=String(index+1).padStart(2,"0");
 b.onclick=()=>{current=item;expanded=null;render();}; get("cases").append(b); return b;
});
function renderRows(){
 const node=get("rows"); node.replaceChildren();
 const rows=current.rows.filter(r=>!issues || ["review","blocked"].includes(r.state));
 get("empty").hidden=!!rows.length;
 for(const field of rows){
   const box=make("article","field");
   const btn=make("button","row"); btn.type="button";
   btn.setAttribute("aria-expanded",String(expanded===field.key));
   btn.setAttribute("aria-controls","explain-"+field.key);
   const before=make("div","before"), mid=make("div","middle"), after=make("div","after");
   before.append(make("small",null,field.origin),make("code",null,field.before));
   mid.append(make("strong",null,field.label),make("span","status "+field.state,states[field.state]));
   after.append(make("small",null,field.path),make("code",null,field.after ?? "Not populated"));
   btn.append(before,mid,after);
   const details=make("div","explanation");
   details.id="explain-"+field.key; details.hidden=expanded!==field.key;
   details.append(make("strong",null,"How this was checked"),make("p",null,field.rule),make("p",null,field.evidence));
   btn.onclick=()=>{
     expanded=expanded===field.key?null:field.key; renderRows();
     [...node.querySelectorAll("button")].find(x=>x.getAttribute("aria-controls")===details.id)?.focus();
   };
   box.append(btn,details);node.append(box);
 }
}
function render(){
 buttons.forEach((b,i)=>b.setAttribute("aria-pressed", String(window.LINEAGE[i]===current)));
 get("scenario").textContent=current.title; get("subtitle").textContent=current.subtitle;
 const [title, decision]=decisions[current.gate]; get("gate").textContent=title; get("gate").className=current.gate;
 get("decision").textContent=decision;
 get("source").textContent=current.source; get("target").textContent=current.target;
 renderRows();
}
get("focus").onclick=()=>{
 issues=!issues;get("focus").textContent=issues?"Show all fields":"Show only issues";
 get("focus").setAttribute("aria-pressed",String(issues));renderRows();
};
get("download").onclick=()=>{
 const obj=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)+"\n"],{type:"application/json"}));
 const a=make("a"); a.href=obj; a.download="mx-lineage-"+current.id+".json"; a.click();setTimeout(()=>URL.revokeObjectURL(obj),5000);
};
render();
