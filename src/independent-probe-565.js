/* MaoMao 5.6.5: browser-only diagnostic, no Node integration. */
(()=>{'use strict';
 const VERSION='5.6.5';let panel,box,last;
 const select=(obj,k)=>obj&&typeof obj==='object'?obj[k]:undefined;
 function safeParse(v){try{return typeof v==='string'?JSON.parse(v):v;}catch{return null;}}
 function session(){
   let u=null;try{u=safeParse(localStorage.getItem('APP_DATA_USER'));}catch{}
   if(u&&typeof u==='object'&&(u.conf!==undefined||u.link!==undefined))return {u,origin:'local-storage'};
   try{const m=window.mmy;if(m&&m.ipc&&typeof m.ipc.sendSync==='function'){
     const v=safeParse(m.ipc.sendSync('session:get'));if(v&&typeof v==='object')return {u:v,origin:'session:get'};
   }}catch{}
   return {u:u||{},origin:'unavailable'};
 }
 function classify(v){
   if(v===null||v===undefined)return '未提供';
   if(typeof v!=='string')return Array.isArray(v)?'数组':typeof v;
   if(!v.trim())return '空字符串';
   if(/^https:\/\//i.test(v.trim()))return 'HTTPS 地址';
   if(/^http:\/\//i.test(v.trim()))return 'HTTP 地址';
   if(/^(\{|\[)/.test(v.trim()))return 'JSON 候选';
   if(/(^|\n)proxies\s*:/i.test(v))return 'YAML 候选';
   return '其他文本';
 }
 function checkText(body){
   if(typeof body!=='string'||body.length>2*1024*1024)return '超出检查上限';
   if(/<html|<!doctype html/i.test(body.slice(0,200)))return 'HTML 页面';
   if(!/(^|\n)proxies\s*:/m.test(body))return '未检测到标准 Mihomo proxies 字段';
   if(!/(^|\n)\s*-\s*name\s*:/m.test(body))return '只有分组或空节点';
   return '疑似 YAML（未经解析及独立连接测试）';
 }
 async function checkUrl(value){
   try{
     const url=new URL(value);
     if(url.protocol!=='https:'||url.username||url.password)return {stage:'url',code:'NOT_PUBLIC_HTTPS'};
     if(/^(localhost|127\.|0\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(url.hostname))return {stage:'url',code:'LOCAL_ADDRESS_BLOCKED'};
     const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);
     try{
       const r=await fetch(url.href,{method:'GET',redirect:'manual',cache:'no-store',signal:c.signal,credentials:'omit'});
       const type=r.headers.get('content-type')||'';
       const result={stage:'response',httpCode:r.status,responseKind:/html/i.test(type)?'HTML':/yaml|yml/i.test(type)?'YAML':/json/i.test(type)?'JSON':'OTHER'};
       if(r.status<200||r.status>=300)return result;
       if(Number(r.headers.get('content-length')||0)>2*1024*1024)return {...result,code:'SIZE_LIMIT'};
       const content=await r.text();
       return {...result,code:checkText(content)};
     }finally{clearTimeout(t)}
   }catch(e){return {stage:'network',code:e&&e.name==='AbortError'?'TIMEOUT':'NETWORK_OR_CORS_ERROR'};}
 }
 function download(json){
   const blob=new Blob([JSON.stringify(json,null,2)],{type:'application/json'});
   const link=document.createElement('a'),url=URL.createObjectURL(blob);
   link.href=url;link.download='猫猫云5.6.5脱敏检测报告.json';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
 }
 async function run(){
   const {u,origin}=session(),conf=select(u,'conf'),link=select(u,'link');
   last={version:VERSION,method:'isolated-renderer-probe',source:origin,
     createdAt:new Date().toISOString(),conf:{kind:classify(conf)},link:{kind:classify(link)},
     note:'仅记录字段类别、HTTP状态和诊断信息；不记录URL、账号、密码或token。'};
   box.textContent='正在检查字段及 HTTPS 连接……';
   if(last.link.kind==='HTTPS 地址')last.link.network=await checkUrl(link);
   box.textContent=JSON.stringify(last,null,2)+'\n\n本补丁仅诊断，不生成未经证实的独立订阅。';
 }
 function render(){
  if(document.getElementById('mmy-probe-565'))return;
  panel=document.createElement('section');panel.id='mmy-probe-565';
  panel.style.cssText='position:fixed;left:12px;bottom:70px;width:340px;max-height:50vh;overflow:auto;padding:10px;background:white;color:#172033;z-index:2147483590;border:1px solid #aaa;border-radius:8px;box-shadow:0 3px 15px #0003;font:12px/1.5 sans-serif';
  const title=document.createElement('b');title.textContent='猫猫云 5.6.5 · 独立订阅诊断';panel.append(title,document.createElement('br'));
  const runBtn=document.createElement('button');runBtn.textContent='检测 conf/link';
  runBtn.onclick=async()=>{runBtn.disabled=true;try{await run()}catch{box.textContent='检测异常（未保存敏感信息）'}finally{runBtn.disabled=false}};
  const save=document.createElement('button');save.textContent='下载脱敏报告';save.onclick=()=>last&&download(last);
  const hide=document.createElement('button');hide.textContent='收起';hide.onclick=()=>panel.style.display='none';
  box=document.createElement('pre');box.style.cssText='white-space:pre-wrap;word-break:break-word;max-height:200px;overflow:auto';box.textContent='登录后点击检测。不会上传用户数据。';
  panel.append(runBtn,save,hide,box);document.body.appendChild(panel);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render,{once:true});else render();
})();