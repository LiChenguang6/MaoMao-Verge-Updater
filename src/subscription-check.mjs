import fs from 'node:fs/promises';
import { stdin, stdout, stderr, argv, env } from 'node:process';
import readline from 'node:readline/promises';
import { inspectConfig, safeHttpResult } from './subscription-core.mjs';
import { EnvHttpProxyAgent, fetch as undiciFetch } from 'undici';

const args=argv.slice(2);
const ix=args.indexOf('--export');
const exportPath=ix>=0?args[ix+1]:null;
if(ix>=0 && (!exportPath || exportPath.startsWith('--'))) {
  stderr.write('Usage: node src/subscription-check.mjs [--export config.yaml] < subscription-url.txt\n');
  process.exitCode=2;
} else {
  stdout.write('Paste HTTPS subscription URL and press Enter (not saved in report):\n');
  const rl=readline.createInterface({input:stdin,output:stdout});
  const input=(await rl.question('URL: ')).trim();
  rl.close();
  let report={stage:'url-validation',httpCode:null,responseKind:null,kind:null,compatible:0,total:0};
  try {
    const uri=new URL(input);
    if(uri.protocol!=='https:'||!uri.hostname||uri.username||uri.password||
      /^(localhost|127\.|0\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(uri.hostname)) {
      throw new Error('HTTPS_PUBLIC_URL_REQUIRED');
    }
    report.stage='network';
    const useProxy=Boolean(env.HTTPS_PROXY||env.https_proxy||env.HTTP_PROXY||env.http_proxy);
    const dispatcher=useProxy?new EnvHttpProxyAgent():undefined;
    const response=await undiciFetch(uri.toString(),{dispatcher,redirect:'manual',signal:AbortSignal.timeout(20000),headers:{accept:'text/yaml, application/yaml, text/plain, application/json'}});
    Object.assign(report,safeHttpResult(response.status,response.headers.get('content-type')||''));
    if(!response.ok) report.stage='http-response';
    else {
      const contentLength=Number(response.headers.get('content-length')||0);
      if(contentLength>2*1024*1024) { report.stage='too-large'; }
      else {
        const body=await response.text();
        if(body.length>2*1024*1024) throw new Error('RESPONSE_TOO_LARGE');
        const result=inspectConfig(body);
        Object.assign(report,result);
        report.stage='content-analysis';
        if(exportPath&&result.compatible>0) {
          await fs.writeFile(exportPath,body,{mode:0o600,flag:'wx'});
          report.exported=true;
        }
      }
    }
    if(dispatcher) await dispatcher.close();
  } catch(e) {
    report.stage=report.stage==='url-validation'?'url-validation':'network-error';
    report.errorCode=(e?.name==='TimeoutError'||e?.cause?.code==='UND_ERR_CONNECT_TIMEOUT')?'TIMEOUT':
      e?.message==='HTTPS_PUBLIC_URL_REQUIRED'?'URL_POLICY':
      (typeof e?.cause?.code==='string'&&/^[A-Z_]+$/.test(e.cause.code))?e.cause.code:'REQUEST_FAILED';
  }
  stdout.write(JSON.stringify(report,null,2)+'\n');
  if(report.compatible===0) process.exitCode=1;
}
