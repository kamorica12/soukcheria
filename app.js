/* سوق الشريعة — الواجهة (HTML/JS بدون بناء). التخزين: Supabase إن وُضعت بياناته في config.js، وإلا وضع تجريبي محلي. */

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const app=$("#app"),C=window.SOUK||{},COM=window.COMMUNES||{},W=Object.keys(COM);

const SB=(C.SUPABASE_URL&&C.SUPABASE_ANON_KEY&&window.supabase)
?supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY,{
  auth:{
    persistSession:true,
    autoRefreshToken:true,
    detectSessionInUrl:true
  }
})
:null;

let UID=null,ANON=true,EMAIL="",REM=[],RCL=[],ERR="",LT=0;

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch(e){return[]}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast("ذاكرة المتصفح ممتلئة، قلّل عدد الصور");return false}};
const fmt=n=>Number(n).toLocaleString("ar-DZ")+" دج";

function toast(m){
  let t=$("#toast");
  if(!t){
    t=document.createElement("div");
    t.id="toast";
    t.className="toast";
    document.body.append(t);
  }
  t.textContent=m;
  t.style.display="block";
  clearTimeout(toast.t);
  toast.t=setTimeout(()=>t.style.display="none",2800);
}

/* عربي فقط: حذف الحروف اللاتينية عند الكتابة */
document.addEventListener("input",e=>{
  const el=e.target;
  if(el.dataset&&"ar" in el.dataset&&/[A-Za-z]/.test(el.value)){
    el.value=el.value.replace(/[A-Za-z]/g,"");
    toast("يرجى الكتابة باللغة العربية");
  }
});

/* التصنيفات */
const AN=[
  ["sheep","الأغنام","🐑"],
  ["goat","الماعز","🐐"],
  ["cow","الأبقار","🐄"],
  ["camel","الإبل","🐪"],
  ["horse","الأحصنة","🐎"],
  ["rabbit","الأرانب","🐇"]
];

const OT=[
  ["poultry","سوق الدواجن","🐓"],
  ["birds","سوق طيور الزينة","🦜"],
  ["feed","سوق الأعلاف","🌾"],
  ["bees","سوق النحل","🐝"],
  ["honey","العسل ومنتجاته","🍯"],
  ["eid","أضاحي العيد","🎉"],
  ["gear","المعدات ومستلزمات التربية","🛠️"],
  ["transport","النقل والخدمات","🚚"]
];

const CN={};
AN.forEach(a=>CN[a[0]]=[a[0],"سوق "+a[1],a[2]]);
OT.forEach(o=>CN[o[0]]=o);

const SV=[
  "الفحص والتشخيص البيطري",
  "علاج الأغنام والماعز",
  "علاج الأبقار والإبل",
  "علاج الخيول",
  "العمليات الجراحية",
  "العمليات القيصرية",
  "التلقيح الاصطناعي",
  "التلقيحات والتحصينات",
  "متابعة الحمل والولادة",
  "علاج الدواجن"
];

const VA=[
  ["sheep","أغنام"],
  ["goat","ماعز"],
  ["cow","أبقار"],
  ["camel","إبل"],
  ["horse","خيول"],
  ["rabbit","أرانب"],
  ["poultry","دواجن"]
];

const REMOTE={
  rabbit:"https://images.unsplash.com/photo-1617398881039-4c977f633b0e?auto=format&fit=crop&w=480&h=480&q=70"
};

/* معالجة فشل تحميل صور الأسواق وإظهار الأيقونة البديلة */
window.imgFail=(el,k,em)=>{
  if(REMOTE[k]&&!el.dataset.r){
    el.dataset.r=1;
    el.src=REMOTE[k];
  }else{
    el.style.display="none";
    const fallback=el.previousElementSibling;
    if(fallback){
      fallback.style.display="grid";
      fallback.textContent=em;
    }
  }
};

/* بطاقة صورة السوق */
const tp=(k,em)=>`
<div class="tp">
  <i class="tp-fallback" aria-hidden="true">${em}</i>
  <img src="assets/markets/${k}.jpg"
       alt="${em}"
       loading="lazy"
       onload="this.previousElementSibling.style.display='none'"
       onerror="imgFail(this,'${k}','${em}')">
</div>`;

const mkTitle=d=>d.replace(/\s+/g," ").trim().slice(0,60);

/* بيانات تجريبية (للوضع المحلي فقط) */
const HASIMG=["sheep","goat","cow","camel","horse","feed","poultry","birds","bees","rabbit"];

const DEMO=[
  ["sheep","كبش أضحية سمين وجاهز للبيع",null,"باتنة","بريكة",1],
  ["goat","معزة حلوب مع صغيرها",45000,"أم البواقي","عين مليلة",2],
  ["cow","بقرة فريزيان منتجة للحليب",260000,"سطيف","العلمة",3],
  ["camel","ناقة صحراوية للبيع",null,"ورقلة","ورقلة",4],
  ["horse","حصان عربي أصيل مدرّب",null,"تيارت","تيارت",5],
  ["rabbit","أرانب للتربية ثلاثة أزواج",9000,"البليدة","البليدة",6],
  ["poultry","دجاج عربي وديوك بلدية",1800,"بسكرة","بسكرة",7],
  ["birds","طيور زينة ملونة مع القفص",12000,"الجزائر","باب الزوار",8],
  ["feed","برسيم مكبوس جودة عالية",1400,"المسيلة","المسيلة",9],
  ["bees","طرود نحل بملكات ملقحة",9000,"باتنة","باتنة",10,{kind:"nobox",sub:"طرد",frames:5,queen:"ملقحة"}]
].map((d,i)=>({
  id:"d"+i,
  cat:d[0],
  title:d[1],
  desc:d[1],
  price:d[2],
  nego:d[2]==null,
  wil:d[3],
  com:d[4],
  days:d[5],
  a:d[6]||{},
  images:HASIMG.includes(d[0])?["assets/markets/"+d[0]+".jpg"]:[],
  demo:1
}));

const DEMOCL=[{
  id:"dc1",
  fname:"طبيب",
  lname:"تجريبي",
  phone:"",
  wil:"باتنة",
  com:"باتنة",
  address:"وسط المدينة (مثال)",
  lat:35.5559,
  lng:6.1741,
  images:["assets/vet.jpg"],
  desc:"عيادة تجريبية لعرض التصميم.",
  services:["الفحص والتشخيص البيطري","العمليات القيصرية"],
  other:"",
  animals:["sheep","cow"],
  demo:1
}];

/* نماذج البيانات */
const mapAd=r=>({
  id:r.id,
  cat:r.cat,
  title:r.title||mkTitle(r.descr||""),
  desc:r.descr,
  price:r.price,
  nego:!!r.nego,
  wil:r.wil,
  com:r.com,
  phone:r.phone,
  a:r.attrs||{},
  images:r.images||[],
  days:Math.floor((Date.now()-new Date(r.created_at))/864e5),
  mine:!!UID&&r.owner===UID
});

const adRow=a=>({
  cat:a.cat,
  title:a.title,
  descr:a.desc,
  price:a.price,
  nego:a.nego,
  wil:a.wil,
  com:a.com,
  phone:a.phone,
  attrs:a.a,
  images:a.images
});

const mapCl=r=>({
  id:r.id,
  fname:r.fname,
  lname:r.lname,
  phone:r.phone,
  wil:r.wil,
  com:r.com,
  address:r.address,
  lat:r.lat,
  lng:r.lng,
  images:r.images||[],
  desc:r.descr,
  services:r.services||[],
  other:r.other_services,
  animals:r.animals||[],
  mine:!!UID&&r.owner===UID
});

const clRow=c=>({
  fname:c.fname,
  lname:c.lname,
  phone:c.phone,
  wil:c.wil,
  com:c.com,
  address:c.address,
  lat:c.lat,
  lng:c.lng,
  images:c.images,
  descr:c.desc,
  services:c.services,
  other_services:c.other,
  animals:c.animals
});

const showDemo=()=>!SB||C.SHOW_DEMO;

const all=()=>[
  ...(SB?REM:load("sc_ads").map(a=>({...a,mine:1}))),
  ...(showDemo()?DEMO:[])
];

