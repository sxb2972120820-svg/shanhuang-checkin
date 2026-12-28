/* 小兔指南不记阅读进度。这里只打开已有页面，不代替用户打卡、抽取或确认。 */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const guide=$('guide'),pages=$('guide-pages');
  const entries=[...pages.querySelectorAll('details')];
  const press=id=>$(id).click();
  const section=name=>rabbitJournal.today(name);
  const visits={
    gacha:()=>press('open-gacha'),
    timer:()=>press($('open-coach').getClientRects().length?'open-coach':'more-coach'),
    home:()=>$('mascot-wrap').focus({preventScroll:true}),
    closet:()=>press('open-closet'),
    pairs:()=>{press('open-closet');press('open-pairs');},
    garden:()=>section('garden'),
    find:()=>section('find'),
    week:()=>section('week'),
    camera:()=>{section('month');press('open-studio');},
    backup:()=>{section('month');press('open-backup');}
  };
  function open(){
    if(guide.open||!$('scenery').open)return;
    for(const item of entries)item.open=false;
    guide.showModal();
    pages.scrollTop=0;
  }
  $('guide-open').addEventListener('click',open);
  $('guide-close').addEventListener('click',()=>guide.close());
  for(const item of entries){
    // 老版 Safari 也只展开一页，翻到靠下的条目时把标题一起带回视口。
    item.addEventListener('toggle',()=>{
      if(!item.open||!guide.open)return;
      for(const other of entries)if(item!==other)other.open=false;
      const box=item.getBoundingClientRect(),view=pages.getBoundingClientRect();
      if(box.top<view.top||box.bottom>view.bottom)pages.scrollTop+=box.top-view.top;
    });
  }
  guide.addEventListener('click',e=>{
    if(!guide.open)return;
    if(e.target===guide){
      const b=guide.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)guide.close();
      return;
    }
    const target=e.target.closest('button[data-visit]')?.dataset.visit;
    if(!target||!Object.hasOwn(visits,target))return;
    guide.close();
    $('scenery').close();
    visits[target]();
  });
})();
