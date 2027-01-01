/* Keep true ONLY if the new APK is in the download folder */
(()=>{const FORCE_UPDATE=true,MIN_BUILD=6,GRACE_DAYS=0,C=window.Capacitor;
  if(!FORCE_UPDATE||!C?.isNativePlatform?.())return;
  const lock=()=>{let first=Date.now();
    try{first=+localStorage.getItem('ama_update_'+MIN_BUILD)||first;localStorage.setItem('ama_update_'+MIN_BUILD,first)}catch(e){}
    const left=Math.ceil(GRACE_DAYS-(Date.now()-first)/864e5);const d=document.createElement('dialog');d.style.cssText='max-width:90vw;border:0;border-radius:16px;padding:24px;text-align:center';
    d.innerHTML='<h2 style="font-weight:800">'+(left>0?'Update the AMA app':'Update required')+'</h2><p>'+(left>0?'Please update soon. You have '+left+(left===1?' day':' days')+' left.':'Please install the new AMA app to continue.')+'</p><a href="https://drive.google.com/drive/folders/1Or5_jTEEMCKI6uE6iFdGgRpamtw6gB25" target="_blank" rel="noopener" style="display:inline-block;margin-top:16px;padding:12px 18px;border-radius:12px;background:#065f46;color:#fff;font-weight:700">Download update</a>';
    if(left>0){const b=document.createElement('button');b.type='button';b.textContent='Later';b.style.cssText='display:block;margin:12px auto 0;padding:10px 18px;font-weight:700';b.onclick=()=>d.remove();d.append(b)}
    else{d.addEventListener('cancel',e=>e.preventDefault());d.addEventListener('close',()=>d.showModal())}
    document.body.append(d);d.showModal()};
  /* skip apps that label themselves AMA-APP/6 or higher */
  const tag=+(navigator.userAgent.match(/AMA-APP\/(\d+)/)||[])[1];
  if(tag>=MIN_BUILD)return;
  const A=C.Plugins?.App;
  if(!A)return lock();
  A.getInfo().then(v=>{
    /* new enough if versionCode OR versionName is MIN_BUILD or higher */
    if(+v.build>=MIN_BUILD||parseInt(v.version,10)>=MIN_BUILD)return;
    lock();
    document.querySelector('dialog:last-of-type')?.insertAdjacentHTML('beforeend','<small style="display:block;margin-top:10px;opacity:.6">Your version: '+String(v.version).replace(/[<>&]/g,'')+' ('+(+v.build)+')</small>');
  }).catch(()=>{});
})();
