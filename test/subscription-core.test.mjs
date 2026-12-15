import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectConfig, safeHttpResult } from '../src/subscription-core.mjs';
test('complete standard node',()=> {
 const r=inspectConfig('proxies:\n  - name: example\n    type: trojan\n    server: example.com\n    port: 443\n    password: test\n');
 assert.equal(r.compatible,1);
});
test('missing auth is rejected',()=> {
 const r=inspectConfig('proxies:\n  - name: example\n    type: trojan\n    server: example.com\n    port: 443\n');
 assert.equal(r.compatible,0);
 assert.equal(r.missing.password,1);
});
test('provider group only is not independent',()=>assert.equal(inspectConfig('proxy-groups: []').compatible,0));
test('bad yaml is not accepted',()=>assert.equal(inspectConfig('proxies: [').kind,'invalid'));
test('http response is distinguished',()=>assert.equal(safeHttpResult(403,'text/html').responseKind,'HTML'));
