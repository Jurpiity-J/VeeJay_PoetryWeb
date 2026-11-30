import { el, excerpt } from "../ui.js";
import { poems as entries } from "../poems.data.js";
export default function Home(){
 const poems=entries.filter(p=>p.content?.trim() && p.content.trim()!=="...");
 const featured=poems[0];
 const link=(p)=>el("a",{class:"item",href:"#/poem?id="+encodeURIComponent(p.id)},[
 el("div",{class:"pill",text:p.collection||"Poetry"}),el("h3",{text:p.title}),el("p",{text:excerpt(p.content,160)}),el("span",{class:"read-link",text:"Read poem →"})]);
 return el("section",{class:"editorial"},[
 el("div",{class:"edition",text:"VEEJAY / INDEPENDENT POETRY JOURNAL"}),
 el("div",{class:"hero"},[
 el("div",{class:"hero-copy"},[el("h1",{text:"Between the words."}),el("p",{class:"sub",text:"A home for poetry, reflection and the things left unsaid."}),el("a",{class:"btn primary",href:"#/library",text:"Explore the archive →"})]),
 el("div",{class:"cover"},[el("span",{class:"edition",text:"FROM THE ARCHIVE"}),el("h2",{text:featured?featured.title:"The unwritten page"}),el("p",{text:featured?excerpt(featured.content,220):"The archive is being prepared for its first publication."}),el("a",{href:featured?"#/poem?id="+encodeURIComponent(featured.id):"#/library",text:featured?"Continue reading →":"Visit the archive →"})])]),
 el("div",{class:"section-heading"},[el("h2",{text:"Selected poems"}),el("a",{href:"#/library",text:"View all →"})]),
 el("div",{class:"list"},poems.length?poems.slice(0,4).map(link):[el("p",{class:"sub",text:"New work will appear here when published."})]),
 el("div",{class:"section-heading"},[el("h2",{text:"Find your own words."}),el("a",{href:"#/editor",text:"Open writing studio →"})]),
 el("p",{class:"sub",text:"A private writing space. Drafts and saved poems stay in this browser."})
 ]);
}