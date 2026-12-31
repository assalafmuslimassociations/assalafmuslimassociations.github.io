/* Daily Quran verse, virtue and hadith on the home page. Text is fetched, not typed here. */
(()=>{
  const VIRTUES=[['Patience','2:153'],['Gratitude','14:7'],['Truthfulness','9:119'],['Justice and kindness','16:90'],['Honouring parents','17:23'],['Forgiveness','24:22'],['Trust in Allah','65:3'],['Humility','25:63'],['Unity','3:103'],['Keeping promises','17:34'],['Charity','2:261'],['Guarding the tongue','49:12'],['Brotherhood','49:10'],['Respect for others','49:11'],['Checking news','49:6'],['Fairness','4:135'],['Trustworthiness','4:58'],['Prayer','29:45'],['Remembering Allah','33:41'],['Repentance','66:8'],['Good speech','2:83'],['Repelling evil with good','41:34'],['Restraining anger','3:134'],['Modesty','24:30'],['Moderation','25:67'],['Cooperation in good','5:2'],['Seeking knowledge','58:11'],['Sincerity','98:5'],['Hope','39:53'],['Steadfastness','41:30'],['Caring for neighbours','4:36'],['Honest trade','83:1'],['Mercy','21:107'],['Peacemaking','49:9'],['Consultation','42:38'],['Avoiding pride','31:18'],['God-consciousness','59:18'],['Calling to good','3:104'],['Feeding the needy','76:8'],['Perseverance','3:200']];
  const now=new Date(),day=Math.floor((now-now.getTimezoneOffset()*6e4)/864e5);
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()};
  const ayah=async ref=>{const {data}=await get('https://api.alquran.cloud/v1/ayah/'+ref+'/editions/quran-uthmani,en.sahih');
    return{ar:data[0].text,en:data[1].text,from:'Quran '+ref+' ('+data[0].surah.englishName+')'}};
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
  function card(title,load,key){
    const c=el('article','','background:#fff;border:1px solid #dbe8e0;border-radius:16px;padding:16px;margin-top:10px;text-align:center;color:#1f2937');
    const msg=el('p','Loading…','font-size:13px');
    c.append(el('h3',title,"font:700 20px/1.2 'Cormorant Garamond',Georgia,serif;color:#0b3d2e"),msg);
    const show=d=>{msg.remove();
      const ar=el('p',d.ar,'font-size:21px;line-height:2;margin-top:8px;color:#0b3d2e');ar.dir='rtl';ar.lang='ar';ar.translate=false;
      c.append(ar,el('p',d.en,'font-size:14px;line-height:1.6;margin-top:6px'),el('small',d.from,'display:block;margin-top:8px;color:#8a6d1d;font-weight:700'))};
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
    box.append(card('Verse of the day',()=>ayah(pick(6236)),'verse2'),
      card('Virtue of the day: '+virtue,()=>ayah(ref),'virtue2'),card('Hadith of the day',hadith,'hadith2'));
    q.before(box);
  },500);
})();
