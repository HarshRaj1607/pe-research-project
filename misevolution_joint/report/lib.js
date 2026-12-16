const fs=require('fs');
const D=require('docx');
const {Paragraph,TextRun,Table,TableRow,TableCell,ImageRun,AlignmentType,WidthType,BorderStyle,ShadingType,TabStopType,VerticalAlign,ExternalHyperlink}=D;
const FONT="Times New Roman";
const run=(t,o={})=>new TextRun({text:t,font:FONT,size:24,...o});
function rich(t,base={}){const parts=[];const re=/(\*\*[^*]+\*\*|__[^_]+__)/g;let last=0,m;
  while((m=re.exec(t))){ if(m.index>last)parts.push(run(t.slice(last,m.index),base));
    const s=m[0]; if(s.startsWith('**'))parts.push(run(s.slice(2,-2),{...base,bold:true})); else parts.push(run(s.slice(2,-2),{...base,italics:true}));
    last=m.index+s.length;}
  if(last<t.length)parts.push(run(t.slice(last),base)); return parts;}
const body=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:0},indent:{firstLine:720}});
const bodyNI=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:0}});
const bullet=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:0},numbering:{reference:"bul",level:0}});
const num=t=>new Paragraph({children:rich(t),alignment:AlignmentType.JUSTIFIED,spacing:{line:360,after:0},numbering:{reference:"num",level:0}});
const H=t=>new Paragraph({children:[run(t,{bold:true,smallCaps:true,size:28})],alignment:AlignmentType.CENTER,spacing:{before:360,after:120,line:360},keepNext:true,pageBreakBefore:true});
const SH=t=>new Paragraph({children:[run(t,{bold:true,italics:true})],alignment:AlignmentType.LEFT,spacing:{before:200,after:80,line:360},keepNext:true});
const figcap=t=>new Paragraph({children:[run(t,{bold:true,size:20})],alignment:AlignmentType.CENTER,spacing:{before:80,after:200}});
const tabcap=(n,t)=>[new Paragraph({children:[run(n,{bold:true,size:20})],alignment:AlignmentType.CENTER,spacing:{before:200,after:0},keepNext:true}),
  new Paragraph({children:[run(t,{bold:true,size:20,smallCaps:true})],alignment:AlignmentType.CENTER,spacing:{after:80},keepNext:true})];
function imgP(path,wIn){const sz=pngSize(path);const wpx=Math.round(wIn*96);return new Paragraph({alignment:AlignmentType.CENTER,keepNext:true,spacing:{before:120,after:40},children:[new ImageRun({type:"png",data:fs.readFileSync(path),transformation:{width:wpx,height:Math.round(wpx*sz.h/sz.w)},altText:{title:"figure",description:"figure",name:"figure"}})]});}
function pngSize(p){const b=fs.readFileSync(p);return {w:b.readUInt32BE(16),h:b.readUInt32BE(20)};}
const bd={style:BorderStyle.SINGLE,size:4,color:"000000"};
const borders={top:bd,bottom:bd,left:bd,right:bd};
function cell(t,w,o={}){return new TableCell({width:{size:w,type:WidthType.DXA},borders,verticalAlign:VerticalAlign.CENTER,margins:{top:40,bottom:40,left:70,right:70},
  shading:o.head?{fill:"E7E6E6",type:ShadingType.CLEAR,color:"auto"}:(o.fill?{fill:o.fill,type:ShadingType.CLEAR,color:"auto"}:undefined),
  children:String(t).split("\n").map(x=>new Paragraph({keepNext:!!o.keep,alignment:o.align||AlignmentType.LEFT,children:[run(x,{size:o.size||19,bold:!!o.head||!!o.bold})]}))});}
function table(widths,rows,o={}){const tw=widths.reduce((a,b)=>a+b,0);
  return new Table({width:{size:tw,type:WidthType.DXA},columnWidths:widths,alignment:AlignmentType.CENTER,
   rows:rows.map((r,i)=>new TableRow({tblHeader:i===0,cantSplit:true,children:r.map((c,j)=>cell(c,widths[j],{keep:i<rows.length-1,head:i===0,size:o.size,align:(o.center&&j>=o.center)?AlignmentType.CENTER:undefined,fill:(o.hl&&o.hl===i)?"F2F2F2":undefined,bold:o.hl===i}))}))});}
const gap=()=>new Paragraph({spacing:{after:120},children:[]});
function eq(t,n){return new Paragraph({tabStops:[{type:TabStopType.CENTER,position:4500},{type:TabStopType.RIGHT,position:9000}],spacing:{before:120,after:120,line:360},children:[run("\t"),run(t,{italics:true}),run("\t("+n+")")]});}
function csv(p){const L=fs.readFileSync(p,'utf8').trim().split(/\r?\n/);const h=L[0].split(',');return L.slice(1).map(l=>{const v=l.split(',');const o={};h.forEach((k,i)=>{o[k]=isNaN(+v[i])||v[i]===''?v[i]:+v[i]});return o;});}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const r1=x=>(Math.round(x*10+1e-9)/10).toFixed(1);
const r2=x=>(Math.round(x*100+1e-9)/100).toFixed(2);
const link=(url,text)=>new ExternalHyperlink({link:url,children:[new TextRun({text:text||url,font:FONT,size:24,color:"0563C1",underline:{}})]});
module.exports={D,fs,FONT,run,rich,body,bodyNI,bullet,num,H,SH,figcap,tabcap,imgP,table,cell,gap,eq,csv,mean,r1,r2,bd,borders,link,pngSize};
