import YAML from 'yaml';

const standardTypes = new Set(['ss','ssr','vmess','vless','trojan','socks5','http','hysteria','hysteria2','tuic','wireguard','anytls']);
const authFields = {ss:['cipher','password'],ssr:['cipher','password'],vmess:['uuid'],vless:['uuid'],trojan:['password'],socks5:[],http:[],hysteria:['auth-str'],hysteria2:['password'],tuic:['uuid','password'],wireguard:['private-key'],anytls:['password']};
export function inspectConfig(source) {
  if (typeof source !== 'string' || source.length > 2*1024*1024) return {kind:'invalid',total:0,compatible:0,missing:{}};
  let data;
  try { data = YAML.parse(source,{uniqueKeys:true,maxAliasCount:0}); }
  catch { return {kind:'invalid',total:0,compatible:0,missing:{}}; }
  if (!data || typeof data !== 'object' || !Array.isArray(data.proxies)) return {kind:'not-mihomo',total:0,compatible:0,missing:{}};
  let compatible=0;
  const missing={};
  for(const p of data.proxies) {
    if (!p || typeof p !== 'object') continue;
    const type=String(p.type||'').toLowerCase();
    const required=['name','type','server','port',...(authFields[type]||[])];
    const bad=required.filter(key=>p[key]===null || p[key]===undefined || p[key]==='');
    if (!standardTypes.has(type)) bad.push('unsupported-protocol');
    const port=Number(p.port);
    if (!Number.isInteger(port)||port<1||port>65535) bad.push('valid-port');
    if (bad.length) for(const b of new Set(bad)) missing[b]=(missing[b]||0)+1;
    else compatible++;
  }
  return {kind:'mihomo-yaml',total:data.proxies.length,compatible,missing};
}
export function safeHttpResult(code,contentType) {
  return {httpCode:code,responseKind:/yaml|yml/i.test(contentType)?'YAML':/json/i.test(contentType)?'JSON':/html/i.test(contentType)?'HTML':/text/i.test(contentType)?'TEXT':'OTHER'};
}
