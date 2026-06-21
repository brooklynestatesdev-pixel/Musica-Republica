"use strict";(()=>{var e={};e.id=5409,e.ids=[5409],e.modules={20399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},30517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},35900:e=>{e.exports=require("pg")},61282:e=>{e.exports=require("child_process")},84770:e=>{e.exports=require("crypto")},80665:e=>{e.exports=require("dns")},17702:e=>{e.exports=require("events")},92048:e=>{e.exports=require("fs")},32615:e=>{e.exports=require("http")},35240:e=>{e.exports=require("https")},98216:e=>{e.exports=require("net")},19801:e=>{e.exports=require("os")},55315:e=>{e.exports=require("path")},76162:e=>{e.exports=require("stream")},82452:e=>{e.exports=require("tls")},17360:e=>{e.exports=require("url")},21764:e=>{e.exports=require("util")},71568:e=>{e.exports=require("zlib")},81209:(e,t,r)=>{r.r(t),r.d(t,{originalPathname:()=>A,patchFetch:()=>k,requestAsyncStorage:()=>y,routeModule:()=>h,serverHooks:()=>v,staticGenerationAsyncStorage:()=>w});var i={};r.r(i),r.d(i,{POST:()=>x});var a=r(49303),o=r(88716),s=r(60670),n=r(87070),d=r(42023),l=r.n(d),p=r(42633),u=r(48645),c=r(57745),g=r(60938),f=r(40644),m=r(84770),b=r(20471);async function x(e){try{let t=await e.json(),{email:r,password:i,fullName:a,role:o,artistName:s,genre:d,bio:x,foundingArtistApplication:h,location:y,musicType:w,links:v}=t,{referralCode:A}=t;if(A)console.log("[signup] referralCode from body:",A);else{let t=e.headers.get("cookie")||"",r=function(e,t){let r=e.match(RegExp("(?:^|;)\\s*"+t+"\\s*=\\s*([^;]+)"));return r?decodeURIComponent(r[1].trim()):""}(t,"mr_ref");r&&(A=r,console.log("[signup] referralCode from cookie:",A))}if(!r||!i||!a||!o)return n.NextResponse.json({error:"Missing required fields"},{status:400});if((await p.db.select().from(u.users).where((0,c.eq)(u.users.email,r.toLowerCase())).limit(1)).length>0)return n.NextResponse.json({error:"Email already in use"},{status:409});let k=await l().hash(i,12),I=(0,m.randomBytes)(20).toString("hex"),[q]=await p.db.insert(u.users).values({email:r.toLowerCase(),passwordHash:k,fullName:a,role:o}).returning();if(await p.db.insert(u.mailingList).values({userId:q.id,email:r.toLowerCase(),userType:o,source:"signup",unsubscribeToken:I}).onConflictDoNothing(),"artist"===o){if(!s)return n.NextResponse.json({error:"Artist name required"},{status:400});let e=(0,f.Uu)(s)||`artist-${Date.now()}`,t=e,r=1;for(;;){let i=await p.db.select().from(u.artists).where((0,c.eq)(u.artists.slug,t)).limit(1);if(0===i.length)break;t=`${e}-${r++}`}let i=(0,f.lJ)(t),[{value:a}]=await p.db.select({value:(0,g.QX)()}).from(u.artists),o=Number(a),l=o<1e3,m=null,b=null,y=null;if(A){let e=String(A).trim();console.log("[signup] looking up referralCode:",e);let[t]=await p.db.select().from(u.artists).where((0,c.eq)(u.artists.referralCode,e)).limit(1);if(console.log("[signup] L1 artist found:",t?t.artistName:"none"),t&&(m=t,t.referredBy)){let[e]=await p.db.select().from(u.artists).where((0,c.eq)(u.artists.id,t.referredBy)).limit(1);if(e&&(b=e,e.referredBy)){let[t]=await p.db.select().from(u.artists).where((0,c.eq)(u.artists.id,e.referredBy)).limit(1);t&&(y=t)}}}let[w]=await p.db.insert(u.artists).values({userId:q.id,artistName:s,slug:t,bio:x||"",genre:d||"",referralCode:i,referredBy:m?.id??void 0,foundingArtist:l,foundingArtistNumber:l?o+1:void 0,foundingArtistStatus:h?"pending_review":""}).returning();if(console.log("[signup] created artist:",w.artistName,"| referredBy:",m?.artistName||"none"),m&&m.userId!==q.id){let[e]=await p.db.insert(u.referrals).values({referrerArtistId:m.id,referredUserId:q.id,referralCode:String(A).trim(),status:"completed"}).returning();console.log("[signup] referral created, id:",e.id),await p.db.insert(u.referralCommissions).values({referralId:e.id,recipientArtistId:m.id,triggeringUserId:q.id,level:1,amountPence:1500,currency:"GBP",status:"pending"}),await p.db.insert(u.notifications).values({recipientUserId:m.userId,type:"referral",message:`🎉 ${s} joined through your referral link! You've earned \xa315.`,relatedUrl:"/artist/dashboard/referrals"}),b&&b.userId!==q.id&&(await p.db.insert(u.referralCommissions).values({referralId:e.id,recipientArtistId:b.id,triggeringUserId:q.id,level:2,amountPence:500,currency:"GBP",status:"pending"}),await p.db.insert(u.notifications).values({recipientUserId:b.userId,type:"referral",message:`✨ ${s} joined your referral network! You've earned \xa35 (Level 2).`,relatedUrl:"/artist/dashboard/referrals"})),y&&y.userId!==q.id&&(await p.db.insert(u.referralCommissions).values({referralId:e.id,recipientArtistId:y.id,triggeringUserId:q.id,level:3,amountPence:200,currency:"GBP",status:"pending"}),await p.db.insert(u.notifications).values({recipientUserId:y.userId,type:"referral",message:`🔗 ${s} joined your extended network! You've earned \xa32 (Level 3).`,relatedUrl:"/artist/dashboard/referrals"})),console.log("[signup] commissions + notifications created for referrer:",m.artistName)}}else if("fan"===o&&A){let e=String(A).trim(),[t]=await p.db.select().from(u.artists).where((0,c.eq)(u.artists.referralCode,e)).limit(1);t&&t.userId!==q.id&&(await p.db.insert(u.referrals).values({referrerArtistId:t.id,referredUserId:q.id,referralCode:e,status:"completed"}),await p.db.insert(u.notifications).values({recipientUserId:t.userId,type:"referral",message:`👤 ${a} joined as a fan through your referral link!`,relatedUrl:"/artist/dashboard/referrals"}))}if("artist"===o){let e=(await p.db.select().from(u.artists).where((0,c.eq)(u.artists.userId,q.id)).limit(1))[0],t=h?"founding_artist":"artist";Promise.all([(0,b.qF)({type:t,fullName:a,email:r.toLowerCase(),artistName:s||a,genre:d||void 0,location:y||void 0,bio:x||void 0,foundingArtistNumber:e?.foundingArtistNumber??void 0}),(0,b.Pi)({to:r.toLowerCase(),fullName:a,type:t,artistName:s||a})]).catch(e=>console.error("[signup] email error:",e))}else"fan"===o&&Promise.all([(0,b.qF)({type:"fan",fullName:a,email:r.toLowerCase()}),(0,b.Pi)({to:r.toLowerCase(),fullName:a,type:"fan"})]).catch(e=>console.error("[signup] email error:",e));let N=n.NextResponse.json({success:!0});return N.cookies.set("mr_ref","",{maxAge:0,path:"/"}),N}catch(e){return console.error("[signup] error:",e),n.NextResponse.json({error:e.message||"Signup failed"},{status:500})}}let h=new a.AppRouteRouteModule({definition:{kind:o.x.APP_ROUTE,page:"/api/signup/route",pathname:"/api/signup",filename:"route",bundlePath:"app/api/signup/route"},resolvedPagePath:"/home/runner/workspace/src/app/api/signup/route.ts",nextConfigOutput:"",userland:i}),{requestAsyncStorage:y,staticGenerationAsyncStorage:w,serverHooks:v}=h,A="/api/signup/route";function k(){return(0,s.patchFetch)({serverHooks:v,staticGenerationAsyncStorage:w})}},20471:(e,t,r)=>{r.d(t,{Pi:()=>n,Yb:()=>o,qF:()=>s,zu:()=>d});var i=r(55245);let a=["padraig.winningedge@gmail.com","wdesigner483@gmail.com"];async function o({to:e,subject:t,html:r}){let a=process.env.SMTP_HOST,o=process.env.SMTP_USER,s=process.env.SMTP_PASS,n=parseInt(process.env.SMTP_PORT||"587"),d=process.env.SMTP_FROM||"Musica Republica <noreply@musicarepublica.com>";if(!a||!o||!s)return console.log("\n[EMAIL — no SMTP configured, printing to console]"),console.log(`To:      ${Array.isArray(e)?e.join(", "):e}`),console.log(`Subject: ${t}`),console.log(r.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()),console.log(""),!1;let l=i.createTransport({host:a,port:n,secure:465===n,auth:{user:o,pass:s}}),p=Array.isArray(e)?e.join(", "):e;return await l.sendMail({from:d,to:p,subject:t,html:r}),!0}async function s(e){let t=new Date,r=t.toLocaleDateString("en-GB",{day:"2-digit",month:"long",year:"numeric"}),i=t.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",timeZoneName:"short"}),s="founding_artist"===e.type?"Founding Artist Application":"artist"===e.type?"Artist Registration":"Fan Registration",n="founding_artist"===e.type?"#f59e0b":"artist"===e.type?"#7c3aed":"#2563eb",d=[["Full Name",e.fullName],e.artistName&&e.artistName!==e.fullName?["Artist Name",e.artistName]:null,["Email",e.email],["Account Type",s],e.genre?["Genre(s)",e.genre]:null,e.location?["Location",e.location]:null,e.foundingArtistNumber?["Founding Artist #",String(e.foundingArtistNumber)]:null,["Date",r],["Time",i]].filter(Boolean).map(([e,t])=>`
    <tr>
      <td style="padding:10px 16px;font-size:13px;color:#7e8fad;font-weight:600;white-space:nowrap;border-bottom:1px solid #1e2445;width:140px">${e}</td>
      <td style="padding:10px 16px;font-size:14px;color:#e2e8f0;border-bottom:1px solid #1e2445">${t}</td>
    </tr>`).join(""),l=`<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07091a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#07091a;padding:40px 0">
    <tr><td align="center">
      <table width="520" cellpadding="0" cellspacing="0" style="background:#0e1229;border-radius:16px;border:1px solid #1e2445;overflow:hidden;max-width:520px">
        <tr><td style="padding:0">
          <div style="background:linear-gradient(135deg,#0a0510,#1a0533);padding:28px 32px;border-bottom:1px solid #1e2445">
            <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${n}">Musica Republica \xb7 Admin Alert</p>
            <h1 style="margin:0;font-size:20px;font-weight:800;color:#ffffff">New ${s}</h1>
          </div>
        </td></tr>
        <tr><td style="padding:0">
          <table width="100%" cellpadding="0" cellspacing="0">
            ${d}
          </table>
        </td></tr>
        ${e.bio?`
        <tr><td style="padding:16px 16px 0">
          <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#4a5578;padding:0 2px">Bio</p>
          <div style="background:#07091a;border:1px solid #1e2445;border-radius:10px;padding:12px 16px">
            <p style="margin:0;font-size:13px;color:#94a3b8;line-height:1.65">${e.bio.substring(0,500)}${e.bio.length>500?"…":""}</p>
          </div>
        </td></tr>`:""}
        <tr><td style="padding:20px 16px 24px">
          <a href="https://musicarepublica.com/admin" style="display:inline-block;background:${n};color:#ffffff;font-size:13px;font-weight:700;padding:10px 20px;border-radius:8px;text-decoration:none">View in Admin Panel →</a>
        </td></tr>
        <tr><td style="padding:16px 32px 20px;border-top:1px solid #1e2445">
          <p style="margin:0;color:#4a5578;font-size:11px">Musica Republica \xb7 Automated notification</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;return o({to:a,subject:`🎵 New ${s} — ${e.fullName}`,html:l})}async function n(e){let t="founding_artist"===e.type,r="artist"===e.type||t,i=e.artistName||e.fullName,a=t?`🏅 Welcome to Musica Republica — Founding Artist Application Received`:r?`🎵 Welcome to Musica Republica — Your artist account is ready`:`🎶 Welcome to Musica Republica`,s=t?"Your Founding Artist Application Is Under Review":`Welcome to Musica Republica, ${i}!`,n=t?`Thank you for applying to join the first 1,000 Founding Artists. Your account has been created and your application is now under review.<br><br>
       You can log in to your <strong style="color:#fff">Artist Dashboard</strong> right now to set up your profile, upload music, and explore the platform while we review your application.<br><br>
       We'll be in touch once your Founding Artist status has been confirmed.`:r?`Your artist account is live. You can now upload tracks, set your own prices, and earn 80% of every sale — directly to you.<br><br>
       Head to your Artist Dashboard to complete your profile and upload your first track.`:`You can now browse and discover independent artists, purchase music, and build your personal library — all in one place.`,d=e.dashboardUrl||(r?"https://musicarepublica.com/artist/dashboard":"https://musicarepublica.com/browse"),l=t?"#f59e0b":r?"#7c3aed":"#2563eb",p=`<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07091a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#07091a;padding:40px 0">
    <tr><td align="center">
      <table width="520" cellpadding="0" cellspacing="0" style="background:#0e1229;border-radius:16px;border:1px solid #1e2445;overflow:hidden;max-width:520px">
        <tr><td style="padding:0">
          <div style="background:linear-gradient(135deg,#0a0510,#1a0533);padding:32px 32px 28px;border-bottom:1px solid #1e2445;text-align:center">
            <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${l}">Musica Republica</p>
            <h1 style="margin:0;font-size:22px;font-weight:800;color:#ffffff;line-height:1.3">${s}</h1>
          </div>
        </td></tr>
        <tr><td style="padding:28px 32px">
          <p style="margin:0 0 24px;font-size:15px;color:#94a3b8;line-height:1.7">${n}</p>
          ${t?`
          <div style="background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.25);border-radius:12px;padding:16px 20px;margin-bottom:24px">
            <p style="margin:0;font-size:13px;color:#fbbf24;font-weight:600">🏅 Founding Artist Application Submitted</p>
            <p style="margin:6px 0 0;font-size:13px;color:#7e8fad">Status: <span style="color:#fbbf24;font-weight:600">Pending Review</span></p>
          </div>`:""}
          <a href="${d}" style="display:inline-block;background:${l};color:#ffffff;font-size:15px;font-weight:700;padding:14px 28px;border-radius:10px;text-decoration:none">${r?"Go to Artist Dashboard →":"Browse Music →"}</a>
        </td></tr>
        <tr><td style="padding:20px 32px 24px;border-top:1px solid #1e2445">
          <p style="margin:0 0 4px;color:#4a5578;font-size:12px">Questions? Email us at <a href="mailto:build@musicarepublica.com" style="color:#7e8fad">build@musicarepublica.com</a></p>
          <p style="margin:0;color:#4a5578;font-size:11px">Musica Republica \xb7 The independent artist platform</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;return o({to:e.to,subject:a,html:p})}function d(e,t){return`<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07091a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#07091a;padding:40px 0">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0" style="background:#0e1229;border-radius:16px;border:1px solid #1e2445;overflow:hidden">
        <tr><td style="padding:32px 40px 24px">
          <h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#ffffff">Reset your password</h1>
          <p style="margin:0 0 24px;color:#7e8fad;font-size:15px">Hi ${t}, we received a request to reset your Musica Republica password. Click below to choose a new one.</p>
          <a href="${e}" style="display:inline-block;background:linear-gradient(135deg,#1a2a6c,#7c3aed);color:#ffffff;font-size:15px;font-weight:600;padding:14px 28px;border-radius:10px;text-decoration:none">
            Reset password
          </a>
          <p style="margin:24px 0 0;color:#4a5578;font-size:13px">This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
        </td></tr>
        <tr><td style="padding:16px 40px 24px;border-top:1px solid #1e2445">
          <p style="margin:0;color:#4a5578;font-size:12px">Musica Republica \xb7 The independent artist platform</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`}},60938:(e,t,r)=>{r.d(t,{QX:()=>a});var i=r(62315);function a(e){return(0,i.i6)`count(${e||i.i6.raw("*")})`.mapWith(Number)}}};var t=require("../../../webpack-runtime.js");t.C(e);var r=e=>t(t.s=e),i=t.X(0,[9276,8582,2776,5972,5245,5418],()=>r(81209));module.exports=i})();