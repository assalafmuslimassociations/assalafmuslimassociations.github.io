/* Share buttons for notices, duas and verses */
(()=>{
  const SITE='https://assalafmuslimassociations.github.io/';
  async function share(text,hash){
    text+='\n\nRead on AMA: '+SITE+(hash||'');
    const P=window.Capacitor?.Plugins?.Share;
    try{
      if(P)await P.share({text});
      else if(navigator.share)await navigator.share({text});
      else{await navigator.clipboard.writeText(text);window.showToast?.('Copied. Paste it in any app.')}
    }catch(e){} /* closing the share sheet lands here */
  }
  const textOf=el=>{
    el.querySelectorAll('details').forEach(d=>d.open=true);
    const skip=new Set([...el.querySelectorAll('button')].map(b=>b.innerText.trim()));
    return el.innerText.split('\n').map(l=>l.trim()).filter(l=>l&&!skip.has(l)).join('\n');
  };
  function button(label,get){
    const b=document.createElement('button');b.type='button';b.className='ama-share';b.textContent=label;
    b.style.cssText='margin-top:8px;min-height:40px;padding:8px 14px;border-radius:10px;border:1px solid #065f46;background:#fff;color:#065f46;font-weight:700;font-size:12px';
    b.onclick=e=>{e.stopPropagation();const t=get();if(!t)return;const c=b.parentElement,id=c?.dataset.id;share(t,id&&c.closest('#notices-feed')?'#notice-'+encodeURIComponent(id):id&&c.closest('#st-list')?'#story-'+encodeURIComponent(id):'')};return b;
  }
  function add(){
    const cards=new Set(document.querySelectorAll('#notices-feed [data-id],#st-list [data-id]'));
    document.querySelectorAll('#ama-daily article').forEach(c=>{if(c.querySelector('small'))cards.add(c)});
    document.querySelectorAll('.il-ar').forEach(a=>{
      if(a.closest('button'))return;
      const c=a.parentElement;
      if(c&&c.querySelectorAll('.il-ar').length===1)cards.add(c);
    });
    cards.forEach(c=>{if(!c.querySelector(':scope>.ama-share'))c.append(button('Share',()=>textOf(c)))});
  }
  setInterval(add,800);

  /* a shared link opens that notice or story */
  const m=location.hash.match(/^#(notice|story)-(.+)$/);
  if(m){let tries=0;const t=setInterval(()=>{
    const story=m[1]==='story';if(++tries>30)clearInterval(t);
    if(!window.navigateTo)return;
    window.navigateTo(story?'stories':'card');
    const el=[...document.querySelectorAll((story?'#st-list':'#notices-feed')+' [data-id]')].find(x=>x.dataset.id===decodeURIComponent(m[2]));
    if(el){clearInterval(t);el.scrollIntoView({block:'center'});el.style.outline='3px solid #c9a557'}
  },700)}

  /* anything else (Quran, hadith): highlight the words, then tap the button */
  let picked='';
  const float=button('Share selected text',()=>picked);
  float.style.cssText+=';position:fixed;left:50%;transform:translateX(-50%);bottom:90px;z-index:9999;display:none';
  document.body.append(float);
  document.addEventListener('selectionchange',()=>{
    const s=String(getSelection()).trim(),typing=/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
    if(s.length>10&&!typing){picked=s;float.style.display='block'}
    else setTimeout(()=>{if(!String(getSelection()).trim())float.style.display='none'},400);
  });
})();
