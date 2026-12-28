/* 珊皇炼体阁 · 随身备份 v1。只对用户主动选择的文件操作，全程在本机完成。 */
const rabbitArchive = (() => {
  'use strict';

  const tag = [83,72,66,85,78,78,89,1]; // SHBUNNY + 文件版本
  const headerLength=36, limit=16*1024*1024;
  const encoder=new TextEncoder();
  const decoder=new TextDecoder('utf-8',{fatal:true});
  const supported=()=>!!(globalThis.crypto?.subtle && crypto.getRandomValues && typeof Blob!=='undefined');
  class FormatError extends Error {}
  function require(ok) {
    if (!ok) throw new FormatError('备份内容不完整，或需要更新小兔后再打开。');
  }
  function inspect(bytes) {
    if (bytes.length<headerLength+16 || bytes.length>limit || tag.some((v,i)=>bytes[i]!==v))
      throw new FormatError('请选小兔保存的 .bunny 加密文件。');
  }

  // 文件头中的版本、盐和随机初始向量也参与认证。每次生成独立的参数。
  async function derive(password,header) {
    const input=encoder.encode(password);
    let material;
    try {
      material=await crypto.subtle.importKey('raw',input,'PBKDF2',false,['deriveKey']);
    } finally { input.fill(0); }
    return crypto.subtle.deriveKey({
      name:'PBKDF2',hash:'SHA-256',salt:header.subarray(8,24),iterations:600000
    },material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  const params=header=>({name:'AES-GCM',iv:header.subarray(24),additionalData:header,tagLength:128});

  async function seal(data,password) {
    const header=new Uint8Array(headerLength);
    header.set(tag);
    crypto.getRandomValues(header.subarray(8));
    const content=encoder.encode(JSON.stringify(data));
    try {
      if (content.length+headerLength+16>limit) throw new FormatError('手帐超出单个备份文件的容量。');
      const key=await derive(password,header);
      const cipher=await crypto.subtle.encrypt(params(header),key,content);
      const bytes=new Uint8Array(headerLength+cipher.byteLength);
      bytes.set(header);
      bytes.set(new Uint8Array(cipher),headerLength);
      return bytes;
    } finally { content.fill(0); }
  }

  async function unseal(bytes,password) {
    inspect(bytes);
    const header=bytes.subarray(0,headerLength);
    const key=await derive(password,header);
    let plain;
    try {
      plain=new Uint8Array(await crypto.subtle.decrypt(params(header),key,bytes.subarray(headerLength)));
      return JSON.parse(decoder.decode(plain));
    } catch {
      throw new FormatError('密码不对或文件不完整，请核对后重试。');
    } finally { plain?.fill(0); }
  }

  const object=x=>!!x && typeof x==='object' && !Array.isArray(x) && Object.getPrototypeOf(x)===Object.prototype;
  const text=(s,n)=>typeof s==='string' && s.length<=n;
  const integer=(x,lo,hi)=>Number.isSafeInteger(x) && x>=lo && x<=hi;
  const timestamp=x=>text(x,50) && Number.isFinite(Date.parse(x));
  const known=(data,keys)=>object(data) && Object.keys(data).every(k=>keys.includes(k));
  const unique=(a,check)=>Array.isArray(a) && new Set(a).size===a.length && a.every(check);
  const recordFields=['date','note','checkedAt','sports','minutes','look','tone','atMinute','backfilled','lastPractice','crown'];

  // 所有导入路径都重新核对结构、日期和款号。新字段用后续的格式版本处理，避免旧版静默丢失。
  function validate(data,isDay) {
    const withCrowns=data?.version===5;
    const withStamps=data?.version===4||withCrowns;
    const withGoal=data?.version===3||(withStamps&&Object.hasOwn(data,'weekGoal'));
    require(known(data,['version','createdAt','records','wardrobe','name',...(withGoal?['weekGoal']:[])]) &&
      [1,2,3,4,5].includes(data.version) && (!withGoal||rabbitWeek.valid(data.weekGoal)) &&
      timestamp(data.createdAt) && text(data.name,6) && data.name.trim()===data.name && object(data.records));
    const w=data.wardrobe;
    const styles=new Set(outfits.styles.map(x=>x.id));
    require(known(w,['owned','wearing','spent','redeemed','tones','favorites',...(data.version>=2?['friends','guest']:[]),
      ...(withStamps?['stamps','stamp']:[]),...(withCrowns?['crown']:[])]) &&
      unique(w.owned,id=>styles.has(id)) && (w.wearing==='original'||w.owned.includes(w.wearing)) &&
      unique(w.redeemed,isDay) && Number.isSafeInteger(w.spent) && w.spent>=Math.max(w.owned.length,w.redeemed.length));
    for (const key of ['tones','favorites']) require(!(key in w)||unique(w[key],id=>w.owned.includes(id)));
    if ('friends' in w)require(unique(w.friends,id=>rabbitFauna.ids.includes(id)));
    if ('guest' in w)require(w.guest==='none'||w.guest==='bird'||w.friends?.includes(w.guest));
    if (withStamps) {
      require(withCrowns||'stamps' in w||'stamp' in w);
      if ('stamps' in w) require(unique(w.stamps,id=>rabbitFauna.ids.includes(id))&&w.stamps.length>0&&
        w.owned.length===styles.size&&w.friends?.length===rabbitFauna.ids.length);
      if ('stamp' in w) require(rabbitStamps.free.includes(w.stamp)||w.stamps?.includes(w.stamp));
    }
    if ('crown' in w)require(rabbitCrowns.owns(w,w.crown));
    let foundCrown='crown' in w;
    for (const [date,r] of Object.entries(data.records)) {
      require(isDay(date) && known(r,recordFields) && r.date===date && text(r.note,4096) && timestamp(r.checkedAt));
      if ('sports' in r) require(unique(r.sports,id=>typeof id==='string' && Object.hasOwn(rabbitDiary.kinds,id)));
      if ('minutes' in r) require(integer(r.minutes,1,1440));
      if ('look' in r) require(r.look==='original'||styles.has(r.look));
      if ('tone' in r) require(integer(r.tone,0,1));
      if ('crown' in r) {
        require(withCrowns && 'look' in r && rabbitCrowns.owns(w,r.crown));
        foundCrown=true;
      }
      if ('atMinute' in r) require(integer(r.atMinute,0,1439));
      if ('backfilled' in r) require(typeof r.backfilled==='boolean');
      if ('lastPractice' in r) require(text(r.lastPractice,100));
    }
    require(!withCrowns||foundCrown);
    return data;
  }

  const make=(source,isDay)=>validate({
    version:source.wardrobe.crown||Object.values(source.records).some(r=>r?.crown)?5:
      source.wardrobe.stamps||source.wardrobe.stamp?4:source.weekGoal?3:source.wardrobe.guest||source.wardrobe.friends?2:1,
    createdAt:new Date().toISOString(),records:source.records,
    wardrobe:source.wardrobe,name:source.name,...(source.weekGoal?{weekGoal:source.weekGoal}:{})
  },isDay);
  async function pack(source,password,isDay) {
    const data=make(source,isDay);
    const bytes=await seal(data,password);
    const check=validate(await unseal(bytes,password),isDay);
    require(JSON.stringify(check)===JSON.stringify(data));
    return new Blob([bytes],{type:'application/octet-stream'});
  }
  async function read(file,password,isDay) {
    if (file.size>limit) throw new FormatError('文件太大了，请核对后重选。');
    return validate(await unseal(new Uint8Array(await file.arrayBuffer()),password),isDay);
  }

  function compare(local,incoming,isDay) {
    const current=make(local,isDay);
    const conflicts=[], added=[];
    for(const [day,rec] of Object.entries(incoming.records)){
      const here=current.records[day];
      if (!here) added.push(day);
      else if (recordFields.some(k=>k!=='lastPractice' && JSON.stringify(here[k])!==JSON.stringify(rec[k]))) conflicts.push(day);
    }
    conflicts.sort().reverse();
    const a=current.wardrobe,b=incoming.wardrobe;
    const union=(x=[],y=[])=>[...new Set([...x,...y])];
    const owned=union(a.owned,b.owned),redeemed=union(a.redeemed,b.redeemed);
    const favorites=union(a.favorites,b.favorites);
    const tones=union(a.tones,b.tones?.filter(id=>!a.owned.includes(id)));
    const wardrobe={owned,wearing:a.owned.length?a.wearing:b.wearing,
      spent:Math.max(a.spent,b.spent,redeemed.length,owned.length),redeemed};
    if (favorites.length) wardrobe.favorites=favorites;
    if (tones.length) wardrobe.tones=tones;
    const imported=rabbitFriends.read(b,b.owned,b.spent);
    const friends=union(a.friends,imported.friends);
    Object.assign(wardrobe,rabbitFriends.read({friends,guest:a.guest||b.guest},owned,wardrobe.spent));
    const incomingMarks=rabbitStamps.read(b,b.owned,imported.friends,b.spent);
    const stamps=union(a.stamps,incomingMarks.stamps);
    Object.assign(wardrobe,rabbitStamps.read({stamps,stamp:a.stamp||b.stamp},owned,wardrobe.friends,wardrobe.spent));
    const crown=a.crown||b.crown;
    if(crown)wardrobe.crown=crown;
    const name=current.name||incoming.name;
    const weekGoal=current.weekGoal||incoming.weekGoal;
    const addGoal=!current.weekGoal&&!!incoming.weekGoal;
    const update = addGoal || name!==current.name || ['owned','wearing','spent','redeemed','favorites','tones','friends','guest','stamps','stamp','crown'].some(
      key=>JSON.stringify(a[key])!==JSON.stringify(wardrobe[key]));
    return {current,incoming,conflicts,added,addGoal,extra:owned.length-a.owned.length,
      newFriends:(wardrobe.friends?.length||0)-(a.friends?.length||0),
      newStamps:(wardrobe.stamps?.length||0)-(a.stamps?.length||0),
      newCrowns:rabbitCrowns.count(wardrobe)-rabbitCrowns.count(a),
      update:update||added.length>0,
      result(chosen) {
        const records={...current.records};
        for (const day of added) records[day]=incoming.records[day];
        for (const day of conflicts) if (chosen.has(day)) records[day]=incoming.records[day];
        return {records,name,wardrobe,...(weekGoal?{weekGoal}:{})};
      }};
  }

  return { supported, pack, read, compare, FormatError };
})();
