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
  /* short verses with a complete meaning, for a WhatsApp status or profile picture */
  const SHORT=['94:5','2:152','13:28','93:5','3:139','55:60','16:128','7:199','51:55','2:45'];
  const image=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
  const svgSrc=u=>u.slice(5,-2); /* strips url("...") */
  async function draw(d,w,h){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');
    g.fillStyle='#fbfaf7';g.fillRect(0,0,w,h);
    g.drawImage(await image(svgSrc(url(WASH))),0,(h-w)/2,w,w);
    const lace=await image(svgSrc(url(LACE)));
    for(const [x,y,fx,fy] of [[0,0,1,1],[w,0,-1,1],[0,h,1,-1],[w,h,-1,-1]]){g.save();g.translate(x,y);g.scale(fx,fy);g.drawImage(lace,0,0,260,260);g.restore()}
    const wrap=(text,font,width)=>{g.font=font;const out=[''];for(const t of text.split(' ')){const n=(out.at(-1)+' '+t).trim();if(g.measureText(n).width>width&&out.at(-1))out.push(t);else out[out.length-1]=n}return out};
    /* shrink until everything fits inside the middle circle, which is what a profile picture keeps */
    let k=1,parts,total;
    do{parts=[[d.ar,'64px serif',112,'#0b3d2e','rtl'],[d.en,'42px Georgia,serif',60,'#24202e','ltr'],[d.from,'bold 32px Georgia,serif',46,'#8a6d1d','ltr']]
        .map(([t,f,lh,c,dir])=>{f=f.replace(/\d+(?=px)/,n=>Math.round(n*k));return{f,c,dir,lh:lh*k,lines:wrap(t,f,w*.68)}});
      total=parts.reduce((a,p)=>a+p.lines.length*p.lh+30,0);k-=.05}while(total>w*.66&&k>.4);
    let y=(h-total)/2+30;
    try{g.drawImage(await image(LOGO),w/2-55,y-145,110,110)}catch(e){}
    g.textAlign='center';g.textBaseline='top';
    for(const p of parts){g.font=p.f;g.fillStyle=p.c;g.direction=p.dir;for(const l of p.lines){g.fillText(l,w/2,y);y+=p.lh}y+=30}
    return cv;
  }
  function studio(){
    let i=day%SHORT.length,h=1920,cv,turn=0;
    const v=el('div','','position:fixed;inset:0;z-index:99990;background:#fff;overflow-y:auto;padding:calc(12px + env(safe-area-inset-top)) 16px 40px;text-align:center;color:#1f2937');
    const view=el('img','','display:block;max-width:100%;max-height:55vh;margin:10px auto');view.alt='Verse picture';
    const note=el('p','','font-size:13px;margin-top:8px');
    const make=async()=>{const t=++turn;cv=null;note.textContent='Making your picture…';
      try{const a=await one(SHORT[i]);
        const c=await draw({ar:a[0].text,en:a[1].text,from:'Quran '+SHORT[i]+' ('+a[0].surah.englishName+')'},1080,h);
        if(t!==turn)return;cv=c;view.src=c.toDataURL('image/png');note.textContent='You can also take a screenshot of the picture.'}
      catch(e){note.textContent='Connect to the internet, then try another verse.'}};
    const save=()=>cv&&cv.toBlob(async blob=>{const file=new File([blob],'ama-verse.png',{type:'image/png'});
      try{if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file]})}catch(e){return}
      const a=el('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();
      note.textContent='Check Downloads. If it is not there, take a screenshot of the picture.'});
    v.append(btn('Close',()=>v.remove()),view,note,
      btn('Status size',()=>{h=1920;make()}),btn('Profile picture size',()=>{h=1080;make()}),
      btn('Another verse',()=>{i=(i+1)%SHORT.length;make()}),btn('Share or save',save));
    document.body.append(v);make();
  }
  const timer=setInterval(()=>{
    const q=document.querySelector('#home .q');if(!q)return;clearInterval(timer);
    const box=el('section','','width:100%;margin:12px 0');box.id='ama-daily';
    box.append(card('Verses of the day',()=>passage(),'passage2'));
    q.before(box);
    box.after(btn('Make a status or profile picture',studio));
    choose(box);
  },500);
})();