const clinics=()=>[
  ...(SB?RCL:load("sc_cl").map(a=>({...a,mine:1}))),
  ...(showDemo()?DEMOCL:[])
];

/* المستخدم */
async function syncUser(){
  if(!SB)return;
  const{data:{session}}=await SB.auth.getSession();
  const u=session&&session.user;
  UID=u?u.id:null;
  ANON=!u||!!u.is_anonymous;
  EMAIL=(u&&u.email)||"";
}

async function ensureUser(){
  await syncUser();
  if(UID&&!ANON)return UID;
  throw new Error("يجب تسجيل الدخول بحسابك المؤكد بالبريد الإلكتروني قبل النشر.");
}

async function loadData(){
  try{
    await syncUser();

    const[a,c]=await Promise.all([
      SB.from("ads").select("*").eq("status","active").order("created_at",{ascending:false}).limit(300),
      SB.from("clinics").select("*").eq("status","active").order("created_at",{ascending:false}).limit(300)
    ]);

    if(a.error)throw a.error;
    if(c.error)throw c.error;

    REM=a.data.map(mapAd);
    RCL=c.data.map(mapCl);
    ERR="";
  }catch(e){
    console.error(e);
    REM=[];
    RCL=[];
    ERR="تعذر الاتصال بقاعدة البيانات، حاول لاحقاً.";
  }
}

async function ensure(){
  if(SB&&Date.now()-LT>30000){
    await loadData();
    LT=Date.now();
  }
}

const stale=()=>{LT=0};

/* الولاية والبلدية */
function locSel(w,c,w0,c0,f){
  w.innerHTML=`<option value="">${f?"كل الولايات":"اختر الولاية"}</option>`+
  W.map(x=>`<option>${x}</option>`).join("");

  const fill=()=>{
    const l=COM[w.value]||[];
    c.innerHTML=`<option value="">${f?"كل البلديات":w.value?"اختر البلدية":"اختر الولاية أولاً"}</option>`+
    l.map(x=>`<option>${x}</option>`).join("")+
    (w.value&&!f?"<option>بلدية أخرى</option>":"");
  };

  w.onchange=()=>{
    fill();
    c.dispatchEvent(new Event("change"));
  };

  if(w0){
    w.value=w0;
    fill();
    if(c0)c.value=c0;
  }else fill();
}

/* الصور: ضغط، معاينة، ترتيب */
const MAXP=8,OKT=["image/jpeg","image/png","image/webp"];

async function comp(file,max,q){
  const b=await createImageBitmap(file),
  s=Math.min(1,max/Math.max(b.width,b.height)),
  cv=document.createElement("canvas");

  cv.width=Math.round(b.width*s);
  cv.height=Math.round(b.height*s);
  cv.getContext("2d").drawImage(b,0,0,cv.width,cv.height);

  return new Promise(r=>cv.toBlob(r,"image/jpeg",q));
}

const toData=b=>new Promise(r=>{
  const f=new FileReader();
  f.onload=()=>r(f.result);
  f.readAsDataURL(b);
});

function photoMgr(host,items){
  host.innerHTML=`
  <div class="pm">
    <div class="thumbs"></div>
    <label class="btn s sm">
      ＋ أضف صوراً
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden>
    </label>
    <span class="mt"></span>
    <div class="err"></div>
  </div>`;

  const th=host.querySelector(".thumbs"),
  pc=host.querySelector(".mt"),
  pe=host.querySelector(".err"),
  inp=host.querySelector("input");

  const r=()=>{
    th.innerHTML=items.map((p,i)=>`
      <div class="tb ${i?"":"main"}">
        <img src="${p.src}" alt="">
        ${i?"":"<b>الرئيسية</b>"}
        <div>
          <button type="button" data-a="m" data-i="${i}" title="جعلها رئيسية">★</button>
          <button type="button" data-a="e" data-i="${i}" title="تقديم">→</button>
          <button type="button" data-a="l" data-i="${i}" title="تأخير">←</button>
          <button type="button" data-a="x" data-i="${i}" title="حذف">✕</button>
        </div>
      </div>`).join("");

    pc.textContent=items.length?`${items.length} / ${MAXP} صور`:`لم تُضف صور (اختياري)`;
  };

  th.onclick=e=>{
    const b=e.target.closest("button");
    if(!b)return;

    const i=+b.dataset.i,a=b.dataset.a;

    if(a==="x")items.splice(i,1);
    else if(a==="m"&&i)items.unshift(items.splice(i,1)[0]);
    else if(a==="e"&&i)[items[i-1],items[i]]=[items[i],items[i-1]];
    else if(a==="l"&&i<items.length-1)[items[i+1],items[i]]=[items[i],items[i+1]];

    r();
  };

  inp.onchange=async()=>{
    pe.textContent="";

    for(const f of[...inp.files]){
      if(items.length>=MAXP){
        pe.textContent=`الحد الأقصى ${MAXP} صور`;
        break;
      }

      if(!OKT.includes(f.type)){
        pe.textContent="الصيغ المسموحة: JPG وPNG وWebP";
        continue;
      }

      if(f.size>8*1048576){
        pe.textContent="الصورة كبيرة (الحد 8 ميغابايت لكل صورة)";
        continue;
      }

      try{
        const b=await comp(f,SB?1280:720,SB?.8:.6);
        items.push({src:URL.createObjectURL(b),blob:b});
      }catch(e){
        pe.textContent="تعذر قراءة إحدى الصور";
      }
    }

    inp.value="";
    r();
  };

  r();
}

async function uploadImgs(items,uid){
  const out=[];

  for(const p of items){
    if(p.url){
      out.push(p.url);
      continue;
    }

    if(SB){
      const path=uid+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg",
      {error}=await SB.storage.from("ad-images").upload(path,p.blob,{contentType:"image/jpeg"});

      if(error)throw error;

      out.push(SB.storage.from("ad-images").getPublicUrl(path).data.publicUrl);
    }else out.push(await toData(p.blob));
  }

  return out;
}

async function dropImgs(urls){
  if(!SB||!urls.length)return;

  const ps=urls.map(u=>{
    const i=u.indexOf("/ad-images/");
    return i<0?null:decodeURIComponent(u.slice(i+11).split("?")[0]);
  }).filter(Boolean);

  if(ps.length)await SB.storage.from("ad-images").remove(ps).catch(()=>{});
}

/* حفظ/حذف عام */
async function saveRec(tbl,loc,rec,row,id,old){
  if(SB){
    const uid=await ensureUser();
    rec.images=await uploadImgs(rec._items,uid);
    delete rec._items;

    let r;

    if(id)r=await SB.from(tbl).update(row(rec)).eq("id",id).select().single();
    else r=await SB.from(tbl).insert(row(rec)).select().single();

    if(r.error)throw r.error;

    if(id)await dropImgs((old||[]).filter(u=>!rec.images.includes(u)));

    stale();
    return r.data.id;
  }

  rec.images=await uploadImgs(rec._items);
  delete rec._items;

  const l=load(loc);

  if(id){
    const i=l.findIndex(x=>x.id===id);
    l[i]={...l[i],...rec};
  }else{
    id="u"+Date.now();
    l.unshift({...rec,id,days:0});
  }

  if(!save(loc,l))throw new Error("quota");
  return id;
}

async function delRec(tbl,loc,id,imgs){
  if(SB){
    const{error}=await SB.from(tbl).delete().eq("id",id);

    if(error){
      toast("تعذر الحذف");
      return false;
    }

    await dropImgs(imgs||[]);
    stale();
  }else save(loc,load(loc).filter(x=>x.id!==id));

  return true;
}

/* بطاقات */
const priceH=a=>a.nego
  ?'<div class="pr">السعر: للتفاوض</div>'
  :`<div class="pr">${fmt(a.price)} <small>سعر نهائي</small></div>`;

function card(a){
  const fv=load("sc_fav").includes(a.id),
  im=(a.images||[])[0],
  c=CN[a.cat];

  return`
  <a class="card" href="#/ad/${a.id}">
    <div class="ph">
      ${im?`<img src="${esc(im)}" loading="lazy" alt="">`:c[2]}
    </div>

    ${a.demo?'<span class="tag">تجريبي</span>':""}

    <button class="fav" data-f="${a.id}" aria-label="مفضلة">
      ${fv?"❤️":"🤍"}
    </button>

    <div class="cb">
      <span class="sm2">${c[1]}</span>
      <div class="ct">${esc(a.title)}</div>
      ${priceH(a)}
      <div class="mt">📍 ${esc(a.wil)}${a.com?" · "+esc(a.com):""}</div>

      ${a.phone?`
        <div class="mt" dir="ltr" style="text-align:right">
          ☎ ${esc(a.phone)}
        </div>`:""}
    </div>
  </a>`;
}

