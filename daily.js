/* Daily Quran passage with its explanation on the home page. Text is fetched, not typed here. */
(()=>{
  const now=new Date(),day=Math.floor((now-now.getTimezoneOffset()*6e4)/864e5);
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()};
  const one=ref=>get('https://api.alquran.cloud/v1/ayah/'+ref+'/editions/quran-uthmani,en.sahih').then(r=>r.data);
  /* short verses with a complete meaning, so the whole card fits one screenshot: surah, first verse, last verse, lesson.
     Keep the number of lines odd so that every one is shown before any repeats. */
  const PASSAGES=[
    [94,5,6,'With hardship comes ease.'],
    [2,152,152,'Remember Allah and be grateful.'],
    [2,153,153,'Seek help through patience and prayer.'],
    [93,5,5,'Keep hope. Better is coming.'],
    [3,139,139,'Do not lose heart.'],
    [55,60,60,'Goodness is rewarded with goodness.'],
    [16,128,128,'Be mindful of Allah and do good.'],
    [7,199,199,'Pardon people and encourage what is right.'],
    [51,55,55,'A reminder benefits the believer.'],
    [13,28,28,'Hearts find rest in remembering Allah.'],
    [15,49,49,'Allah is Forgiving and Merciful.'],
    [99,7,8,'No deed is too small to count.'],
    [103,1,3,'Value your time.'],
    [93,3,3,'Allah has not left you.'],
    [2,45,45,'Patience and prayer are our help.'],
    [3,200,200,'Stay patient and be mindful of Allah.'],
    [7,204,204,'Listen when the Quran is recited.'],
    [11,115,115,'Patience is never wasted.'],
    [14,7,7,'Gratitude brings increase.'],
    [29,69,69,'Strive, and Allah will guide you.'],
    [31,18,18,'Stay humble with people.'],
    [33,41,41,'Remember Allah often.'],
    [33,70,70,'Speak the truth.'],
    [40,60,60,'Call upon Allah.'],
    [42,43,43,'Patience and forgiveness take strength.'],
    [47,7,7,'Stand for Allah’s cause.'],
    [49,10,10,'Make peace between one another.'],
    [53,39,39,'Your effort matters.'],
    [73,8,8,'Devote yourself to your Lord.'],
    [87,14,15,'Success comes through purity and prayer.'],
    [93,9,10,'Be gentle to the orphan and the one who asks.'],
    [3,134,134,'Give, control anger and forgive.'],
    [17,24,24,'Be humble and merciful to your parents.'],
    [20,114,114,'Always ask for more knowledge.'],
    [25,63,63,'Walk humbly and answer with peace.'],
    [41,34,34,'Answer bad treatment with goodness.'],
    [67,2,2,'Life is a test of who does best.'],
    [9,119,119,'Keep the company of the truthful.'],
    [59,18,18,'Prepare today for tomorrow.'],
    [17,36,36,'Do not follow what you do not know.'],
    [16,90,90,'Be just, do good and care for relatives.']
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
      lesson,from:'Quran '+s+':'+lo+(hi>lo?'\u2013'+hi:'')+' ('+list[0][0].surah.englishName+')',
      meaning:notes.filter(Boolean).join(' ')}};
  const el=(tag,text,css)=>{const x=document.createElement(tag);x.textContent=text||'';if(css)x.style.cssText=css;return x};
  /* the Madinah mushaf lettering (KFGQPC Hafs font); the phone's own Arabic font is used if it cannot load */
  const hafs=window.FontFace?new FontFace('AmaHafs','url(https://cdn.jsdelivr.net/npm/kfgqpc-uthmanic-script-hafs-regular@1.0.0/arabic.otf)')
    .load().then(f=>{document.fonts.add(f);return true},()=>false):Promise.resolve(false);
  const arabic=d=>{const x=el('p',d.ar,'font-size:20px;line-height:1.8;margin-top:4px;color:#0b3d2e');x.dir='rtl';x.lang='ar';x.translate=false;
    /* this font writes sukun and the silent-letter circle with different codes, and draws the verse ring around the number itself */
    hafs.then(ok=>{if(!ok)return;x.style.fontFamily='AmaHafs';x.style.fontSize='24px';
      x.textContent=d.ar.replace(/\u0652/g,'\u06e1').replace(/\u06df/g,'\u0652').replace(/\u06dd/g,'')});
    return x};
  const english=d=>el('p',d.en,'font-size:14px;line-height:1.45;margin-top:4px');
  const source=d=>el('small',d.from,'display:block;margin-top:4px;color:#8a6d1d;font-weight:700');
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
  const divider=()=>{const x=el('span','','display:block;height:14px;margin:3px 0;background:'+url("<svg xmlns='http://www.w3.org/2000/svg' width='200' height='18' fill='none' stroke='#6f6888'><path d='M10 9H82M118 9h72M82 9c6-8 14-6 12 0s-10 4-6-1M118 9c-6-8-14-6-12 0s10 4 6-1M100 3l3 6-3 6-3-6z'/></svg>")+' center/contain no-repeat');x.setAttribute('aria-hidden','true');return x};
  const lesson=d=>{const x=el('p','Lesson: '+d.lesson,"margin:2px 10px 0;font:600 17px/1.3 'Cormorant Garamond',Georgia,serif;color:#24202e");return x};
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
    /* only as tall as the verse, translation and lesson need */
    const w=el('div'),c=el('article','','position:relative;display:flex;flex-direction:column;justify-content:center;border:1px solid #ddd6ea;border-radius:20px;padding:16px 22px 20px;margin-top:10px;text-align:center;color:#1f2937;'+PAINT);
    const msg=el('p','Loading…','font-size:13px');
    c.append(logo(),el('h3',title,"font:700 20px/1.2 'Cormorant Garamond',Georgia,serif;color:#0b3d2e"),msg);
    c.append(corner('top:0;left:0','1,1'),corner('top:0;right:0','-1,1'),corner('bottom:0;left:0','1,-1'),corner('bottom:0;right:0','-1,-1'));
    c.querySelectorAll('span').forEach(x=>{x.style.width=x.style.height='56px'});
    w.append(c);
    const show=d=>{msg.remove();
      c.append(arabic(d),english(d),source(d),divider(),lesson(d));
      /* the button sits below the card, so it stays out of the screenshot */
      w.append(btn('Read full',()=>reader(title,d)))};
    let saved;try{saved=JSON.parse(localStorage.getItem('ama_daily_'+key))}catch(e){}
    if(saved&&saved.day===day)show(saved.d);
    else load().then(d=>{show(d);try{if(d.meaning)localStorage.setItem('ama_daily_'+key,JSON.stringify({day,d}))}catch(e){}})
      .catch(()=>{msg.textContent='Connect to the internet to load today’s reading.'});
    return w;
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
    box.append(card('Verses of the day',()=>passage(),'short2'));
    q.before(box);
    choose(box);
  },500);
})();
