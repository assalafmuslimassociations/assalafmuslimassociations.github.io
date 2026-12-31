/* Daily Quran passage with its explanation on the home page. Text is fetched, not typed here. */
(()=>{
  const now=new Date(),day=Math.floor((now-now.getTimezoneOffset()*6e4)/864e5);
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()};
  const one=ref=>get('https://api.alquran.cloud/v1/ayah/'+ref+'/editions/quran-uthmani,en.sahih').then(r=>r.data);
  /* hand-picked passages with a clear lesson: surah, first verse, last verse, lesson */
  const PASSAGES=[
    [2,152,157,'Remember Allah, and meet hardship with patience and prayer.'],
    [2,261,264,'Give for Allah’s sake, and never remind people of what you gave.'],
    [3,102,105,'Stay united and invite one another to good.'],
    [3,133,136,'Give in ease and hardship, hold your anger and pardon people.'],
    [4,135,136,'Be just, even against yourself or your family.'],
    [14,5,8,'Be grateful. Allah promises increase to the thankful.'],
    [16,90,92,'Be fair and kind, and keep your promises.'],
    [17,23,27,'Honour your parents, give relatives their due and do not waste.'],
    [17,34,37,'Keep your word, trade honestly and walk humbly.'],
    [23,1,4,'Success comes with humility in prayer, avoiding idle talk and giving zakat.'],
    [25,63,68,'Walk humbly, answer harshness with peace and spend with balance.'],
    [31,13,19,'Teach children faith, prayer, patience and good manners.'],
    [39,53,55,'Never despair of Allah’s mercy. Turn back to Him.'],
    [41,30,35,'Stay firm, and answer harm with what is better.'],
    [49,9,13,'Make peace, avoid mockery and backbiting, and honour one another.'],
    [59,18,21,'Look at what you are preparing for tomorrow.'],
    [2,285,286,'Believe, obey and ask Allah for help. He does not burden a soul beyond what it can bear.'],
    [93,1,11,'Allah has not left you. Be gentle to the orphan and the one who asks.'],
    [94,1,8,'With hardship comes ease, so keep striving.'],
    [103,1,3,'Value your time: believe, do good, and advise each other to truth and patience.'],
    [107,1,7,'Worship is incomplete if we neglect the orphan and the needy.']
  ];
  /* the explanation is quoted from Tafsir al-Jalalayn, never written by this app */
  const tafsir=(s,n)=>get('https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/en-al-jalalayn/'+s+'/'+n+'.json')
    .then(j=>String(j.text||'').replace(/<[^>]*>/g,'').trim());
  /* jumps around the list so the order feels random, and shows every passage before repeating */
  const passage=async(chosen)=>{const [s,lo,hi,lesson]=chosen||PASSAGES[day*8%PASSAGES.length];
    const nums=Array.from({length:hi-lo+1},(_,i)=>lo+i);
    const list=await Promise.all(nums.map(n=>one(s+':'+n)));
    const notes=await Promise.all(nums.map(n=>tafsir(s,n).then(t=>t&&'('+n+') '+t).catch(()=>'')));
    return{ar:list.map(v=>v[0].text+' \u06dd'+v[0].numberInSurah.toLocaleString('ar-EG')).join(' '),
      en:list.map(v=>'('+v[0].numberInSurah+') '+v[1].text).join(' '),
      lesson,from:'Quran '+s+':'+lo+'\u2013'+hi+' ('+list[0][0].surah.englishName+')',
      meaning:notes.filter(Boolean).join(' ')}};
  const el=(tag,text,css)=>{const x=document.createElement(tag);x.textContent=text||'';if(css)x.style.cssText=css;return x};
  const clamp=(x,n)=>x.style.cssText+=';display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:'+n+';overflow:hidden';
  const arabic=d=>{const x=el('p',d.ar,'font-size:21px;line-height:2;margin-top:8px;color:#0b3d2e');x.dir='rtl';x.lang='ar';x.translate=false;return x};
  const english=d=>el('p',d.en,'font-size:14px;line-height:1.6;margin-top:6px');
  const source=d=>el('small',d.from,'display:block;margin-top:8px;color:#8a6d1d;font-weight:700');
  const btn=(text,fn)=>{const b=el('button',text,'display:block;margin:10px auto 0;min-height:44px;padding:8px 18px;border:0;border-radius:10px;background:#0b3d2e;color:#fff;font-weight:700;font-size:13px');b.type='button';b.onclick=fn;return b};
  /* watercolour wash and lace corners, drawn here so no picture file is needed */
  const url=svg=>'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  const blot=(x,y,rx,ry,c,o)=>"<ellipse cx='"+x+"' cy='"+y+"' rx='"+rx+"' ry='"+ry+"' fill='"+c+"' opacity='"+o+"'/>";
  const WASH="<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400' preserveAspectRatio='none'><filter id='w' x='-30%' y='-30%' width='160%' height='160%'><feTurbulence type='fractalNoise' baseFrequency='.018' numOctaves='4' seed='7'/><feDisplacementMap in='SourceGraphic' scale='95' xChannelSelector='R' yChannelSelector='G'/><feGaussianBlur stdDeviation='2'/></filter><g filter='url(#w)'>"
    +blot(200,200,160,155,'#d9cdee',.45)+blot(145,115,90,75,'#b9a3e0',.42)+blot(285,135,75,70,'#b5dcd4',.45)+blot(120,275,80,75,'#bcc8ec',.4)+blot(275,285,95,70,'#d9b8db',.45)+blot(205,195,100,85,'#f6f3f8',.6)+"</g></svg>";
  const PAINT='background:'+url(WASH)+' center/100% 100% no-repeat,#fbfaf7';
  /* one corner: a lace half-flower with two leafy sprays */
  const ring=(r,extra)=>"<circle cx='30' cy='30' r='"+r+"' "+extra+"/>";
  const leaf=(x,y,a,k)=>"<path transform='translate("+x+" "+y+") rotate("+a+") scale("+k+")' d='M0 0C6-8 18-8 26 0C18 8 6 8 0 0ZM2 0H19'/>";
  const petals=Array.from({length:12},(_,i)=>"<path transform='rotate("+i*30+" 30 30)' d='M30 24C25 18 27 13 30 11C33 13 35 18 30 24'/>").join('');
  const spray="<path d='M48 24C66 8 92 8 114 14S140 14 142 6M62 16c6-12 20-12 20-3s-12 8-10 1'/>"+leaf(60,14,-50,.8)+leaf(74,11,35,.8)+leaf(88,11,-38,.9)+leaf(102,13,38,.8)+leaf(114,14,-28,.7)+leaf(128,14,28,.6);
  const LACE="<svg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150' fill='none' stroke='#7f7896' stroke-width='.9'>"
    +ring(27,"stroke-width='3' stroke-dasharray='.1 6' stroke-linecap='round'")+ring(23,'')+ring(20,"stroke-dasharray='2 2'")+petals+ring(6,'')+ring(2,'')
    +spray+"<g transform='matrix(0 1 1 0 0 0)'>"+spray+"</g>"+leaf(48,48,45,1)+"</svg>";
  const corner=(at,flip)=>{const x=el('span','','position:absolute;width:96px;height:96px;pointer-events:none;'+at+';transform:scale('+flip+');background:'+url(LACE)+' center/contain no-repeat');x.setAttribute('aria-hidden','true');return x};
  const divider=()=>{const x=el('span','','display:block;height:18px;margin:6px 0;background:'+url("<svg xmlns='http://www.w3.org/2000/svg' width='200' height='18' fill='none' stroke='#6f6888'><path d='M10 9H82M118 9h72M82 9c6-8 14-6 12 0s-10 4-6-1M118 9c-6-8-14-6-12 0s10 4 6-1M100 3l3 6-3 6-3-6z'/></svg>")+' center/contain no-repeat');x.setAttribute('aria-hidden','true');return x};
  const lesson=d=>{const x=el('p','Lesson: '+d.lesson,"margin:6px 14px 0;font:600 21px/1.35 'Cormorant Garamond',Georgia,serif;color:#24202e");return x};
  /* taken from the splash screen already in index.html */
  const LOGO=document.querySelector('#splash img')?.src||'apple-touch-icon.png';
  const logo=()=>{const i=el('img','','display:block;width:36px;height:36px;border-radius:50%;margin:0 auto 4px');i.src=LOGO;i.alt='AMA logo';return i};
  const meaning=d=>{const x=el('div','','margin-top:14px;padding-top:12px;border-top:1px solid #b9b2cc');
    if(d.meaning)x.append(el('h4','What it means (Tafsir al-Jalalayn)',"font:700 18px/1.3 'Cormorant Garamond',Georgia,serif;color:#0b3d2e"),el('p',d.meaning,'font-size:14px;line-height:1.6;margin-top:6px'));
    else x.style.display='none';
    return x};
  /* the whole reading, on its own screen */
  function reader(title,d){
    const v=el('div','','position:fixed;inset:0;z-index:99990;color:#1f2937;overflow-y:auto;padding:calc(16px + env(safe-area-inset-top)) 18px 48px;text-align:center;'+PAINT);
    v.setAttribute('role','dialog');v.setAttribute('aria-label',title);
    const close=btn('Close',()=>v.remove());
    v.append(close,logo(),el('h3',title,'margin-top:16px'),arabic(d),english(d),source(d),lesson(d),meaning(d));
    document.body.append(v);close.focus();
  }
  function card(title,load,key){
    const c=el('article','','position:relative;border:1px solid #ddd6ea;border-radius:20px;overflow:hidden;padding:30px 22px 26px;margin-top:10px;text-align:center;color:#1f2937;'+PAINT);
    const msg=el('p','Loading…','font-size:13px');
    c.append(logo(),el('h3',title,"font:700 20px/1.2 'Cormorant Garamond',Georgia,serif;color:#0b3d2e"),msg);
    c.append(corner('top:0;left:0','1,1'),corner('top:0;right:0','-1,1'),corner('bottom:0;left:0','1,-1'),corner('bottom:0;right:0','-1,-1'));
    const show=d=>{msg.remove();
      const ar=arabic(d),en=english(d);
      /* short on the home page; the explanation and full text open with Read full */
      clamp(ar,1);clamp(en,2);
      c.append(lesson(d),divider(),ar,en,source(d));
      /* keep this above the Share button, which may already be there */
      c.insertBefore(btn('Read full',()=>reader(title,d)),c.querySelector('.ama-share'))};
    let saved;try{saved=JSON.parse(localStorage.getItem('ama_daily_'+key))}catch(e){}
    if(saved&&saved.day===day)show(saved.d);
    else load().then(d=>{show(d);try{if(d.meaning)localStorage.setItem('ama_daily_'+key,JSON.stringify({day,d}))}catch(e){}})
      .catch(()=>{msg.textContent='Connect to the internet to load today’s reading.'});
    return c;
  }
  /* a leader's own choice: a post published today with a title like "Verse 2:255" or "Verse 2:152-157";
     the message of that post is the lesson */
  function choose(box){
    let shown='';
    const listen=()=>{const b=window.amaPortalBackend,o=b?.firestoreOps;if(!o)return setTimeout(listen,1000);
      o.onSnapshot(o.query(o.collection(b.db,'stories'),o.orderBy('createdAt','desc')),async snap=>{
        let pick;
        for(const doc of snap.docs){const x=doc.data(),m=String(x.title||'').trim().match(/^verses?\s+(\d+)\s*:\s*(\d+)(?:\s*[-\u2013]\s*(\d+))?$/i);
          if(!m||(x.createdAt?.toDate?.()||new Date()).toDateString()!==now.toDateString())continue;
          const lo=+m[2],hi=+(m[3]||m[2]);if(hi<lo||hi-lo>9)continue;
          pick=[+m[1],lo,hi,String(x.body||'').trim()];break}
        const want=pick?JSON.stringify(pick):'';if(want===shown)return;shown=want;
        try{const d=await passage(pick);if(want!==shown)return;
          localStorage.removeItem('ama_daily_chosen');
          box.replaceChildren(card('Verses of the day',()=>Promise.resolve(d),'chosen'))}
        catch(e){shown=null} /* wrong verse number or no internet: keep what is on screen */
      },()=>setTimeout(listen,30000));
    };
    listen();
  }
  const timer=setInterval(()=>{
    const q=document.querySelector('#home .q');if(!q)return;clearInterval(timer);
    const box=el('section','','width:100%;margin:12px 0');box.id='ama-daily';
    box.append(card('Verses of the day',()=>passage(),'passage2'));
    q.before(box);
    choose(box);
  },500);
})();