document.addEventListener("click",e=>{
  const f=e.target.closest("[data-f]");
  if(!f)return;

  e.preventDefault();
  e.stopPropagation();

  let l=load("sc_fav"),i=f.dataset.f;
  l=l.includes(i)?l.filter(x=>x!==i):[...l,i];

  save("sc_fav",l);
  f.textContent=l.includes(i)?"❤️":"🤍";
},true);

/* الرئيسية */
function home(){
  const L=all(),cnt=k=>L.filter(a=>a.cat===k).length;

  const T=[
    ["horse","سوق الأحصنة"],
    ["camel","سوق الإبل"],
    ["cow","سوق الأبقار"],
    ["sheep","سوق الأغنام"],
    ["goat","سوق الماعز"],
    ["birds","سوق طيور الزينة"],
    ["poultry","سوق الدواجن"],
    ["rabbit","سوق الأرانب"],
    ["feed","سوق الأعلاف"],
    ["bees","سوق النحل والعسل"],
    ["eid","أضاحي العيد"],
    ["breeds","اختر سلالتك"]
  ];

  const col=["#e8f4ea","#f6ead7","#e6f0fa","#fdf0d5","#f3e8f8","#fde2d6"],
  lk=k=>k==="vet"?"#/vet":k==="bees"?"#/bees":k==="breeds"?"#/breeds":"#/c/"+k;

  const ct=k=>k==="breeds"?"":k==="vet"?clinics().length:k==="bees"?cnt("bees")+cnt("honey"):cnt(k);

  app.innerHTML=`
  <section class="hero2">
    <img class="l" src="assets/hero-l.jpg" alt="">
    <div>
      <h1>سوق الشريعة</h1>
      <h3>السوق المتخصص في المواشي وتربية النحل</h3>
      <span class="pill">انتقِ كبشك .. واختر الأفضل</span>
    </div>
    <img class="r" src="assets/hero-r.jpg" alt="">
  </section>

  <form class="sr2" id="hs">
    <input id="hq" data-ar placeholder="ابحث عن كبش، حصان، دجاج، عسل..." aria-label="بحث">
    <select id="hc" aria-label="القسم">
      <option value="all">جميع الأقسام</option>
      ${Object.values(CN).map(c=>`<option value="${c[0]}">${c[1]}</option>`).join("")}
    </select>
    <select id="hw"></select>
    <button class="btn">🔍 بحث</button>
  </form>

  <h2>📢 أحدث الإعلانات <a href="#/c/all">عرض الكل ›</a></h2>

  ${L.length?`
    <div class="grid">
      ${[...L].sort((a,b)=>(a.days||0)-(b.days||0)).slice(0,8).map(card).join("")}
    </div>`
    :`
    <div class="empty">
      لا توجد إعلانات بعد. كن أول من ينشر!
      <br>
      <a class="btn sm" style="margin-top:8px" href="#/post">＋ أضف إعلانك</a>
    </div>`}

  <h2>🏪 الأسواق</h2>

  <div class="mk">
    ${T.map((t,i)=>`
      <a class="tile" href="${lk(t[0])}" style="background:${col[i%6]}">
        ${ct(t[0])!==""?`<em>${ct(t[0])} ${t[0]==="vet"?"عيادة":"إعلان"}</em>`:""}
        ${t[0]==="breeds"?tp("breeds","🧬"):tp(t[0],CN[t[0]]?CN[t[0]][2]:"🩺")}
        <b>${t[1]}</b>
      </a>`).join("")}
  </div>

  <h2>والمزيد</h2>

  <div class="cats">
    ${["honey","gear","transport"].map(k=>`
      <a class="cat" href="#/c/${k}">
        <i>${CN[k][2]}</i>${CN[k][1]}
      </a>`).join("")}
  </div>

  <div class="trust">
    <div><i>✅</i>نشر مجاني في دقيقتين</div>
    <div><i>💰</i>سعر نهائي أو للتفاوض</div>
    <div><i>📸</i>حتى 8 صور لكل إعلان</div>
    <div><i>📍</i>عيادات بيطرية على الخريطة</div>
  </div>

  <div class="ban">
    <img class="f" src="assets/flag.jpg" alt="">
    <div>
      <h2>مع سوق الشريعة .. مستقبل أفضل لتربية مواشيك ونحلك</h2>
      <a class="btn" href="#/post">ابدأ الآن ›</a>
    </div>
    <img class="hd2" src="assets/herd.jpg" alt="">
  </div>

  <section class="vet-services-home" aria-labelledby="vet-services-title">
    <div class="vsh-head">
      <div class="vsh-copy">
        <span class="vsh-kicker">🩺 خدمات للمربين</span>
        <h2 id="vet-services-title">الخدمات البيطرية</h2>
        <p>اعثر على طبيب بيطري أو عيادة قريبة، وتعرّف على الخدمات المتاحة حسب الولاية والبلدية.</p>
        <a class="vsh-main-btn" href="#/vet">📍 ابحث عن عيادتك</a>
      </div>

      <div class="vsh-actions">
        <a class="vsh-add-btn" href="#/vet/add">＋ سجّل عيادتك البيطرية</a>
      </div>
    </div>

    <div class="vsh-services">
      ${SV.map((s,i)=>`
        <span class="vsh-service">
          ${["🩺","🐑","🐄","🐎","🏥","➕","🧬","💉","🐣","🐓"][i]} ${s}
        </span>`).join("")}
    </div>

    <div class="vsh-foot">
      عدد الأطباء والعيادات المسجلة حالياً:
      <b>${clinics().filter(c=>!c.demo).length}</b>
    </div>
  </section>`;

  locSel($("#hw"),document.createElement("select"),"","",1);

  $("#hs").onsubmit=e=>{
    e.preventDefault();
    sessionStorage.q=$("#hq").value;
    sessionStorage.w=$("#hw").value;
    const c=$("#hc").value;
    location.hash=c==="bees"?"#/bees":"#/c/"+c;
  };
}

