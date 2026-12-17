export default async function handler(req,res){
 if(req.method!=='POST') return res.status(405).json({ok:false,error:'method_not_allowed'});
 const data=req.body||{};
 if(data.website) return res.status(200).json({ok:true});
 const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
 const nome=clean(data.nome,120), telefone=clean(data.telefone,40), email=clean(data.email,160);
 if(!nome||(!telefone&&!email)) return res.status(422).json({ok:false,error:'missing_required'});
 if(data.consentimento!==true) return res.status(422).json({ok:false,error:'consent_required'});
 if(!process.env.NEXUS_TOKEN) return res.status(500).json({ok:false,error:'server_not_configured'});
 const payload={nome,telefone:telefone||null,email:email||null,destino:clean(data.destino,160)||'Bariloche, Cerro Catedral, 22 a 29 de agosto de 2027',mensagem:clean(data.mensagem,1000)||null,origem:'Landing Page',fonte:'landing_page',external_id:clean(data.external_id,80),consentimento:true,consentimento_texto:clean(data.consentimento_texto,1000)};
 if(!payload.external_id||!payload.consentimento_texto) return res.status(422).json({ok:false,error:'missing_consent_or_id'});
 const upstream=await fetch('https://nexus.magictrips.com.br/api/crm/leads/ingest',{method:'POST',headers:{'content-type':'application/json','x-nexus-token':process.env.NEXUS_TOKEN},body:JSON.stringify(payload)});
 if(upstream.status===200||upstream.status===201) return res.status(upstream.status).json({ok:true});
 return res.status(502).json({ok:false,error:'upstream_error',status:upstream.status});
}
