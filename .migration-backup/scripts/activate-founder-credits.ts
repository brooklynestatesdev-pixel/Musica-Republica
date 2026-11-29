import {activateOwnerApprovedFounderCredits} from '../src/lib/membership/activation'
import {pool} from '../src/lib/db'
async function main(){
  try{
    if(!process.argv.includes('--confirm-project-owner-approval')) throw Error('Explicit project-owner approval flag is required.')
    const result=await activateOwnerApprovedFounderCredits()
    console.log(JSON.stringify({target:'current workspace database; production deployment not verified',...result,founderRewardsGbp:[15,5,2],conversion:'GBP to EUR, artist-confirmed quote',cashPayouts:false}))
  }finally{await pool.end()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
