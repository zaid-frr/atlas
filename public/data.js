
function getApiKey(){ return localStorage.getItem('groq_api_key')||''; }
function setApiKey(k){ localStorage.setItem('groq_api_key',k.trim()); }

async function callGroq(messages, maxTokens){
  var key = getApiKey();
  if(!key) throw new Error('API_KEY_MISSING');
  var body = JSON.stringify({model:'llama3-8b-8192', max_tokens:maxTokens||800, messages:messages});
  // Try local proxy first, then direct
  var res;
  try {
    var pr = await fetch('/api/groq',{method:'POST',headers:{'Content-Type':'application/json','X-Groq-Key':key},body:body});
    if(pr.status===404 || pr.status===405) throw new Error('no proxy');
    res = pr;
  } catch(e){
    res = await fetch('https://api.groq.com/openai/v1/chat/completions',{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},
      body:body
    });
  }
  if(!res.ok){
    var e=await res.json().catch(function(){return{};});
    var msg=(e.error&&e.error.message)||('API Error '+res.status);
    if(res.status===401) msg='Invalid Groq API key. Please check your key.';
    if(res.status===429) msg='Rate limit hit. Please wait and try again.';
    throw new Error(msg);
  }
  var d=await res.json();
  if(!d.choices||!d.choices.length) throw new Error('Empty response from AI');
  return d.choices[0].message.content||'';
}

function openApiKeyModal(){
  var m=document.getElementById('apiKeyModal');
  if(m){document.getElementById('apiKeyInput').value=getApiKey();m.style.display='flex';setTimeout(function(){m.style.opacity='1';},10);}
}
function closeApiKeyModal(){
  var m=document.getElementById('apiKeyModal');
  if(m){m.style.opacity='0';setTimeout(function(){m.style.display='none';},200);}
}
function saveApiKey(){
  var k=document.getElementById('apiKeyInput').value.trim();
  if(!k){alert('Please enter your Groq API key (starts with gsk_)');return;}
  setApiKey(k);closeApiKeyModal();
  var t=document.createElement('div');
  t.style.cssText='position:fixed;bottom:1.5rem;right:1.5rem;background:#10b981;color:#fff;padding:.7rem 1.2rem;border-radius:12px;font-weight:700;font-size:.85rem;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.3);';
  t.textContent='✅ Groq API Key saved! AI features enabled.';
  document.body.appendChild(t);
  setTimeout(function(){t.remove();},3000);
}
