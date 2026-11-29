const {spawn}=require('node:child_process')
const fs=require('node:fs')
const WebSocket=require('next/dist/compiled/ws')
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function runMembershipBrowser({base,cookies,adminCookies}){
  const profile=`${process.cwd()}/generated-artifacts/membership/browser`
  const chrome=spawn('chromium',['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--remote-debugging-port=9228',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'})
  let ws
  try{
    let target
    for(let i=0;i<60;i++){try{target=await(await fetch('http://127.0.0.1:9228/json/new?about:blank',{method:'PUT'})).json();break}catch{await delay(200)}}
    if(!target)throw Error('Chromium could not start.')
    ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)})
    let id=0,checks=0;const pending=new Map()
    ws.on('message',data=>{const m=JSON.parse(data),p=pending.get(m.id);if(p){clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}})
    const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;const timer=setTimeout(()=>reject(Error(method)),45000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params}))})
    const evaluate=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(`Browser evaluation failed: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);return r.result?.value}
    const wait=async expression=>{for(let i=0;i<160;i++){if(await evaluate(`!!document.body && (${expression})`))return;await delay(250)}throw Error(`Membership UI did not reach expected state: ${expression}; ${await evaluate(`JSON.stringify({path:location.pathname,credit:document.querySelector('#credit-amount')?.value,alert:document.querySelector('[role="alert"]')?.textContent})`)}`)}
    const check=(v,m)=>{if(!v)throw Error(m);checks++}
    async function identity(jar){await call('Page.navigate',{url:'about:blank'});await wait(`location.href==='about:blank'`);await call('Network.clearBrowserCookies');for(const [name,value]of jar)await call('Network.setCookie',{name,value,url:base,httpOnly:true,secure:true,sameSite:'Lax'})}
    await call('Network.enable');await identity(cookies)
    await call('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false})
    await call('Page.navigate',{url:`${base}/artist/dashboard/membership`})
    await wait(`!!document.querySelector('#credit-amount') && !document.body.innerText.includes('Loading membership')`)
    check(await evaluate(`document.body.innerText.includes('€10') && document.body.innerText.includes('EUR available') && document.body.innerText.includes('GBP available')`),'Membership must show the approved price and separate balances.')
    await wait(`document.querySelector('[aria-labelledby="membership-summary-title"]')?.innerText.includes('remain in your 7-day trial')`)
    check(await evaluate(`document.querySelector('[aria-labelledby="membership-summary-title"]').textContent.includes('Free trial') && document.querySelector('[aria-labelledby="membership-summary-title"]').textContent.includes('Trial ends') && document.body.innerText.includes('days remaining')`),'Actual trial account must show its countdown and trial end in both membership surfaces.')
    await evaluate(`(() => {const input=document.querySelector('#credit-amount');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'1000');input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));})()`)
    await wait(`Array.from(document.querySelectorAll('button')).some(b=>b.textContent.includes('Create membership invoice')&&!b.disabled)`)
    await evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Create membership invoice')).click()`)
    await wait(`document.body.innerText.includes('created. Review its current status')`)
    check(await evaluate(`document.body.innerText.includes('completed') && document.body.innerText.includes('internal_credit')`),'A real UI credit-funded renewal must complete without a provider checkout.')
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
    check(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Mobile membership layout overflows.')
    fs.writeFileSync('generated-artifacts/membership/membership-mobile.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'))
    await call('Page.navigate',{url:`${base}/artist/dashboard/referrals`})
    await wait(`!!document.querySelector('#referral-link')`)
    check(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1 && document.body.innerText.includes('GBP') && document.body.innerText.includes('EUR')`),'Referral balances must be separated and responsive.')
    await identity(adminCookies)
    await call('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false})
    await call('Page.navigate',{url:`${base}/admin/memberships`})
    await wait(`document.body.innerText.includes('Membership') && Array.from(document.querySelectorAll('button')).some(b=>b.textContent.includes('Commercial')||b.textContent.includes('Config'))`)
    const buttons=await evaluate(`Array.from(document.querySelectorAll('button')).map(b=>b.textContent)`)
    const tab=buttons.find(t=>/Commercial|Config/.test(t))
    if(tab)await evaluate(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent===${JSON.stringify(tab)}).click()`)
    await wait(`!!document.querySelector('#settings-json')`)
    check(await evaluate(`JSON.parse(document.querySelector('#settings-json').value).checkout.enabled===false`),'Live configuration must remain disabled after scoped synthetic tests.')
    fs.writeFileSync('generated-artifacts/membership/admin-configuration.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'))
    check(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Desktop admin configuration overflows.')
    return checks
  }finally{ws?.close();chrome.kill('SIGTERM');await delay(400);if(chrome.exitCode===null)chrome.kill('SIGKILL');await delay(100);fs.rmSync(profile,{recursive:true,force:true})}
}
module.exports={runMembershipBrowser}
