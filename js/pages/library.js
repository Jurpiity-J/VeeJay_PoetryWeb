import { poems as seed } from "../poems.data.js";
import { loadUserPoems } from "../store.js";
import { el, excerpt } from "../ui.js";
export default function Library({query={}}){
 const publicPoems=seed.filter(p=>p.content?.trim() && p.content.trim()!=="...");
 const local=loadUserPoems();
 const search=el("input",{class:"input",type:"search",placeholder:"Search words, titles, themes…","aria-label":"Search archive",value:query.q||""});
 const select=(label,options)=>el("select",{class:"input","aria-label":label},options.map(([value,text])=>el("option",{value,text})));
 const scope=select("Archive source",[["public","Published archive"],["private","My private poems"],["saved","Reading list"]]);
 const tag=select("Theme",[["","All themes"],...[...new Set([...publicPoems,...local].flatMap(p=>p.tags||[]))].sort().map(t=>[t,t])]);
 const sort=select("Sort poems",[["new","Newest first"],["old","Oldest first"],["az","Title A–Z"]]);
 const list=el("div",{class:"list"}), status=el("p",{class:"sub","aria-live":"polite"});
 const saved=()=>{try{return JSON.parse(localStorage.getItem("veejay.readingList")||"[]")}catch{return []}};
 if(["public","private","saved"].includes(query.scope))scope.value=query.scope;
 if(query.tag)tag.value=query.tag;
 function render(){
 const source=scope.value==="private"?local:scope.value==="saved"?publicPoems.filter(p=>saved().includes(p.id)):publicPoems;
 const q=search.value.trim().toLowerCase();
 const results=source.filter(p=>(!tag.value||(p.tags||[]).includes(tag.value))&&[p.title,p.content,p.collection,...(p.tags||[])].join(" ").toLowerCase().includes(q)).sort((a,b)=>sort.value==="az"?a.title.localeCompare(b.title):sort.value==="old"?(a.date||"").localeCompare(b.date||""):(b.date||"").localeCompare(a.date||""));
 status.textContent=results.length+" "+(results.length===1?"poem":"poems");
 list.replaceChildren(...results.map(p=>el("a",{class:"item",href:"#/poem?id="+encodeURIComponent(p.id)},[el("span",{class:"edition",text:p.collection||"Poetry"}),el("h3",{text:p.title}),el("p",{text:excerpt(p.content,150)}),el("span",{class:"read-link",text:"Read poem →"})])));
 if(!results.length)list.append(el("div",{class:"empty-state"},[el("h2",{text:q||tag.value?"No matching poems":scope.value==="public"?"The archive is awaiting its first publication.":scope.value==="saved"?"Your reading list is empty.":"Your private library is empty."}),el("p",{class:"sub",text:"Change your filters or visit the writing studio."}),el("a",{href:"#/editor",class:"btn",text:"Writing studio →"})]));
 }
 [search,scope,tag,sort].forEach(x=>x.addEventListener(x===search?"input":"change",render));
 const random=el("button",{class:"btn",text:"Surprise me",onclick:()=>{if(publicPoems.length)location.hash="#/poem?id="+encodeURIComponent(publicPoems[Math.floor(Math.random()*publicPoems.length)].id)}});
 random.disabled=!publicPoems.length;
 render();
 return el("section",{class:"archive"},[el("span",{class:"edition",text:"THE READING ROOM"}),el("h1",{class:"display-title",text:"The archive."}),el("p",{class:"sub",text:"Discover poems by theme, title or a line you remember."}),el("div",{class:"archive-controls"},[search,scope,tag,sort,random]),status,list]);
}