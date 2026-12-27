import {env} from 'cloudflare:workers';
import {sql} from 'drizzle-orm';
import {recipient, requests} from '../../routes';
import { getDb } from "../../../db";
import { inquiries } from "../../../db/schema";
export async function POST(req: Request) {
 try {
 if (Number(req.headers.get('content-length')||0)>16000) return Response.json({error:'Request too large.'},{status:413});
 if(!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return Response.json({error:'Invalid submission.'},{status:403});
 const b = await req.json() as {kind:string;data:Record<string,string>};
 if(!['quote','contact','application',...Object.keys(requests)].includes(b.kind)||typeof b.data!=='object'||!b.data) return Response.json({error:'Invalid request.'},{status:400});
 if(Array.isArray(b.data)||b.data.website||Object.keys(b.data).some(k=>k.length>60||/[\r\n]/.test(k))) return Response.json({error:'Unable to submit.'},{status:400});
 const d=b.data;
 if(typeof d['Full Name']!=='string'||!d['Full Name'].trim()||typeof d.Email!=='string'||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.Email)||typeof d.Phone!=='string'||d.Phone.trim().length<6) return Response.json({error:'Please provide your name, email and phone number.'},{status:400});
 if(JSON.stringify(d).length>12000||Object.values(d).some(v=>typeof v!=='string'||v.length>2500)) return Response.json({error:'Please shorten your message.'},{status:400});
 if((b.kind==='status'&&!d['Load Reference']?.trim())||(b.kind==='application'&&!d['Driver Type']?.trim())||!/^[-+() .0-9]{7,30}$/.test(d.Phone))return Response.json({error:'Check your phone number and required fields.'},{status:400});
 if(b.kind==='quote') {
 const pickup=d['Pickup Date'],delivery=d['Delivery Date'],weight=d['Load Weight (lb)'];
 if((pickup&&!/^\d{4}-\d{2}-\d{2}$/.test(pickup))||(delivery&&!/^\d{4}-\d{2}-\d{2}$/.test(delivery))) return Response.json({error:'Please enter valid shipment dates.'},{status:400});
 if(pickup&&delivery&&delivery<pickup) return Response.json({error:'Delivery Date must be on or after Pickup Date.'},{status:400});
 if(weight&&(!Number.isFinite(Number(weight))||Number(weight)<0)) return Response.json({error:'Please enter a valid load weight.'},{status:400});
 }
 const db=getDb();
 const recent=await db.select({id:inquiries.id}).from(inquiries).where(sql`${inquiries.createdAt} >= ${new Date(Date.now()-600000).toISOString()} and lower(json_extract(${inquiries.data}, '$.Email')) = ${d.Email.toLowerCase()}`).limit(4);
 if(recent.length>=4)return Response.json({error:'Please wait ten minutes before submitting again.'},{status:429});
 const id=crypto.randomUUID(); await db.insert(inquiries).values({id,kind:b.kind,data:JSON.stringify(d),createdAt:new Date().toISOString()});
 let notified=false;
 const key=(env as unknown as {RESEND_API_KEY?:string}).RESEND_API_KEY;
 if(key)try{
 const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},signal:AbortSignal.timeout(6000),body:JSON.stringify({from:'ABID SARWAN LLC <website@abidsarwanllc.com>',to:[recipient(b.kind,d.Department)],reply_to:d.Email,subject:'Website | '+(requests[b.kind]||b.kind)+' | '+id,text:Object.entries(d).filter(([k,v])=>k!=='website'&&v).map(([k,v])=>k+': '+v).join('\n')})});
 notified=result.ok;
 }catch{}
 return Response.json({ok:true,id,notified});
 } catch {return Response.json({error:'We could not save your request. Please try again or call 210-873-6946.'},{status:500});}
}