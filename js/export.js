import { toast } from "./ui.js";
export async function exportPoem(title, content, format){
 const canvas=document.createElement("canvas"); canvas.width=1080;canvas.height=({square:1080,portrait:1350,story:1920})[format]||1350;
 const c=canvas.getContext("2d"); if(!c)return toast("Image export unavailable.");
 const dark=document.documentElement.dataset.mood==="ember";c.fillStyle=dark?"#191917":"#f4efe4";c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle=dark?"#f4efe4":"#24221f";
 const wrap=(str,size)=>{c.font=size+"px Georgia";return str.split("\n").flatMap(line=>{let rows=[],row="";for(const word of line.split(" ")){if(c.measureText((row?row+" ":"")+word).width>880&&row){rows.push(row);row=word;}else row+=(row?" ":"")+word;}rows.push(row);return rows;});};
 let size=44,lines,head;do{lines=wrap(content,size);head=wrap(title,size+14);if((lines.length*size*1.5+head.length*(size+14)*1.2)<canvas.height-250)break;size-=2;}while(size>=20);
 if(size<20||lines.some(l=>{c.font=size+"px Georgia";return c.measureText(l).width>880;}))return toast("Poem too long for this format. Try Story.");
 c.font="22px sans-serif";c.fillText("VEEJAY / POETRY",100,100);let y=180;c.font=(size+14)+"px Georgia";for(const l of head){c.fillText(l,100,y);y+=(size+14)*1.2;}y+=30;c.font=size+"px Georgia";for(const l of lines){c.fillText(l,100,y);y+=size*1.5;}c.font="22px sans-serif";c.fillText("VeeJay",100,canvas.height-75);
 canvas.toBlob(blob=>{if(!blob)return toast("Export failed.");const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=(title.replace(/[^a-z0-9]+/gi,"-")||"poem")+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Image exported.");},"image/png");
}