/* صفحة الأقسام */
function listPage(id){
  const isB=id==="bees",
  cat=CN[id]||["all","كل الإعلانات","📢"],
  S={q:sessionStorage.q||"",w:sessionStorage.w||""};

  sessionStorage.q=sessionStorage.w="";

  app.innerHTML=`
  <h2 style="margin-top:18px">
    ${cat[2]} ${cat[1]}
    <a class="btn sm" href="#/post${id!=="all"?"/"+id:""}">＋ أضف إعلانك</a>
  </h2>

  ${isB?`
    <div class="bar" id="kb">
      <button class="chip on" data-k="">الكل</button>
      <button class="chip" data-k="box">نحل بصناديق</button>
      <button class="chip" data-k="nobox">نحل بغير صناديق</button>
    </div>`:""}

  <div class="bar">
    <input class="in" id="q" data-ar placeholder="بحث..." style="flex:1;min-width:140px" value="${esc(S.q)}">
    <select class="in" id="so" style="width:auto">
      <option value="new">الأحدث</option>
      <option value="lo">الأقل سعراً</option>
      <option value="hi">الأعلى سعراً</option>
    </select>
    <button class="btn s fb" id="fo">تصفية ⚙</button>
  </div>

  <div class="lay">
    <aside class="flt" id="fl">
      <b>تصفية</b>

      ${id==="all"?`
        <label>القسم</label>
        <select class="in" id="ct">
          <option value="">الكل</option>
          ${Object.values(CN).map(c=>`<option value="${c[0]}">${c[1]}</option>`).join("")}
        </select>`:""}

      <label>الولاية</label>
      <select class="in" id="w"></select>

      <label>البلدية</label>
      <select class="in" id="c"></select>

      <label>نوع السعر</label>
      <select class="in" id="pt">
        <option value="">الكل</option>
        <option value="f">سعر نهائي</option>
        <option value="n">للتفاوض</option>
      </select>

      <label>السعر (دج)</label>
      <div class="two">
        <input class="in" id="p1" type="number" min="0" placeholder="من">
        <input class="in" id="p2" type="number" min="0" placeholder="إلى">
      </div>

      ${isB?`
        <label>الإطارات</label>
        <div class="two">
          <input class="in" id="f1" type="number" min="0" placeholder="من">
          <input class="in" id="f2" type="number" min="0" placeholder="إلى">
        </div>

        <label>الملكة</label>
        <select class="in" id="qu">
          <option value="">الكل</option>
          <option>ملقحة</option>
          <option>غير ملقحة</option>
          <option>عذراء</option>
          <option>بدون ملكة</option>
        </select>`:""}

      <button class="btn o" id="cl" style="width:100%;margin-top:12px">مسح الفلاتر</button>
      <button class="btn g fb" id="ap" style="width:100%;margin-top:8px">عرض النتائج</button>
    </aside>

    <div>
      <div class="mt" id="cn"></div>
      <div class="grid" id="rs"></div>
    </div>
  </div>`;

  locSel($("#w"),$("#c"),S.w,"",1);

  let ov,kind="";

  const close=()=>{
    $("#fl").classList.remove("open");
    ov&&ov.remove();
    ov=0;
  };

  $("#fo").onclick=()=>{
    $("#fl").classList.add("open");
    ov=document.createElement("div");
    ov.className="ov";
    ov.onclick=close;
    document.body.append(ov);
  };

  $("#ap").onclick=close;

  const run=()=>{
    const g=i=>$(i)?$(i).value:"",
    q=g("#q").trim(),
    w=g("#w"),
    c=g("#c"),
    pt=g("#pt"),
    p1=+g("#p1"),
    p2=+g("#p2"),
    ctv=g("#ct");

    if(isB)$$("#kb .chip").forEach(x=>x.classList.toggle("on",x.dataset.k===kind));

    let r=all().filter(a=>
      (id==="all"?(!ctv||a.cat===ctv):(a.cat===id||(isB&&a.cat==="honey"&&false)))&&
      (!w||a.wil===w)&&
      (!c||a.com===c)&&
      (!q||(a.title+" "+(a.desc||"")+" "+CN[a.cat][1]).includes(q))&&
      (!pt||(pt==="n")===a.nego)&&
      (!(p1||p2)||(!a.nego&&(!p1||a.price>=p1)&&(!p2||a.price<=p2)))
    );

    if(isB){
      const f1=+g("#f1"),f2=+g("#f2"),qu=g("#qu");
      r=r.filter(a=>
        (!kind||a.a.kind===kind)&&
        (!f1||a.a.frames>=f1)&&
        (!f2||a.a.frames<=f2)&&
        (!qu||a.a.queen===qu)
      );
    }

    const so=g("#so");

    r.sort((a,b)=>
      so==="lo"?(a.nego-b.nego||a.price-b.price):
      so==="hi"?(a.nego-b.nego||b.price-a.price):
      (a.days||0)-(b.days||0)
    );

    $("#cn").textContent=r.length+" نتيجة";

    $("#rs").innerHTML=r.length
      ?r.map(card).join("")
      :'<div class="empty" style="grid-column:1/-1">لا توجد نتائج مطابقة.<br>جرّب تخفيف الفلاتر.</div>';
  };

  $$("#q,#so,#fl input,#fl select").forEach(el=>{
    el.oninput=run;
    el.onchange=run;
  });

  $$("#kb .chip").forEach(c=>c.onclick=()=>{
    kind=c.dataset.k;
    run();
  });

  $("#cl").onclick=()=>{
    $$("#fl input,#fl select,#q").forEach(e=>e.value="");
    kind="";
    locSel($("#w"),$("#c"),"","",1);
    run();
  };

  run();
}

/* معرض الصور */
function gallery(host,imgs,fallback){
  if(!imgs.length){
    host.innerHTML=`<div class="ph" style="font-size:80px">${fallback}</div>`;
    return;
  }

  let i=0;

  host.innerHTML=`
  <div class="gal">
    <div class="gm">
      <img alt="">
      <span class="gc"></span>
      ${imgs.length>1?'<button class="ga l" type="button">‹</button><button class="ga r" type="button">›</button>':""}
    </div>

    ${imgs.length>1?`
      <div class="gt">
        ${imgs.map((u,k)=>`<img src="${esc(u)}" data-k="${k}" alt="">`).join("")}
      </div>`:""}
  </div>`;

  const im=host.querySelector(".gm img"),
  gc=host.querySelector(".gc"),
  ts=$$(".gt img");

  const show=n=>{
    i=(n+imgs.length)%imgs.length;
    im.src=imgs[i];
    gc.textContent=`${i+1} / ${imgs.length}`;
    ts.forEach((t,k)=>t.classList.toggle("on",k===i));
  };

  show(0);

  const L=host.querySelector(".ga.l"),
  R=host.querySelector(".ga.r");

  if(L){
    L.onclick=e=>{
      e.stopPropagation();
      show(i+1);
    };
    R.onclick=e=>{
      e.stopPropagation();
      show(i-1);
    };
  }

  ts.forEach(t=>t.onclick=()=>show(+t.dataset.k));

  let x0=null;
  const gm=host.querySelector(".gm");

  gm.ontouchstart=e=>x0=e.touches[0].clientX;

  gm.ontouchend=e=>{
    if(x0==null)return;
    const d=e.changedTouches[0].clientX-x0;
    if(Math.abs(d)>40)show(i+(d<0?1:-1));
    x0=null;
  };

  gm.onclick=()=>{
    const lb=document.createElement("div");

    lb.className="lb";
    lb.innerHTML=`
      <button class="x" type="button">✕</button>
      <img alt="">
      ${imgs.length>1?'<button class="ga l" type="button">‹</button><button class="ga r" type="button">›</button>':""}
    `;

    const li=lb.querySelector("img");

    const s=n=>{
      i=(n+imgs.length)%imgs.length;
      li.src=imgs[i];
      show(i);
    };

    li.src=imgs[i];

    lb.onclick=e=>{
      if(e.target===lb||e.target.classList.contains("x"))lb.remove();
    };

    const a=lb.querySelector(".ga.l");

    if(a){
      a.onclick=()=>s(i+1);
      lb.querySelector(".ga.r").onclick=()=>s(i-1);
    }

    document.body.append(lb);
  };
}

/* تحويل رقم الهاتف إلى الصيغة المناسبة لواتساب */
const phoneForWhatsApp=p=>{
  let n=String(p||"").replace(/\D/g,"");
  if(n.startsWith("0"))n="213"+n.slice(1);
  return n;
};

