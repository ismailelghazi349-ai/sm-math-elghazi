const KEY="AIzaSyDBkcS0I4vmQZ0uPSzqZDlT05r8ULb5NGI",PROJ="sm-math-elghazi",SITE="https://sm-math-elghazi.pages.dev";
const TYPES={cours:"Cours",livres:"Livre",exercices:"Exercices",devoirs:"Devoir",examens:"Examen",fiches:"Fiche"};
const LVL={"1ac":"1AC","2ac":"2AC","3ac":"3AC","tcs":"Tronc Commun Sciences","tc-lettres":"TC Lettres","1sm":"1ère Bac Sciences Mathématiques","1se":"1ère Bac Sciences Expérimentales","1bac-lettres":"1ère Bac Lettres","2sma":"2ème Bac Sciences Mathématiques A","2smb":"2ème Bac Sciences Mathématiques B","2pc":"2ème Bac PC/SVT","2svt":"2ème Bac PC/SVT","2bac-lettres":"2ème Bac Lettres","2bac-sh":"2ème Bac Sciences Humaines"};
function slug(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");}
function esc(s){return String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
async function items(){
 const r=await fetch("https://firestore.googleapis.com/v1/projects/"+PROJ+"/databases/(default)/documents/contents?pageSize=1000&key="+KEY);
 const j=await r.json();const out=[];
 for(const d of (j.documents||[])){try{const v=JSON.parse(d.fields.data.stringValue);if(v.title&&v.status!=="draft")out.push(v);}catch(e){}}
 return out;
}
function desc(it){return (TYPES[it.type]||"Cours")+" "+it.title+" — "+(LVL[it.level]||it.level||"")+" | SM MATH, Ismail Elghazi. Cours, exercices, examens et livres de mathématiques, lecture et téléchargement PDF gratuits.";}
export default{
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==="/sitemap.xml"){
   const list=await items();
   const urls=[SITE+"/",...list.map(it=>SITE+"/"+(it.type||"cours")+"/"+slug(it.title))];
   const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>"  <url><loc>"+esc(u)+"</loc></url>").join("\n")+"\n</urlset>";
   return new Response(xml,{headers:{"content-type":"application/xml; charset=utf-8","cache-control":"public, max-age=3600"}});
  }
  const m=url.pathname.match(/^\/(cours|exercices|examens|devoirs|fiches|livres)\/(.+)$/);
  if(m){
   const s=decodeURIComponent(m[2]).replace(/\.html$/,"");
   const list=await items();
   const it=list.find(v=>slug(v.title)===s)||list.find(v=>slug(v.title).includes(s));
   if(!it)return new Response("Introuvable",{status:404});
   const title=it.title+" — "+(TYPES[it.type]||"Cours")+" "+(LVL[it.level]||"")+" | SM MATH";
   const d=desc(it),doc="/?doc="+encodeURIComponent(it.title);
   const rel=list.filter(v=>v.level===it.level&&v.title!==it.title).slice(0,6);
   const html=`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(d)}">
<link rel="canonical" href="${SITE}/${it.type||"cours"}/${slug(it.title)}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<meta property="og:site_name" content="SM MATH"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(d)}"><meta property="og:type" content="article">
<meta property="og:url" content="${SITE}/${it.type||"cours"}/${slug(it.title)}"><meta property="og:image" content="${SITE}/og-image.png">
<style>body{font-family:system-ui,Arial;margin:0;background:#f4f7fb;color:#14213d}header{background:#0b2a5b;color:#fff;padding:14px 18px;font-weight:900}header a{color:#fff;text-decoration:none}main{max-width:820px;margin:24px auto;background:#fff;border-radius:18px;padding:26px 22px}h1{color:#0b4f9e}.level{display:inline-block;background:#e8f1ff;color:#0b4f9e;border-radius:999px;padding:5px 12px;font-weight:800}.def{background:#eef6ff;border-radius:12px;padding:16px;font-size:18px;line-height:1.7}.btn{display:inline-block;background:#0b4f9e;color:#fff;text-decoration:none;font-weight:900;border-radius:12px;padding:13px 20px;margin:14px 6px 0 0}.btn2{background:#159947}.rel{display:block;border:1px solid #e5e7eb;border-radius:12px;padding:13px;margin:8px 0;text-decoration:none;font-weight:800;color:#123a6d}</style>
</head><body><header><a href="/">Σ SM MATH — Ismail Elghazi</a></header><main>
<span class="level">${esc(LVL[it.level]||it.level||"")} · ${esc(TYPES[it.type]||"Cours")}</span>
<h1>${esc(it.title)}</h1><p class="def">${esc(d)}</p>
<a class="btn" href="${doc}">📚 Ouvrir sur SM MATH</a><a class="btn btn2" href="${doc}">⬇️ Lire / Télécharger le PDF</a>
${rel.length?"<h2>Voir aussi</h2>"+rel.map(v=>`<a class="rel" href="/${v.type||"cours"}/${slug(v.title)}">${esc(v.title)} ›</a>`).join(""):""}
</main></body></html>`;
   return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"public, max-age=3600"}});
  }
  return env.ASSETS.fetch(request);
 }
};
