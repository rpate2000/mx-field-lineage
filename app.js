"use strict";
const get = (id) => document.getElementById(id);
const decisions = {
  pass: ["Pass", "All selected fields keep their meaning. Passes this lab’s release checks."],
  review: ["Hold for review", "A source value is ambiguous. Verify it before approving the conversion."],
  blocked: ["Block release", "A field lost information or changed meaning. Correct the mapping and retest."]
};
const states = {preserved:"Exact match",normalized:"Meaning kept",review:"Review needed",blocked:"Meaning changed"};
let current=window.LINEAGE[0], issues=false, expanded=null, query="", edited=null;
const make=(tag,cls,val)=>{const el=document.createElement(tag); if(cls)el.className=cls; if(val!==undefined)el.textContent=val; return el;};
const buttons=window.LINEAGE.map((item,index)=>{
 const b=make("button","case",item.title); b.type="button"; b.dataset.order=String(index+1).padStart(2,"0");
 b.onclick=()=>{current=item;edited=null;expanded=null;primeTrial();render();}; get("cases").append(b); return b;
});
function renderRows(){
 const node=get("rows"); node.replaceChildren();
 const rows=active().rows.filter(r=>(!issues || ["review","blocked"].includes(r.state)) && (!query || [r.label,r.origin,r.path,r.before,r.after].join(" ").toLowerCase().includes(query)));
 get("empty").textContent=query?"No fields match that search and issue filter.":"No issues in this case. All five selected fields passed the lab checks.";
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
 const item=active();
 get("scenario").textContent=item.title; get("subtitle").textContent=item.subtitle;
 const [title, decision]=decisions[item.gate]; get("gate").textContent=title; get("gate").className=current.gate;
 get("decision").textContent=decision;
 get("source").textContent=item.source; get("target").textContent=item.target;
 renderRows();
}
get("focus").onclick=()=>{
 issues=!issues;get("focus").textContent=issues?"Show all fields":"Show only issues";
 get("focus").setAttribute("aria-pressed",String(issues));renderRows();
};
get("download").onclick=()=>{
 const obj=URL.createObjectURL(new Blob([JSON.stringify(active(),null,2)+"\n"],{type:"application/json"}));
 const a=make("a"); a.href=obj; a.download="mx-lineage-"+active().id+".json"; a.click();setTimeout(()=>URL.revokeObjectURL(obj),5000);
};
const active=()=>edited ?? current;
const trial=get("trial-value"), choice=get("trial-field");
function primeTrial(){
 const field=active().rows.find(f=>f.key===choice.value);
 trial.value=field.after ?? "";
 get("trial-format").textContent=choice.value==="value"?"Format: three-letter currency and non-negative decimal amount, e.g. CAD 12450.00. An invalid value blocks release; it is not written to XML.":"Clear the value to omit the target field.";
}
function normalizeMoney(input){
 const found=input.match(/^([A-Z]{3}) +([0-9]+)(?:[.]([0-9]+))?$/);
 if(!found)return null;
 return [found[1],found[2].replace(/^0+(?=\d)/,"") + "."+(found[3]??"").replace(/0+$/,"")].join(" ");
}
trial.addEventListener("input",()=>{
 const key=choice.value, field=current.rows.find(f=>f.key===key), text=trial.value;
 const item=structuredClone(current);
 const changed=item.rows.find(f=>f.key===key);
 changed.after=text||null;
 const elementPaths={value:"IntrBkSttlmAmt",town:"TwnNm",country:"Ctry",id:"EndToEndId",note:"Ustrd"};
 const parents={value:"CdtTrfTxInf",town:"PstlAdr",country:"PstlAdr",id:"PmtId",note:"RmtInf"};
 const xml=new DOMParser().parseFromString(current.target,"application/xml"), el=xml.querySelector(elementPaths[key]);
 let valid=key!=="value" || Boolean(normalizeMoney(text));
 if (!valid || !text) el?.remove();
 else {
   const target=el??xml.querySelector(parents[key]).appendChild(xml.createElement(elementPaths[key]));
   if(key==="value"){const [ccy,amount]=text.split(/ +/);target.setAttribute("Ccy",ccy);target.textContent=amount;}
   else target.textContent=text;
 }
 if(key==="value"){
   const old=normalizeMoney(field.before.replace(",","."));
   const equivalent=valid && normalizeMoney(text)===old;
   changed.state=equivalent?"normalized":"blocked";
   changed.evidence=equivalent?"The edited currency and exact amount are equivalent to the source.":valid?"The edited currency or amount no longer matches the source.":"The edited value is not in the required currency-and-decimal format and was omitted from XML.";
 }else if(key==="town" || key==="country"){
   const baseline=field.before.split(" / ")[key==="town"?0:1];
   if(field.state==="review"){
     changed.state=text?"blocked":"review";
     changed.evidence=text?"The target now asserts a town or country that the source does not independently verify.":"The target leaves this value blank because the source is ambiguous.";
   } else {
     changed.state=text===baseline?"normalized":"blocked";
     changed.evidence=text===baseline?"The target matches the explicit source address component.":"The target no longer preserves the explicit source address component.";
   }
 }else {
   changed.state=text===field.before?"preserved":"blocked";
   changed.evidence=text===field.before?"The edited target exactly matches the original source.":"The edited target no longer preserves this source text.";
 }
 item.gate=item.rows.some(f=>f.state==="blocked")?"blocked":item.rows.some(f=>f.state==="review")?"review":"pass";
 item.id="what-if-"+current.id;item.title=current.title+" · What-if";item.subtitle="Isolated edit: "+changed.label+". Original scenario data is unchanged.";
 item.target=new XMLSerializer().serializeToString(xml);
 item.what_if={baseline:current.id,field:key,edited_value:text};
 edited=item;
 render();
});
choice.addEventListener("change",()=>{edited=null;primeTrial();render();});
get("trial-reset").onclick=()=>{edited=null;primeTrial();render();};
get("field-search").addEventListener("input",e=>{query=e.target.value.toLowerCase().trim();renderRows();});
primeTrial();
render();