/* صفحة الإعلان */
function adPage(id){
  const a=all().find(x=>x.id===id);

  if(!a){
    app.innerHTML='<div class="empty">الإعلان غير موجود</div>';
    return;
  }

  const x=a.a||{};

  const rows=a.cat==="bees"?[
    ["النوع",x.kind==="box"?"نحل بصناديق":(x.sub||"نحل بغير صناديق")],
    ["عدد الخلايا",x.hives],
    ["نوع الصندوق",x.boxType],
    ["عدد الإطارات",x.frames],
    ["الإطارات المغطاة بالنحل",x.fb],
    ["الحضنة",x.brood],
    ["الملكة",x.queen],
    ["السلالة",x.breed],
    ["الوزن (كغ)",x.weight],
    ["التسليم",x.deliv]
  ]:[];

  app.innerHTML=`
  <div style="max-width:680px;margin:18px auto">
    <a href="javascript:history.back()" class="mt">› رجوع</a>

    <div class="card" style="margin-top:8px">
      <div id="gl"></div>

      ${a.demo?'<span class="tag">تجريبي</span>':""}

      <div class="cb" style="padding:16px">
        <span class="sm2">${CN[a.cat][1]}</span>

        <div style="font-size:22px">${priceH(a)}</div>

        <div class="mt">
          📍 ${esc(a.wil)}${a.com?" · "+esc(a.com):""}
        </div>

        ${rows.filter(r=>r[1]).length?`
          <table style="margin:10px 0;width:100%;border-collapse:collapse">
            ${rows.filter(r=>r[1]).map(r=>`
              <tr>
                <td style="padding:6px 0;color:var(--m);border-bottom:1px solid var(--ln)">${r[0]}</td>
                <td style="border-bottom:1px solid var(--ln);font-weight:600">${esc(r[1])}</td>
              </tr>`).join("")}
          </table>`:""}

        <p style="white-space:pre-wrap;margin-top:8px">${esc(a.desc||"")}</p>

        <p class="note">⚠ هذه البيانات تصريح من البائع، وليست ضماناً للجودة.</p>

        <div class="acts ad-contact-actions" style="margin-top:10px">

          ${a.phone?`
            <a class="ad-phone-contact"
               href="tel:${esc(a.phone.replace(/[^+0-9]/g,""))}"
               aria-label="اتصل بالبائع">

              <span class="ad-phone-icon" aria-hidden="true">☎</span>
              <span class="ad-phone-label">اتصال مباشر</span>
              <strong class="ad-phone-number" dir="ltr">${esc(a.phone)}</strong>
            </a>

            <a class="btn g"
               target="_blank"
               rel="noopener"
               href="https://wa.me/${phoneForWhatsApp(a.phone)}">
              واتساب
            </a>
          `:'<span class="mt">لا توجد بيانات اتصال</span>'}

          <button class="btn o" id="sh">مشاركة</button>

          ${a.mine&&!a.demo?`
            <a class="btn s" href="#/edit/${a.id}">✏️ تعديل</a>
            <button class="btn o" id="rm">حذف</button>
          `:""}
        </div>
      </div>
    </div>
  </div>`;

  gallery($("#gl"),a.images||[],CN[a.cat][2]);

  $("#sh").onclick=()=>navigator.share
    ?navigator.share({title:a.title,url:location.href})
    :navigator.clipboard.writeText(location.href).then(()=>toast("تم نسخ الرابط"));

  if($("#rm"))$("#rm").onclick=async()=>{
    if(confirm("حذف الإعلان نهائياً؟")&&await delRec("ads","sc_ads",a.id,a.images))
      location.hash="#/me";
  };
}

/* اختيار نوع الإعلان */
const animalCards=()=>`
<div class="ac">
  ${AN.map(a=>`
    <a href="#/post/${a[0]}">
      ${tp(a[0],a[2])}
      <span>${a[1]}</span>
    </a>`).join("")}
</div>`;

function postChooser(){
  app.innerHTML=`
  <div class="form" style="max-width:760px">
    <h2 style="margin-top:0">＋ أضف إعلانك</h2>
    <b>اختر نوع الحيوان</b>
    ${animalCards()}
    <b>أقسام أخرى</b>
    <div class="bar">
      ${OT.map(o=>`
        <a class="chip" href="#/post/${o[0]}">${o[2]} ${o[1]}</a>
      `).join("")}
    </div>
  </div>`;
}

function breedsPage(){
  app.innerHTML=`
  <h2 style="margin-top:18px">🧬 اختر سلالتك</h2>
  <p class="mt">اختر صنف الحيوان لتنتقل مباشرة إلى نشر إعلانك.</p>
  ${animalCards()}`;
}

/* استمارة الإعلان (نشر + تعديل) */
function formPage(cat,ad){
  const bee=cat==="bees",
  c=CN[cat],
  x=ad?ad.a:{};

  let kind=x.kind||"",
  nego=ad?(ad.nego?1:0):-1;

  const items=(ad?ad.images:[]).map(u=>({src:u,url:u})),
  orig=[...(ad?ad.images:[])];

  app.innerHTML=`
  <div class="form">
    <a href="#/post" class="mt">‹ ${c[2]} ${c[1]} (تغيير النوع)</a>

    <h2>${ad?"تعديل الإعلان":"نشر إعلان"}</h2>

    ${bee?`
      <label>نوع العرض <b>*</b></label>

      <div class="big">
        <button type="button" data-k="box">📦 نحل بصناديق</button>
        <button type="button" data-k="nobox">🐝 نحل بغير صناديق</button>
      </div>

      <div id="bx" class="hide">
        <div class="two">
          <div>
            <label>عدد الخلايا <b>*</b></label>
            <input class="in" id="hv" type="number" min="1" value="${x.hives||1}">
          </div>

          <div>
            <label>نوع الصندوق</label>
            <select class="in" id="bt">
              <option>لانجستروث</option>
              <option>تقليدي</option>
              <option>أخرى</option>
            </select>
          </div>
        </div>
      </div>

      <div id="nb" class="hide">
        <label>النوع</label>
        <select class="in" id="sb">
          <option>طرد</option>
          <option>نوية</option>
          <option>طائفة منقولة</option>
        </select>
      </div>

      <div class="two">
        <div>
          <label>عدد الإطارات <b>*</b></label>
          <input class="in" id="fr" type="number" min="1" max="20" value="${x.frames||5}">
        </div>

        <div>
          <label>الملكة <b>*</b></label>
          <select class="in" id="qn">
            <option>ملقحة</option>
            <option>غير ملقحة</option>
            <option>عذراء</option>
            <option>بدون ملكة</option>
          </select>
        </div>
      </div>

      <details>
        <summary>مواصفات إضافية (اختياري)</summary>

        <div class="two">
          <div>
            <label>الإطارات المغطاة بالنحل</label>
            <input class="in" id="fb" type="number" min="0" value="${x.fb||""}">
          </div>

          <div>
            <label>الحضنة</label>
            <select class="in" id="bd">
              <option value="">—</option>
              <option>موجودة</option>
              <option>غير موجودة</option>
            </select>
          </div>
        </div>

        <div class="two">
          <div>
            <label>الوزن التقريبي (كغ)</label>
            <input class="in" id="bw" type="number" min="0" value="${x.weight||""}">
          </div>

          <div>
            <label>التسليم</label>
            <select class="in" id="dv">
              <option value="">—</option>
              <option>في المنحل</option>
              <option>توصيل بالاتفاق</option>
            </select>
          </div>
        </div>

        <label>سلالة النحل</label>
        <input class="in" id="bb" data-ar value="${esc(x.breed||"")}">
      </details>
    `:""}

    <label>وصف الإعلان <b>*</b></label>
    <textarea class="in" id="ds" data-ar rows="4" placeholder="اكتب تفاصيل ما تعرضه، مثال: كبش سمين، قطيع، حصان عربي أصيل...">${esc(ad?ad.desc:"")}</textarea>

    <label>صور الإعلان <span class="opt">(اختيارية، حتى ${MAXP} صور — الأولى هي الرئيسية)</span></label>
    <div id="pmh"></div>

    <label>السعر <b>*</b></label>

    <div class="big" id="pt">
      <button type="button" data-n="0">💰 سعر نهائي</button>
      <button type="button" data-n="1">🤝 للتفاوض</button>
    </div>

    <div id="prw" class="hide">
      <input class="in" id="pr" type="number" min="1" inputmode="numeric" placeholder="السعر بالدينار الجزائري (دج)" value="${ad&&!ad.nego?ad.price:""}">
    </div>

    <div class="two">
      <div>
        <label>الولاية <b>*</b></label>
        <select class="in" id="wl"></select>
      </div>

      <div>
        <label>البلدية <b>*</b></label>
        <select class="in" id="cm"></select>
      </div>
    </div>

    <label>رقم الهاتف <b>*</b></label>
    <input class="in" id="ph" type="tel" inputmode="tel" placeholder="05XXXXXXXX" value="${esc(ad?ad.phone:"")}">

    <div class="err" id="er"></div>

    <button class="btn" id="pb" style="width:100%;margin-top:12px">
      ${ad?"حفظ التعديلات":"نشر الإعلان"}
    </button>
  </div>`;

  locSel($("#wl"),$("#cm"),ad&&ad.wil,ad&&ad.com);
  photoMgr($("#pmh"),items);

  const setK=k=>{
    kind=k;
    $$(".big button[data-k]").forEach(b=>b.classList.toggle("on",b.dataset.k===k));
    $("#bx")&&$("#bx").classList.toggle("hide",k!=="box");
    $("#nb")&&$("#nb").classList.toggle("hide",k!=="nobox");
  };

  const setN=n=>{
    nego=n;
    $$("#pt button").forEach(b=>b.classList.toggle("on",+b.dataset.n===n));
    $("#prw").classList.toggle("hide",n!==0);
    if(n===1)$("#pr").value="";
  };

  $$(".big button[data-k]").forEach(b=>b.onclick=()=>setK(b.dataset.k));
  $$("#pt button").forEach(b=>b.onclick=()=>setN(+b.dataset.n));

  if(kind)setK(kind);
  if(nego>=0)setN(nego);

  if(bee){
    if(x.boxType)$("#bt").value=x.boxType;
    if(x.sub)$("#sb").value=x.sub;
    if(x.queen)$("#qn").value=x.queen;
    if(x.brood)$("#bd").value=x.brood;
    if(x.deliv)$("#dv").value=x.deliv;
  }

  $("#pb").onclick=async()=>{
    const v=i=>($(i)?$(i).value:"").trim(),
    er=m=>($("#er").textContent=m,0),
    ds=v("#ds"),
    phoneRaw=v("#ph"),
    ph=phoneRaw.replace(/[\s().-]/g,"");

    if(bee&&!kind)return er("اختر: نحل بصناديق أو بغير صناديق");

    if(ds.length<5)return er("اكتب وصفاً للإعلان (5 أحرف على الأقل)");

    if(/[A-Za-z]/.test(ds))return er("يرجى الكتابة باللغة العربية");

    if(nego<0)return er("اختر: سعر نهائي أو للتفاوض");

    if(nego===0&&!(+v("#pr")>0))return er("أدخل السعر بالدينار الجزائري");

    if(!v("#wl"))return er("اختر الولاية");

    if(!v("#cm"))return er("اختر البلدية");

    if(!/^(0|\+?213)[5-7]\d{8}$/.test(ph))
      return er("أدخل رقم هاتف جزائري صحيحاً");

    let a={};

    if(bee){
      const fr=+v("#fr"),fb=v("#fb");

      if(!(fr>=1))return er("أدخل عدد الإطارات");

      if(fb&&+fb>fr)return er("الإطارات المغطاة بالنحل لا تتجاوز عدد الإطارات");

      if(kind==="box"&&!(+v("#hv")>=1))return er("أدخل عدد الخلايا");

      a={kind,frames:fr,queen:v("#qn")};

      if(fb)a.fb=+fb;
      if(v("#bd"))a.brood=v("#bd");
      if(v("#bw"))a.weight=v("#bw");
      if(v("#dv"))a.deliv=v("#dv");

      if(v("#bb")){
        if(/[A-Za-z]/.test(v("#bb")))return er("يرجى الكتابة باللغة العربية");
        a.breed=v("#bb");
      }

      if(kind==="box"){
        a.hives=+v("#hv");
        a.boxType=v("#bt");
      }else a.sub=v("#sb");
    }

    const rec={
      cat,
      title:mkTitle(ds),
      desc:ds,
      price:nego?null:+v("#pr"),
      nego:nego===1,
      wil:v("#wl"),
      com:v("#cm"),

      /* حفظ رقم الهاتف بالشكل الذي كتبه صاحبه */
      phone:phoneRaw,

      a,
      _items:items
    };

    const b=$("#pb");
    b.disabled=true;
    b.textContent="جارٍ الحفظ...";

    try{
      const id=await saveRec("ads","sc_ads",rec,adRow,ad&&ad.id,orig);
      location.hash="#/ad/"+id;
    }catch(e){
      console.error(e);
      er("تعذر الحفظ، حاول مرة أخرى");
      b.disabled=false;
      b.textContent=ad?"حفظ التعديلات":"نشر الإعلان";
    }
  };
}

