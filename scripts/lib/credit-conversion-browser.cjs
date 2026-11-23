const {spawn}=require('node:child_process')
const fs=require('node:fs')
const WebSocket=require('next/dist/compiled/ws')
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function runCreditConversionBrowser({base,cookies,adminCookies}){
  const profile=`${process.cwd()}/generated-artifacts/membership/conversion-browser`
  const chrome=spawn('chromium',['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--remote-debugging-port=9229',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'})
  let ws
  try{
    let target
    for(let i=0;i<60;i++){try{target=await(await fetch('http://127.0.0.1:9229/json/new?about:blank',{method:'PUT'})).json();break}catch{await delay(200)}}
    if(!target)throw Error('Chromium could not start')
    ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)})
    let id=0,checks=0;const pending=new Map()
    ws.on('message',data=>{const m=JSON.parse(data),p=pending.get(m.id);if(p){clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}})
    const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>reject(Error(method)),45000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params}))})
    const evaluate=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error('Browser evaluation failed');return r.result?.value}
    const wait=async expression=>{for(let i=0;i<200;i++){if(await evaluate(expression))return;await delay(250)}throw Error(`Conversion UI did not reach: ${expression}; ${await evaluate(`document.body.innerText.slice(-1300)`)}`)}
    const check=(v,m)=>{if(!v)throw Error(m);checks++}
    async function identity(jar){await call('Page.navigate',{url:'about:blank'});await wait(`location.href==='about:blank'`);await call('Network.clearBrowserCookies');for(const [name,value]of jar)await call('Network.setCookie',{name,value,url:base,httpOnly:true,secure:true,sameSite:'Lax'})}
    const setAmount=async value=>evaluate(`(()=>{const input=document.querySelector('#gbp-credit-amount');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(value)});input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));})()`)
    const button=text=>`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()===${JSON.stringify(text)})`
    await call('Network.enable');await identity(cookies)
    await call('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false})
    await call('Page.navigate',{url:base+'/artist/dashboard/referrals'});await wait(`!!document.querySelector('#gbp-credit-amount')`)
    await setAmount('15')
    await wait(`${button('Get conversion quote')} && !${button('Get conversion quote')}.disabled`)
    await evaluate(`${button('Get conversion quote')}.click()`);await wait(`!!document.querySelector('#quote-title')`)
    check(await evaluate(`document.querySelector('[aria-labelledby="quote-title"]').textContent.includes('Frankfurter')&&document.querySelector('[aria-labelledby="quote-title"]').textContent.includes('GBP debit')&&document.querySelector('[aria-labelledby="quote-title"]').textContent.includes('EUR credit')`),'Real quote must disclose source and both movements')
    check(await evaluate(`document.querySelector('[aria-labelledby="quote-title"]').textContent.includes('GBP balance after')&&document.querySelector('[aria-labelledby="quote-title"]').textContent.includes('EUR balance after')`),'Real quote must disclose both resulting balances before confirmation')
    check(await evaluate(`!document.body.textContent.includes('Conversion confirmed.')`),'Requesting a quote must not confirm it')
    await setAmount('14');await wait(`!document.querySelector('#quote-title')`)
    check(true,'Changing the amount removes the previous confirmation')
    await setAmount('15');await wait(`!${button('Get conversion quote')}.disabled`)
    await evaluate(`${button('Get conversion quote')}.click()`);await wait(`!!document.querySelector('#quote-title')`)
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
    check(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Mobile quote layout must not overflow')
    fs.writeFileSync('generated-artifacts/membership/conversion-quote-mobile.png',Buffer.from((await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false})).data,'base64'))
    await evaluate(`${button('Confirm credit conversion')}.click()`);await wait(`document.body.textContent.includes('Conversion confirmed. Check the updated balances')`)
    check(await evaluate(`!document.querySelector('#quote-title') && document.body.textContent.includes('consumed')`),'Confirmation must refresh actual history')
    fs.writeFileSync('generated-artifacts/membership/conversion-confirmed-mobile.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'))
    await call('Page.navigate',{url:base+'/artist/dashboard/membership'});await wait(`!!document.querySelector('#credit-amount') && !!document.querySelector('#gbp-credit-amount') && document.body.textContent.includes('€10')`)
    check(await evaluate(`!!document.querySelector('#gbp-credit-amount') && document.body.textContent.includes('€10')`),'Membership must expose conversion alongside the EUR renewal')
    await identity(adminCookies);await call('Page.navigate',{url:base+'/admin/memberships'})
    await wait(`document.body.textContent.includes('Recorded funding reversals') || document.body.textContent.includes('Legacy commission') || document.body.textContent.includes('Historical commission')`)
    check(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1 && document.body.textContent.includes('conversion')`),'Admin review controls must load without mobile overflow')
    return checks
  }finally{ws?.close();chrome.kill('SIGTERM');await delay(400);if(chrome.exitCode===null)chrome.kill('SIGKILL');await delay(100);fs.rmSync(profile,{recursive:true,force:true})}
}
module.exports={runCreditConversionBrowser}
