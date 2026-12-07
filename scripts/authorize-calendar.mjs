// Run locally by the authorized institutional operator, never in a public server.
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { writeFile } from 'node:fs/promises';
const clientId=process.env.GOOGLE_OAUTH_CLIENT_ID;
const clientSecret=process.env.GOOGLE_OAUTH_CLIENT_SECRET;
if(!clientId||!clientSecret)throw new Error('Set OAuth client credentials locally');
const redirect='http://127.0.0.1:8765/oauth/callback';
const state=randomBytes(32).toString('base64url');
const verifier=randomBytes(48).toString('base64url');
const challenge=createHash('sha256').update(verifier).digest('base64url');
const scope='https://www.googleapis.com/auth/calendar.events.readonly';
const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
url.search=new URLSearchParams({client_id:clientId,redirect_uri:redirect,response_type:'code',scope,access_type:'offline',prompt:'consent',state,code_challenge:challenge,code_challenge_method:'S256'}).toString();
let used=false;
const server=createServer(async(req,res)=>{
  const incoming=new URL(req.url,redirect);
  const received=Buffer.from(incoming.searchParams.get('state')||'');
  const expected=Buffer.from(state);
  if(req.method!=='GET'||incoming.pathname!=='/oauth/callback'||used||received.length!==expected.length||!timingSafeEqual(received,expected)){
    res.writeHead(400);res.end('Invalid authorization request');return;
  }
  used=true;
  try{
    const code=incoming.searchParams.get('code');
    if(!code)throw new Error('Authorization denied');
    const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:clientId,client_secret:clientSecret,code,redirect_uri:redirect,grant_type:'authorization_code',code_verifier:verifier}),signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw new Error(`Token exchange HTTP ${response.status}`);
    const data=await response.json();
    if(!data.refresh_token||!data.scope?.split(' ').includes(scope))throw new Error('Required offline read-only authorization missing');
    await writeFile('calendar-refresh-token.secret',data.refresh_token,{mode:0o600,flag:'wx'});
    res.end('Authorization complete. Close this window.');
    console.log('Token saved locally to calendar-refresh-token.secret. Transfer directly to Vercel and delete local file.');
  }catch(error){res.writeHead(400);res.end('Authorization failed. Check local terminal.');console.error(error.message);process.exitCode=1;}
  finally{clearTimeout(timeout);server.close();}
});
const timeout=setTimeout(()=>{server.close();process.exitCode=1;},300000);
server.listen(8765,'127.0.0.1',()=>console.log('Open this URL in your browser:\n'+url));