/* الخدمات البيطرية */
const mapsQ=c=>`https://www.google.com/maps?q=${c.lat},${c.lng}`,
mapsD=c=>`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`;

function vetPage(){
  app.innerHTML=`
  <h2 style="margin-top:18px">
    📍 دليل الأطباء البيطريين
    <a class="btn sm" href="#/vet/add">＋ سجّل عيادتك</a>
  </h2>

  <p class="mt">ابحث عن طبيب بيطري أو عيادة حسب الولاية والبلدية ونوع الخدمة.</p>

  <div class="flt" style="margin-bottom:12px">
    <div class="two">
      <div>
        <label>الولاية</label>
        <select class="in" id="w"></select>
      </div>

      <div>
        <label>البلدية</label>
        <select class="in" id="c"></select>
      </div>
    </div>

    <div class="two">
      <div>
        <label>نوع الخدمة</label>
        <select class="in" id="sv">
          <option value="">كل الخدمات</option>
          ${SV.map(s=>`<option>${s}</option>`).join("")}
        </select>
      </div>

      <div>
        <label>الحيوان</label>
        <select class="in" id="an">
          <option value="">كل الحيوانات</option>
          ${VA.map(a=>`<option value="${a[0]}">${a[1]}</option>`).join("")}
        </select>
      </div>
    </div>

    <label>بحث بالاسم</label>
    <input class="in" id="q" data-ar placeholder="اسم الطبيب أو العيادة">
  </div>

  <div class="mt" id="cn"></div>
  <div class="grid" id="rs" style="grid-template-columns:repeat(auto-fill,minmax(290px,1fr))"></div>`;

  locSel($("#w"),$("#c"),sessionStorage.w||"","",1);
  sessionStorage.w="";

  const run=()=>{
    const w=$("#w").value,
    c=$("#c").value,
    sv=$("#sv").value,
    an=$("#an").value,
    q=$("#q").value.trim();

    const r=clinics().filter(x=>
      (!w||x.wil===w)&&
      (!c||x.com===c)&&
      (!sv||x.services.includes(sv))&&
      (!an||x.animals.includes(an))&&
      (!q||(x.fname+" "+x.lname+" "+(x.desc||"")).includes(q))
    );

    $("#cn").textContent="الأطباء والعيادات المسجلة: "+r.length;

    $("#rs").innerHTML=r.length
      ?r.map(clCard).join("")
      :'<div class="empty" style="grid-column:1/-1">لا يوجد أطباء بيطريون مسجلون بهذه المعايير.</div>';
  };

  $$("#w,#c,#sv,#an,#q").forEach(e=>{
    e.oninput=run;
    e.onchange=run;
  });

  run();
}

function clCard(c){
  const im=c.images||[];

  return`
  <div class="clc">
    ${c.demo?'<span class="tag">تجريبي</span>':""}

    <div class="ph">
      ${im[0]?`<img src="${esc(im[0])}" loading="lazy" alt="">`:"🩺"}
    </div>

    <div class="cb">
      <div class="ct">د. ${esc(c.fname)} ${esc(c.lname)}</div>

      <div class="mt">
        📍 ${esc(c.wil)} · ${esc(c.com)}${c.address?" — "+esc(c.address):""}
      </div>

      <div>
        ${c.services.slice(0,4).map(s=>`
          <span class="sm2" style="background:var(--bl);color:var(--b);margin:2px 0 2px 4px;display:inline-block">${esc(s)}</span>
        `).join("")}
      </div>

      <details>
        <summary>التفاصيل</summary>

        <p style="white-space:pre-wrap">${esc(c.desc||"")}</p>

        ${c.services.length>4?`
          <p class="mt">${c.services.map(esc).join("، ")}</p>
        `:""}

        ${c.other?`
          <p class="mt">خدمات أخرى: ${esc(c.other)}</p>
        `:""}

        <p class="mt">
          يعالج:
          ${c.animals.map(a=>(VA.find(v=>v[0]===a)||[0,a])[1]).join("، ")||"—"}
        </p>

        <div class="thumbs">
          ${im.slice(1).map(u=>`
            <a href="${esc(u)}" target="_blank" rel="noopener">
              <img src="${esc(u)}" alt="" style="width:80px;height:60px;object-fit:cover;border-radius:6px">
            </a>
          `).join("")}
        </div>
      </details>

      <div class="acts">
        ${c.phone?`
          <a class="btn" href="tel:${esc(c.phone)}">📞 اتصال</a>
          <strong class="phone-number" dir="ltr" style="display:inline-flex;align-items:center;padding:8px 12px;border:1px solid var(--ln);border-radius:9px;font-size:15px">${esc(c.phone)}</strong>
        `:""}

        <a class="btn g" target="_blank" rel="noopener" href="${mapsQ(c)}">🗺️ عرض الموقع</a>
        <a class="btn s" target="_blank" rel="noopener" href="${mapsD(c)}">🧭 الاتجاهات</a>
      </div>
    </div>
  </div>`;
}

