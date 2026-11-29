const assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const fs=require('node:fs')
const WebSocket=require('next/dist/compiled/ws')
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function main(){
  const base=`https://${process.env.REPLIT_DEV_DOMAIN}`,statsUrl=base+'/api/founding-artist/stats'
  const original=await(await fetch(statsUrl,{cache:'no-store'})).json()
  const profile=process.cwd()+'/generated-artifacts/membership/founder-copy-browser'
  const chrome=spawn('chromium',['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--remote-debugging-port=9230',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'})
  let ws
  try{
    let target
    for(let i=0;i<60;i++){try{target=await(await fetch('http://127.0.0.1:9230/json/new?about:blank',{method:'PUT'})).json();break}catch{await delay(200)}}
    assert(target,'Chromium could not start')
    ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.once('open',r);ws.once('error',j)})
    let id=0,checks=0,fixture=0,interceptionError;const pending=new Map()
    ws.on('message',raw=>{
      const m=JSON.parse(raw),p=pending.get(m.id)
      if(p){clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}
      if(m.method==='Fetch.requestPaused'){
        const body=fixture==='error'?{error:'Synthetic availability outage'}:{verifiedCount:fixture,remaining:1000-fixture,paidCount:fixture,publicRemaining:1000-fixture,limit:1000}
        call('Fetch.fulfillRequest',{requestId:m.params.requestId,responseCode:fixture==='error'?503:200,responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Cache-Control',value:'no-store'}],body:Buffer.from(JSON.stringify(body)).toString('base64')}).catch(e=>{interceptionError=e})
      }
    })
    const call=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>reject(Error(method)),45000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params}))})
    const evaluate=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Browser evaluation failed');return r.result?.value}
    const wait=async expression=>{for(let i=0;i<180;i++){if(interceptionError)throw interceptionError;if(await evaluate(expression))return;await delay(250)}throw Error(`UI did not settle: ${expression}`)}
    const check=(v,m)=>{assert(v,m);checks++}
    await call('Fetch.enable',{patterns:[{urlPattern:'*/api/founding-artist/stats',requestStage:'Request'}]})
    for(const route of ['/','/founding-artists']){
      const selector=route==='/'?'.mr-slot-counter':'.mr-fa-counter'
      const text=`document.querySelector(${JSON.stringify(selector)})?.innerText || ''`
      for(const count of [0,50,120,150,'error']){
        fixture=count
        await call('Emulation.setDeviceMetricsOverride',{width:count===0?390:1280,height:900,deviceScaleFactor:1,mobile:count===0})
        await call('Page.navigate',{url:base+route})
        if(count==='error'){
          await wait(`/temporarily unavailable|could not be loaded/.test(${text})`)
          check(!await evaluate(`/950|880|1,000/.test(${text})`),'Outage must not show a fabricated or stale count')
        }else{
          const expected=count===0?'Founding Artist places are available.':`${count} paid Founding Artists`
          await wait(`(${text}).includes(${JSON.stringify(expected)})`)
          check(await evaluate(`(${text}).includes(${JSON.stringify((1000-count).toLocaleString())})`),'Remaining places must match the real supplied count')
          check(!await evaluate(`/\\b0 (?:verified|paid members verified)\\b/.test(${text})`),'Zero verified-member advertising must be hidden')
          if(count===0){
            check(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Mobile founder availability must not overflow')
            if(route==='/founding-artists')check(!await evaluate(`!!document.querySelector('.mr-fa-bar')`),'Empty progress bar must be hidden')
          }
        }
        check(!await evaluate(`/\\boptional\\s+(?:£25\\s+)?(?:found|upgrade)/i.test(document.body.innerText)`),'Founder marketing must not include optional-upgrade wording')
      }
    }
    const after=await(await fetch(statsUrl,{cache:'no-store'})).json()
    check(JSON.stringify(after)===JSON.stringify(original),'Browser fixtures must not alter actual founder counts or payment data')
    check(original.paidCount>=150&&original.publicRemaining<=850,'Public API must include the owner-confirmed baseline')
    console.log(`PASS ${checks} real-browser founder copy/counter checks. Test counts are browser-only fixtures; individual payment records preserved.`)
  }finally{ws?.close();chrome.kill('SIGTERM');await delay(400);if(chrome.exitCode===null)chrome.kill('SIGKILL');await delay(100);fs.rmSync(profile,{recursive:true,force:true})}
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
