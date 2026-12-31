/* Daily Quran verse, virtue and hadith on the home page. Text is fetched, not typed here. */
(()=>{
  const VIRTUES=[['Patience','2:153'],['Gratitude','14:7'],['Truthfulness','9:119'],['Justice and kindness','16:90'],['Honouring parents','17:23'],['Forgiveness','24:22'],['Trust in Allah','65:3'],['Humility','25:63'],['Unity','3:103'],['Keeping promises','17:34'],['Charity','2:261'],['Guarding the tongue','49:12'],['Brotherhood','49:10'],['Respect for others','49:11'],['Checking news','49:6'],['Fairness','4:135'],['Trustworthiness','4:58'],['Prayer','29:45'],['Remembering Allah','33:41'],['Repentance','66:8'],['Good speech','2:83'],['Repelling evil with good','41:34'],['Restraining anger','3:134'],['Modesty','24:30'],['Moderation','25:67'],['Cooperation in good','5:2'],['Seeking knowledge','58:11'],['Sincerity','98:5'],['Hope','39:53'],['Steadfastness','41:30'],['Caring for neighbours','4:36'],['Honest trade','83:1'],['Mercy','21:107'],['Peacemaking','49:9'],['Consultation','42:38'],['Avoiding pride','31:18'],['God-consciousness','59:18'],['Calling to good','3:104'],['Feeding the needy','76:8'],['Perseverance','3:200']];
  const now=new Date(),day=Math.floor((now-now.getTimezoneOffset()*6e4)/864e5);
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()};
  const one=ref=>get('https://api.alquran.cloud/v1/ayah/'+ref+'/editions/quran-uthmani,en.sahih').then(r=>r.data);
  /* a short verse is shown with its neighbours from the same surah, so the meaning is complete */
  const ayah=async ref=>{const first=await one(ref),{number:s,englishName,numberOfAyahs}=first[0].surah;
    const list=[first];let lo=first[0].numberInSurah,hi=lo;
    const short=()=>list.map(v=>v[1].text).join(' ').length<220&&list.length<5;
    while(short()&&(lo>1||hi<numberOfAyahs)){
      if(lo>1)list.unshift(await one(s+':'+--lo));
      if(short()&&hi<numberOfAyahs)list.push(await one(s+':'+ ++hi));
    }
    return{ar:list.map(v=>v[0].text+(list.length>1?' \u06dd'+v[0].numberInSurah.toLocaleString('ar-EG'):'')).join(' '),
      en:list.map(v=>(list.length>1?'('+v[0].numberInSurah+') ':'')+v[1].text).join(' '),
      from:'Quran '+s+':'+lo+(hi>lo?'\u2013'+hi:'')+' ('+englishName+')'}};
  /* a different number each day */
  const pick=(max,i=0)=>((day+i*97)*2654435761%4294967296)%max+1;
  const BOOKS=[['bukhari','Sahih al-Bukhari',7500],['muslim','Sahih Muslim',7500],['abudawud','Sunan Abu Dawud',5270],['tirmidhi','Jami at-Tirmidhi',3950],['nasai','Sunan an-Nasai',5750],['ibnmajah','Sunan Ibn Majah',4340],['malik','Muwatta Malik',1850],['nawawi','Forty Hadith of an-Nawawi',42],['qudsi','Forty Hadith Qudsi',40]];
  const hadith=async()=>{const u='https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/';
    for(let i=0;i<12;i++){
      const [id,name,max]=BOOKS[(day+(i>>2))%BOOKS.length],n=pick(max,i);
      try{const e=(await get(u+'eng-'+id+'/'+n+'.json')).hadiths[0];
        /* in the four Sunan, only those graded sahih or hasan */
        if(['abudawud','tirmidhi','nasai','ibnmajah'].includes(id)&&!(e.grades||[]).some(g=>/albani/i.test(g.name)&&/sahih|hasan/i.test(g.grade)&&!/da.?if/i.test(g.grade)))continue;
        if(!e.text||e.text.length>1200)continue;
        const a=(await get(u+'ara-'+id+'/'+n+'.json')).hadiths[0];
        if(a.text)return{ar:a.text,en:e.text,from:name+', no. '+n};
      }catch(x){}
    }
    throw new Error('none');
  };

  const el=(tag,text,css)=>{const x=document.createElement(tag);x.textContent=text||'';if(css)x.style.cssText=css;return x};
  const clamp=(x,n)=>x.style.cssText+=';display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:'+n+';overflow:hidden';
  const arabic=d=>{const x=el('p',d.ar,'font-size:21px;line-height:2;margin-top:8px;color:#0b3d2e');x.dir='rtl';x.lang='ar';x.translate=false;return x};
  const english=d=>el('p',d.en,'font-size:14px;line-height:1.6;margin-top:6px');
  const source=d=>el('small',d.from,'display:block;margin-top:8px;color:#8a6d1d;font-weight:700');
  const btn=(text,fn)=>{const b=el('button',text,'display:block;margin:10px auto 0;min-height:44px;padding:8px 18px;border:0;border-radius:10px;background:#0b3d2e;color:#fff;font-weight:700;font-size:13px');b.type='button';b.onclick=fn;return b};
  /* the whole reading, on its own screen */
  function reader(title,d){
    const v=el('div','','position:fixed;inset:0;z-index:99990;background:#fff;color:#1f2937;overflow-y:auto;padding:calc(16px + env(safe-area-inset-top)) 18px 48px;text-align:center');
    v.setAttribute('role','dialog');v.setAttribute('aria-label',title);
    const close=btn('Close',()=>v.remove());
    v.append(close,el('h3',title,'margin-top:16px'),arabic(d),english(d),source(d));
    document.body.append(v);close.focus();
  }
  function card(title,load,key,englishFirst){
    const c=el('article','','background:#fff;border:1px solid #dbe8e0;border-radius:16px;padding:16px;margin-top:10px;text-align:center;color:#1f2937');
    const msg=el('p','Loading…','font-size:13px');
    c.append(el('h3',title,"font:700 20px/1.2 'Cormorant Garamond',Georgia,serif;color:#0b3d2e"),msg);
    const show=d=>{msg.remove();
      const ar=arabic(d),en=english(d),long=d.ar.length>160||d.en.length>220;
      if(long){clamp(ar,2);clamp(en,4)}
      c.append(...(englishFirst?[en,ar]:[ar,en]),source(d));
      /* keep this above the Share button, which may already be there */
      if(long)c.insertBefore(btn('Read full',()=>reader(title,d)),c.querySelector('.ama-share'))};
    let saved;try{saved=JSON.parse(localStorage.getItem('ama_daily_'+key))}catch(e){}
    if(saved&&saved.day===day)show(saved.d);
    else load().then(d=>{show(d);try{localStorage.setItem('ama_daily_'+key,JSON.stringify({day,d}))}catch(e){}})
      .catch(()=>{msg.textContent='Connect to the internet to load today’s reading.'});
    return c;
  }
  const timer=setInterval(()=>{
    const q=document.querySelector('#home .q');if(!q)return;clearInterval(timer);
    const [virtue,ref]=VIRTUES[day%VIRTUES.length];
    const box=el('section','','width:100%;margin:12px 0');box.id='ama-daily';
    box.append(card('Verse of the day',()=>ayah(pick(6236)),'verse3'),
      card('Virtue of the day: '+virtue,()=>ayah(ref),'virtue3'),card('Hadith of the day',hadith,'hadith2',true));
    q.before(box);
  },500);
})();