/* استمارة العيادة */
function mapPicker(la,ln,el){
  if(!window.L){
    el.innerHTML='<div class="empty">تعذر تحميل الخريطة. أدخل خط العرض وخط الطول يدوياً.</div>';
    return null;
  }

  const m=L.map(el).setView([+la.value||28.5,+ln.value||2.6],la.value?15:5);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
    maxZoom:19,
    attribution:"© مساهمو OpenStreetMap"
  }).addTo(m);

  let mk=null;

  const set=(a,b,fly)=>{
    la.value=a.toFixed(6);
    ln.value=b.toFixed(6);

    if(mk)mk.setLatLng([a,b]);
    else{
      mk=L.marker([a,b],{draggable:true}).addTo(m);
      mk.on("dragend",()=>{
        const p=mk.getLatLng();
        set(p.lat,p.lng);
      });
    }

    if(fly)m.setView([a,b],16);
  };

  m.on("click",e=>set(e.latlng.lat,e.latlng.lng));

  if(la.value&&ln.value)set(+la.value,+ln.value);

  [la,ln].forEach(x=>x.onchange=()=>{
    const a=parseFloat(la.value),b=parseFloat(ln.value);
    if(isFinite(a)&&isFinite(b))set(a,b,1);
  });

  return{
    locate(){
      if(!navigator.geolocation)return toast("المتصفح لا يدعم تحديد الموقع");

      navigator.geolocation.getCurrentPosition(
        p=>set(p.coords.latitude,p.coords.longitude,1),
        ()=>toast("تعذر تحديد موقعك، اضغط على الخريطة")
      );
    }
  };
}

function clinicForm(cl){
  const items=(cl?cl.images:[]).map(u=>({src:u,url:u})),
  orig=[...(cl?cl.images:[])];

  app.innerHTML=`
  <div class="form">
    <a href="#/vet" class="mt">‹ الخدمات البيطرية</a>

    <h2>${cl?"تعديل العيادة":"+ أضف عيادتك البيطرية"}</h2>

    <div class="two">
      <div>
        <label>الاسم <b>*</b></label>
        <input class="in" id="fn" data-ar value="${esc(cl?cl.fname:"")}">
      </div>

      <div>
        <label>اللقب <b>*</b></label>
        <input class="in" id="ln2" data-ar value="${esc(cl?cl.lname:"")}">
      </div>
    </div>

    <label>رقم الهاتف <b>*</b></label>
    <input class="in" id="ph" type="tel" inputmode="tel" placeholder="05XXXXXXXX" value="${esc(cl?cl.phone:"")}">

    <div class="two">
      <div>
        <label>الولاية <b>*</b></label>
        <select class="in" id="wl"></select>
      </div>

      <div>
        <label>البلدية <b>*</b></label>
        <select class="in" id="cm"></select>
      </div>
    </div>

    <label>عنوان مقر العيادة <b>*</b></label>
    <input class="in" id="ad" data-ar value="${esc(cl?cl.address:"")}" placeholder="الشارع، الحي، معلم قريب">

    <label>موقع العيادة على الخريطة <b>*</b> <span class="opt">اضغط على الخريطة أو اسحب العلامة</span></label>

    <button type="button" class="btn s sm" id="loc">📍 استخدم موقعي الحالي</button>

    <div id="mp"></div>

    <div class="two">
      <div>
        <label>خط العرض</label>
        <input class="in" id="la" inputmode="decimal" value="${cl?cl.lat:""}">
      </div>

      <div>
        <label>خط الطول</label>
        <input class="in" id="lo" inputmode="decimal" value="${cl?cl.lng:""}">
      </div>
    </div>

    <label>صور العيادة <span class="opt">(اختيارية، حتى ${MAXP} صور)</span></label>
    <div id="pmh"></div>

    <label>وصف عام للطبيب والعيادة</label>
    <textarea class="in" id="ds" data-ar rows="3">${esc(cl?cl.desc:"")}</textarea>

    <label>الخدمات المقدمة <b>*</b></label>
    <div class="chk" id="sv">
      ${SV.map(s=>`
        <label>
          <input type="checkbox" value="${s}" ${cl&&cl.services.includes(s)?"checked":""}>
          ${s}
        </label>
      `).join("")}
    </div>

    <label>خدمات أخرى (اكتب وصفها)</label>
    <input class="in" id="ot" data-ar value="${esc(cl?cl.other||"":"")}">

    <label>الحيوانات التي تعالجها <b>*</b></label>
    <div class="chk" id="an">
      ${VA.map(a=>`
        <label>
          <input type="checkbox" value="${a[0]}" ${cl&&cl.animals.includes(a[0])?"checked":""}>
          ${a[1]}
        </label>
      `).join("")}
    </div>

    <div class="err" id="er"></div>

    <button class="btn" id="pb" style="width:100%;margin-top:12px">
      ${cl?"حفظ التعديلات":"نشر العيادة"}
    </button>
  </div>`;

  locSel($("#wl"),$("#cm"),cl&&cl.wil,cl&&cl.com);
  photoMgr($("#pmh"),items);

  const mp=mapPicker($("#la"),$("#lo"),$("#mp"));

  $("#loc").onclick=()=>mp?mp.locate():toast("الخريطة غير متاحة، أدخل الإحداثيات يدوياً");

  $("#pb").onclick=async()=>{
    const v=i=>$(i).value.trim(),
    er=m=>($("#er").textContent=m,0),
    ph=v("#ph").replace(/[\s.-]/g,""),
    la=parseFloat(v("#la")),
    lo=parseFloat(v("#lo")),
    sv=$$("#sv input:checked").map(x=>x.value),
    an=$$("#an input:checked").map(x=>x.value);

    if(!v("#fn")||!v("#ln2"))return er("أدخل الاسم واللقب");

    if(!/^(0|\+?213)[5-7]\d{8}$/.test(ph))
      return er("أدخل رقم هاتف جزائري صحيحاً");

    if(!v("#wl")||!v("#cm"))return er("اختر الولاية والبلدية");

    if(!v("#ad"))return er("أدخل عنوان مقر العيادة");

    if(!(la>=18&&la<=38&&lo>=-9&&lo<=12))
      return er("حدّد موقع العيادة على الخريطة (داخل الجزائر)");

    if(!sv.length&&!v("#ot"))return er("اختر خدمة واحدة على الأقل");

    if(!an.length)return er("اختر الحيوانات التي تعالجها");

    if([v("#fn"),v("#ln2"),v("#ad"),v("#ds"),v("#ot")].some(t=>/[A-Za-z]/.test(t)))
      return er("يرجى الكتابة باللغة العربية");

    const rec={
      fname:v("#fn"),
      lname:v("#ln2"),
      phone:ph,
      wil:v("#wl"),
      com:v("#cm"),
      address:v("#ad"),
      lat:la,
      lng:lo,
      desc:v("#ds"),
      services:sv,
      other:v("#ot"),
      animals:an,
      _items:items
    };

    const b=$("#pb");
    b.disabled=true;
    b.textContent="جارٍ الحفظ...";

    try{
      await saveRec("clinics","sc_cl",rec,clRow,cl&&cl.id,orig);
      toast("تم حفظ العيادة");
      location.hash="#/vet";
    }catch(e){
      console.error(e);
      er("تعذر الحفظ، حاول مرة أخرى");
      b.disabled=false;
      b.textContent=cl?"حفظ التعديلات":"نشر العيادة";
    }
  };
}

