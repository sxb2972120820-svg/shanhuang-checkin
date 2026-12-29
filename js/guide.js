/* 小兔指南不记阅读进度。这里只打开已有页面，不代替用户打卡、抽取或确认。 */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const guide=$('guide'),pages=$('guide-pages');
  const entries=[...pages.querySelectorAll('details')];
  const press=id=>$(id).click();
  const section=name=>rabbitJournal.today(name);
  const homeButton=pages.querySelector('[data-visit="home"]');
  const available=()=>$('mascot-wrap').classList.contains('is-done')&&$('home-bunny').classList.contains('is-alive')&&
    $('open-coach').dataset.phase!=='running'&&!rabbitScenes.motion.matches;
  const mascot=$('mascot-wrap');
  const keyboardFocus=()=>mascot.removeAttribute('data-tap-return');
  mascot.addEventListener('keydown',keyboardFocus);
  mascot.addEventListener('blur',keyboardFocus);
  function home(event){
    const play=homeButton.dataset.rest==='yes'&&available();
    // 点指南里的按钮也把焦点交回小兔，触屏返回时不额外圈住画面。
    mascot.toggleAttribute('data-tap-return',event.detail>0);
    mascot.focus({preventScroll:true});
    // 离开弹窗后，先让公园恢复原来的尺寸与动画，再开始这一次休息。
    if(play)requestAnimationFrame(()=>{if(available())bunnyLife.perform('home-bunny','invite');});
  }
  const visits={
    gacha:()=>press('open-gacha'),
    timer:()=>press($('open-coach').getClientRects().length?'open-coach':'more-coach'),
    home,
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
    const sit=available();
    homeButton.dataset.rest=sit?'yes':'no';
    homeButton.textContent=sit?'陪小兔坐一会儿':'回到小兔身边';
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
    visits[target](e);
  });
})();
