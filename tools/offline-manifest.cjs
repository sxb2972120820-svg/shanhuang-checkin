'use strict';
/* 仅核对 sw.js 里列出的项目静态文件。用 Node 在项目文件夹执行。 */
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const check=process.argv.includes('--check');
const root=path.resolve(process.argv.slice(2).find(arg=>arg!=='--check')||'.');
const worker=path.join(root,'sw.js');
const original=fs.readFileSync(worker,'utf8');
const version=/const CACHE_NAME = 'shanhuang-cute-v(\d+)'/.exec(original)?.[1];
if (!version) throw Error('没有找到缓存版本');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
// 标签、图标和无障碍说明要能逐一指回同一元素。
const ids=new Set();
for(const [,id] of html.matchAll(/\sid="([^"]+)"/g)){
  if (ids.has(id))throw Error('首页标识重复 '+id);
  ids.add(id);
}
for(const [,value] of html.matchAll(/\s(?:href="#|(?:aria-labelledby|aria-describedby|aria-controls|for)=")([^"]+)"/g)){
  for(const id of value.trim().split(/\s+/))if(!ids.has(id))throw Error('找不到首页标签或图标 '+id);
}
const entries=original.split('];')[0].matchAll(/'\.\/([^']*)'/g);
const expected={},included=new Set();
for (const [,url] of entries){
  if(included.has(url)) throw Error('清单有重复项 '+url);
  included.add(url);
  const [name,query='']=url.split('?');
  const f=name||'index.html';
  if (!/^(?:(css|icons|js)\/)?[a-zA-Z0-9_.-]+\.(js|html|webp|png|svg|json|css)$/.test(f)) throw Error('无法识别的静态文件');
  if (query&&(query!=='v='+version||!html.includes('./'+url+'"'))) throw Error('页面引用与缓存不一致 '+url);
  const full=path.join(root,f);
  if (!fs.lstatSync(full).isFile())throw Error('找不到 '+f);
  let data=fs.readFileSync(full);
  if (/\.(html|css|js|svg|json)$/.test(f))data=Buffer.from(data.toString('utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n'),'utf8');
  expected[f]=createHash('sha256').update(data).digest('hex');
}
for(const [,url] of html.matchAll(/(?:href|src)="\.\/((?:js|css|icons)\/[^"]+|manifest\.json)"/g)){
  if(!included.has(url))throw Error('首页资源未加入离线清单 '+url);
}
if(!included.has('')||!included.has('index.html'))throw Error('首页需保留两个入口');
if(!expected['index.html']||!expected['js/app.js']||!expected['icons/rabbit-base.webp'])throw Error('缺少核心资源');
const marker=/const EXPECTED = \{[\s\S]*?\};/;
if(!marker.test(original))throw Error('缺少文件校验表');
// 首页和 index.html 都被回收时，离线入口从工作线程中取同一张应急卡。
const help=html.replace(/\r\n/g,'\n').match(/<!-- park help begin -->([\s\S]*?)<!-- park help end -->/)?.[1];
const helpLine=/^const PARK_HELP = .*;$/m;
if(!help||!helpLine.test(original)||!help.includes('id="park-retry"'))throw Error('缺少离线应急页');
const begin='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>珊皇炼体阁 · 重新打开公园</title></head><body>';
const rescue=JSON.stringify(begin+help+'</body></html>');
const next=original.replace(helpLine,()=>'const PARK_HELP = '+rescue+';').replace(marker,'const EXPECTED = '+JSON.stringify(expected,null,2)+';');
if (next.replace(/\r\n/g,'\n')!==original.replace(/\r\n/g,'\n')){
  if(check)throw Error('资源与清单不同，请先更新校验表');
  fs.writeFileSync(worker,next);
}
console.log('Verified '+Object.keys(expected).length+' different static files in v'+version);