/* حسابي: البريد الإلكتروني وكلمة المرور مع تأكيد البريد */
async function mePage(mode="me"){
  await syncUser();

  const ads=all().filter(a=>a.mine&&!a.demo),
  cls=clinics().filter(c=>c.mine&&!c.demo);

  const accountForm=SB&&(ANON||!UID)?`
    <div class="form" style="max-width:520px;margin:12px 0">

      <label>البريد الإلكتروني <b>*</b></label>

      <input class="in"
        id="em"
        type="email"
        inputmode="email"
        placeholder="example@email.com"
        dir="ltr"
        autocomplete="email">

      <label>كلمة المرور <b>*</b></label>

      <input class="in"
        id="pw"
        type="password"
        placeholder="أدخل كلمة المرور"
        dir="ltr"
        autocomplete="${mode==="register"?"new-password":"current-password"}">

      <div class="note">
        ${mode==="register"
          ?"ستصلك رسالة لتأكيد بريدك الإلكتروني. لا تحتاج كلمة المرور إلى تأكيد مستقل."
          :"أدخل بريدك الإلكتروني وكلمة المرور للدخول إلى حسابك."}
      </div>

      <button class="btn" id="lg" style="width:100%;margin-top:12px">
        ${mode==="register"?"إنشاء الحساب":"تسجيل الدخول"}
      </button>

      <div class="err" id="er"></div>

      <p class="note" style="margin-top:12px">
        ${mode==="register"
          ?'لديك حساب بالفعل؟ <a href="#/login">تسجيل الدخول</a>'
          :'ليس لديك حساب؟ <a href="#/register">إنشاء حساب جديد</a>'}
      </p>

    </div>
  `:"";

  app.innerHTML=`
  <div class="form" style="max-width:760px">

    <h2 style="margin-top:0">
      ${mode==="register"?"📝 إنشاء حساب":mode==="login"?"🔐 تسجيل الدخول":"👤 حسابي"}
    </h2>

    ${SB
      ?UID&&!ANON
        ?`
          <p class="mt">البريد الإلكتروني: <b dir="ltr">${esc(EMAIL)}</b></p>
          <button class="btn o sm" id="out" style="margin-top:8px">تسجيل الخروج</button>
        `
        :accountForm
      :'<p class="mt">الوضع التجريبي: الإعلانات محفوظة في هذا المتصفح فقط.</p>'
    }

    ${UID&&!ANON?`

      <h2 style="font-size:18px">إعلاناتي (${ads.length})</h2>

      ${ads.map(a=>`
        <div class="row">
          <a href="#/ad/${a.id}">${CN[a.cat][2]} ${esc(a.title)}</a>

          <span class="acts">
            <a class="btn s sm" href="#/edit/${a.id}">تعديل</a>
            <button class="btn o sm" data-d="a:${a.id}">حذف</button>
          </span>
        </div>
      `).join("")||'<div class="empty">لا توجد إعلانات.</div>'}

      <h2 style="font-size:18px">عياداتي (${cls.length})</h2>

      ${cls.map(c=>`
        <div class="row">
          <span>🩺 د. ${esc(c.fname)} ${esc(c.lname)} — ${esc(c.wil)}</span>

          <span class="acts">
            <a class="btn s sm" href="#/vet/edit/${c.id}">تعديل</a>
            <button class="btn o sm" data-d="c:${c.id}">حذف</button>
          </span>
        </div>
      `).join("")||'<div class="empty">لا توجد عيادات.</div>'}

    `:""}

  </div>`;

  const em=()=>($("#em")?.value||"").trim(),
  pw=()=>$("#pw")?.value||"",
  msg=m=>{
    if($("#er"))$("#er").textContent=m;
  };

  if($("#lg"))$("#lg").onclick=async()=>{
    const email=em(),
    password=pw();

    if(!/^\S+@\S+\.\S+$/.test(email))
      return msg("أدخل بريداً إلكترونياً صحيحاً.");

    if(password.length<6)
      return msg("كلمة المرور يجب أن تتكون من 6 أحرف على الأقل.");

    const b=$("#lg");
    b.disabled=true;
    b.textContent="يرجى الانتظار...";

    try{
      if(mode==="register"){

        /* إنشاء حساب جديد */
        const {data,error}=await SB.auth.signUp({
          email,
          password,
          options:{
            emailRedirectTo:location.origin+location.pathname+"#/login"
          }
        });

        if(error)throw error;

        if(data.session){
          await syncUser();
          stale();
          toast("تم إنشاء الحساب بنجاح.");
          location.hash="#/me";
        }else{
          msg("تم إنشاء الحساب. أرسلنا رسالة إلى بريدك الإلكتروني. افتحها واضغط رابط التأكيد، ثم سجّل الدخول باستعمال بريدك وكلمة المرور.");
          b.disabled=false;
          b.textContent="إنشاء الحساب";
        }

      }else{

        /* تسجيل الدخول بالبريد وكلمة المرور */
        const {data,error}=await SB.auth.signInWithPassword({
          email,
          password
        });

        if(error)throw error;

        await syncUser();
        stale();
        toast("تم تسجيل الدخول بنجاح.");
        location.hash="#/me";
      }

    }catch(e){
      console.error(e);

      const m=e.message||"";

      if(m.toLowerCase().includes("email not confirmed")){
        msg("يجب تأكيد بريدك الإلكتروني أولاً. افتح رسالة التأكيد التي وصلتك.");
      }else if(m.toLowerCase().includes("invalid login credentials")){
        msg("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
      }else{
        msg("تعذرت العملية: "+m);
      }

      b.disabled=false;
      b.textContent=mode==="register"?"إنشاء الحساب":"تسجيل الدخول";
    }
  };

  if($("#out"))$("#out").onclick=async()=>{
    await SB.auth.signOut();

    UID=null;
    ANON=true;
    EMAIL="";

    stale();
    location.hash="#/";
    route();
  };

  $$("[data-d]").forEach(b=>b.onclick=async()=>{
    if(!confirm("حذف نهائي؟"))return;

    const[t,id]=b.dataset.d.split(":"),
    o=t==="a"?ads.find(x=>x.id===id):cls.find(x=>x.id===id);

    if(await delRec(
      t==="a"?"ads":"clinics",
      t==="a"?"sc_ads":"sc_cl",
      id,
      o.images
    ))mePage("me");
  });
}

/* التوجيه */
async function route(){
  const h=location.hash.slice(1)||"/",
  p=h.split("/");

  window.scrollTo(0,0);

  if(SB&&Date.now()-LT>30000)
    app.innerHTML='<div class="empty">جارٍ التحميل…</div>';

  await ensure();

  $$("#nav a").forEach(a=>
    a.classList.toggle("on",a.getAttribute("href")==="#"+h)
  );

  const ok=k=>CN[k];

  if(SB&&ANON&&(
    p[1]==="post"||
    p[1]==="edit"||
    (p[1]==="vet"&&(p[2]==="add"||p[2]==="edit"))
  )){
    app.innerHTML=`
      <div class="form" style="max-width:620px">
        <h2>🔐 تسجيل الدخول مطلوب</h2>
        <p>لنشر إعلان أو إضافة عيادة، سجّل الدخول أولاً باستخدام بريدك الإلكتروني وكلمة المرور.</p>
        <a class="btn" href="#/login">تسجيل الدخول</a>
        <a class="btn s" href="#/register">إنشاء حساب</a>
      </div>
    `;
    return;
  }

  if(h==="/")home();

  else if(p[1]==="bees")listPage("bees");

  else if(p[1]==="c"&&(p[2]==="all"||ok(p[2])))listPage(p[2]);

  else if(p[1]==="vet"&&p[2]==="add")clinicForm();

  else if(p[1]==="vet"&&p[2]==="edit"){
    const c=clinics().find(x=>x.id===p[3]);

    c&&c.mine&&!c.demo
      ?clinicForm(c)
      :app.innerHTML='<div class="empty">لا يمكنك تعديل هذه العيادة.</div>';
  }

  else if(p[1]==="vet")vetPage();

  else if(p[1]==="post"&&ok(p[2]))formPage(p[2]);

  else if(p[1]==="post")postChooser();

  else if(p[1]==="edit"){
    const a=all().find(x=>x.id===p[2]);

    a&&a.mine&&!a.demo
      ?formPage(a.cat,a)
      :app.innerHTML='<div class="empty">لا يمكنك تعديل هذا الإعلان.</div>';
  }

  else if(p[1]==="ad")adPage(p[2]);

  else if(p[1]==="breeds")breedsPage();

  else if(p[1]==="me")mePage("me");

  else if(p[1]==="register")mePage("register");

  else if(p[1]==="login")mePage("login");

  else home();

  if(SB&&ERR)
    app.insertAdjacentHTML("afterbegin",`<div class="err" style="margin:10px 0">${ERR}</div>`);
}

addEventListener("hashchange",route);
route();
