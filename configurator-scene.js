const FIG = {
  male:   {h:782, rx:24, ry:32, shW:104, chW:88, waW:70, hiW:90, hair:'short', lw:1.02},
  female: {h:764, rx:23, ry:31, shW:97,  chW:82, waW:63, hiW:92, hair:'long',  lw:.97},
  teen:   {h:715, rx:21, ry:28, shW:78,  chW:68, waW:56, hiW:68, hair:'short', lw:.88},
  child:  {h:560, rx:25, ry:33, shW:62,  chW:55, waW:48, hiW:52, hair:'short', lw:.74}
};
const CX = 330, FEET = 788;

const ZONES = [
  {id:'kist',   name:'Кисть',      word:'кисти',      labelY:271},
  {id:'pred',   name:'Предплечье', word:'предплечья', labelY:320},
  {id:'plecho', name:'Плечо',      word:'плеча',      labelY:395},
  {id:'golen',  name:'Голень',     word:'голени',     labelY:455},
  {id:'bedro',  name:'Бедро',      word:'бедра',      labelY:517},
  {id:'stopa',  name:'Стопа',      word:'стопы',      labelY:587}
];

/* ============ геометрия ============ */
function joints(t){
  const p = FIG[t], h = p.h, top = FEET - h;
  const headC = top + p.ry, chin = top + 2*p.ry;
  const shY = top + h*.128, chY = top + h*.19, waY = top + h*.28, hiY = top + h*.40;
  const knY = top + h*.60, anY = top + h*.82;
  /* руки: почти вдоль тела, слегка в стороны */
  const shJ  = [CX - p.shW + 7, shY + h*.010];
  const el   = [shJ[0] - h*.020, shY + h*.175];
  const wr   = [el[0] - h*.028, shY + h*.345];
  const hd   = [wr[0] - h*.004, wr[1] + h*.052];
  /* ноги: стойка шире плеч, стопы разведены */
  const hipJ = [CX - p.hiW*.52, hiY + 8];
  const kn   = [CX - h*.058, knY];
  const an   = [CX - h*.090, anY];
  const ft   = [CX - h*.108, FEET - 10];
  return {p, h, top, headC, chin, shY, chY, waY, hiY, knY, anY, shJ, el, wr, hd, hipJ, kn, an, ft,
    neckY: chin + h*.024, shHW: p.shW, chHW: p.chW, waHW: p.waW, hiHW: p.hiW};
}
const mirror = pt => [2*CX - pt[0], pt[1]];

function torsoPath(j){
  const {h, shY, chY, waY, hiY, neckY, shHW, chHW, waHW, hiHW} = j;
  const hipBot = hiY + h*.052;
  const L = [[CX - 14, neckY], [CX - shHW, shY + 4], [CX - chHW + 2, chY], [CX - waHW, waY], [CX - hiHW, hiY], [CX - 13, hipBot]];
  const R = L.map(mirror).reverse();
  const seg = (a,b) => `C ${a[0]} ${(a[1]+b[1])/2 - h*.012}, ${a[0] + (b[0]-a[0])*.2} ${(a[1]+b[1])/2 + h*.01}, ${b[0]} ${b[1]}`;
  let d = `M ${L[0][0]} ${L[0][1]}`;
  for (let i=1;i<L.length;i++) d += ' ' + seg(L[i-1], L[i]);
  d += ` C ${CX} ${hipBot + h*.014}, ${CX} ${hipBot + h*.014}, ${R[0][0]} ${R[0][1]}`;
  for (let i=1;i<R.length;i++) d += ' ' + seg(R[i-1], R[i]);
  d += ` C ${CX + 15} ${neckY - h*.008}, ${CX + 14} ${neckY - h*.01}, ${L[0][0]} ${L[0][1]} Z`;
  return d;
}
const stroke = (a,b,w,grad='url(#holoFade)') =>
  `<path d="M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}" stroke="${grad}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;

function figureSVG(t){
  const j = joints(t), p = j.p, h = j.h, k = p.lw;
  const armU = h*.042*k, armF = h*.032*k, thigh = h*.085*k, shin = h*.055*k;
  const hair = p.hair === 'long'
    ? `<path d="M ${CX-p.rx-3} ${j.headC-j.ry*.25}
         C ${CX-p.rx-11} ${j.headC + h*.085}, ${CX-p.rx-6} ${j.chin + h*.05}, ${CX-p.rx+4} ${j.chin + h*.075}
         L ${CX-p.rx+13} ${j.chin + h*.01}
         C ${CX-p.rx+9} ${j.headC + h*.04}, ${CX-p.rx+7} ${j.headC - j.ry*.4}, ${CX-p.rx+7} ${j.headC - j.ry*.55} Z"
         fill="#8ea4be" opacity=".5"/>` : '';
  const capHair = `<path d="M ${CX-j.p.rx} ${j.headC + 1}
      a ${j.p.rx} ${j.p.ry} 0 0 1 ${2*j.p.rx} 0
      a ${j.p.rx} ${j.p.ry*.6} 0 0 1 ${-2*j.p.rx} 0 Z" fill="#8ea4be" opacity=".45"/>`;
  const legFade = 'url(#holoFade)';
  return `
    <g stroke="${'#8f9eb1'}" stroke-width="1.4" opacity=".55" fill="none" stroke-linejoin="round">
      <path d="${torsoPath(j)}"/>
    </g>
    <g opacity=".96">
      ${hair}
      <path d="${torsoPath(j)}" fill="url(#holo)"/>
      ${stroke(j.shJ, j.el, armU, 'url(#holo)')}
      ${stroke(j.el, j.wr, armF)}
      ${stroke(mirror(j.shJ), mirror(j.el), armU, 'url(#holo)')}
      ${stroke(mirror(j.el), mirror(j.wr), armF)}
      <ellipse cx="${j.hd[0]}" cy="${(j.wr[1]+j.hd[1])/2}" rx="${armF*.55}" ry="${h*.043}" transform="rotate(-9 ${j.hd[0]} ${(j.wr[1]+j.hd[1])/2})" fill="url(#holoFade)"/>
      <ellipse cx="${mirror(j.hd)[0]}" cy="${(j.wr[1]+j.hd[1])/2}" rx="${armF*.55}" ry="${h*.043}" transform="rotate(9 ${mirror(j.hd)[0]} ${(j.wr[1]+j.hd[1])/2})" fill="url(#holoFade)"/>
      <ellipse cx="${CX}" cy="${j.headC}" rx="${j.p.rx}" ry="${j.p.ry}" fill="url(#holo)"/>
      ${capHair}
      <g stroke-linecap="round" fill="none">
        ${stroke(j.hipJ, j.kn, thigh, legFade)}
        ${stroke(mirror(j.hipJ), mirror(j.kn), thigh, legFade)}
      </g>
      <g stroke-linecap="round" fill="none" opacity=".9">
        ${stroke(j.kn, j.an, shin, legFade)}
        ${stroke(mirror(j.kn), mirror(j.an), shin, legFade)}
        ${stroke(j.an, j.ft, shin*.6, legFade)}
        ${stroke(mirror(j.an), mirror(j.ft), shin*.6, legFade)}
      </g>
    </g>
    <g fill="none" stroke-linecap="round" opacity=".6">
      <path d="M ${CX-7} ${j.chin + 10} V ${j.hiY - 6}" stroke="#cfd7e4" stroke-width="2.2" filter="url(#soft3)"/>
      <path d="M ${CX+8} ${j.shY + 20} V ${j.hiY - 20}" stroke="#cfd7e4" stroke-width="1.4" filter="url(#soft3)"/>
    </g>
    <path d="M ${CX-12} ${j.headC - j.p.ry*.5} L ${CX+12} ${j.headC - j.p.ry*.5} L ${CX+9} ${FEET - 40} L ${CX-9} ${FEET - 40} Z"
      fill="url(#coreG)" opacity=".5" filter="url(#soft3)"/>`;
}

const art = 'assets/configurator/';
const profiles = {male:'Мужчина', female:'Женщина', teen:'Подросток', child:'Ребенок'};
const adultPoints = {
  male: [[700,419],[712,338],[877,213],[863,612],[854,466],[860,725],[763,533]],
  female: [[710,410],[728,334],[859,213],[860,611],[849,463],[855,725],[769,527]]
};
const model = document.querySelector('.anatomy');
// Подсветка заранее собрана для каждого профиля и зоны: light/<профиль>-<зона>.webp?v=0efdce5e4a5f2b9b.
const lights = window.LIMB_LIGHTS;
const lightLayers = [...model.querySelectorAll('.zone-light')];
let lightIndex = 0;  // какой из двух слоев показан
function showLight(profile, zone, animate){
  const next = lightLayers[1 - lightIndex], prev = lightLayers[lightIndex];
  lightIndex = 1 - lightIndex;
  prev.classList.remove('is-on');
  if (!animate) next.style.transition = 'none';
  if (lights[profile]) {
    const box = lights[profile][zone];
    Object.assign(next.style, {left: box.x / lights.w * 100 + '%', top: box.y / lights.h * 100 + '%',
      width: box.w / lights.w * 100 + '%', height: box.h / lights.h * 100 + '%'});
    next.src = `${art}light/${profile}-${zone}.webp?v=0efdce5e4a5f2b9b`;
    next.classList.add('is-on');
  }
  if (!animate) { next.getBoundingClientRect(); next.style.transition = ''; }
}
function preloadLights(profile){
  if (lights[profile]) ZONES.forEach(zone => { new Image().src = `${art}light/${profile}-${zone.id}.webp?v=0efdce5e4a5f2b9b`; });
}
const markers = document.querySelector('#markers');
const labels = document.querySelector('#zone-labels');
const dialog = document.querySelector('#consult');
let profile = 'male';
let rendered = false;  // первый показ подсветки – без анимации
let selected = 'golen';
let pointIndex = 3;
function points(){
  if(adultPoints[profile]) return adultPoints[profile].map(([x,y])=>[(x-679)/251,(y-77)/669]);
  const j = joints(profile);
  const mid = (a,b)=>a.map((v,i)=>(v+b[i])/2);
  return [j.hd,mid(j.el,j.wr),mirror(j.shJ),mirror(mid(j.kn,j.an)),mirror(mid(j.hipJ,j.kn)),mirror(j.ft),j.kn].map(([x,y])=>[(x-175)/310,y/806]);
}
function choose(id,index){
  selected=id;
  pointIndex=index;
  render();
}
ZONES.forEach((zone,i)=>{
  const button=document.createElement('button');
  button.className='zlabel';
  button.innerHTML=`<img alt="" src="${art}zone-${i}.webp?v=0efdce5e4a5f2b9b"><span>${zone.name}</span>`;
  button.onclick=()=>choose(zone.id,i);
  labels.append(button);
});
// The left-knee marker is a second entry to the lower-leg zone shown in the reference.
const pointZones=[...ZONES,ZONES[3]];
pointZones.forEach((zone,i)=>{
  const button=document.createElement('button');
  button.className='marker';
  button.setAttribute('aria-label',i===6?'Область колена: голень':zone.name);
  button.title=button.getAttribute('aria-label');
  button.onclick=()=>choose(zone.id,i);
  markers.append(button);
});
function render(){
  const adult=Boolean(adultPoints[profile]);
  model.style.setProperty('--figure-image',adult?`url(${art}${profile}.webp?v=0efdce5e4a5f2b9b)`:'none');
  showLight(profile, selected, rendered);
  rendered=true;
  model.style.setProperty('--figure-mask',adultPoints[profile]?`url(${art}${profile}-mask.webp?v=0efdce5e4a5f2b9b)`:'none');
  document.querySelector('#figure').innerHTML=adultPoints[profile]?'':figureSVG(profile);
  points().forEach(([x,y],i)=>{
    const button=markers.children[i];
    button.style.left=x*100+'%'; button.style.top=y*100+'%';
    button.setAttribute('aria-pressed',String(i===pointIndex));
  });
  ZONES.forEach((zone,i)=>labels.children[i].setAttribute('aria-pressed',String(zone.id===selected)));
  document.querySelectorAll('.sw-btn').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===profile)));
  const zone=ZONES.find(z=>z.id===selected);
  document.querySelector('#hud-patient').textContent=profiles[profile];
  document.querySelector('#zc-title').textContent=zone.name;
  const ageText={teen:'для\u00A0подростка с\u00A0учетом роста и\u00A0повседневной активности',child:'для\u00A0ребенка с\u00A0учетом роста и\u00A0привычных занятий'};
  document.querySelector('#zc-desc').textContent=`Подбор и\u00A0установка протеза ${zone.word} ${ageText[profile] || 'с\u00A0учетом анатомии, образа жизни и\u00A0целей'}.`;
  const facts = adultPoints[profile] && selected==='golen'
    ? ['Срок подбора: 5–10\u00A0дней','Реабилитация: от\u00A02\u00A0недель','Гарантия: до\u00A03\u00A0лет']
    : [`Профиль: ${profiles[profile].toLowerCase()}`,`Зона подбора: ${zone.name.toLowerCase()}`,'Подбор со специалистом'];
  document.querySelectorAll('.zc-facts .fact').forEach((el,i)=>{el.lastChild.textContent=facts[i]});
  const shin = selected === 'golen';
  const preview = document.createElement('img');
  preview.src = `${art}${shin ? 'shin' : selected}.webp?v=0efdce5e4a5f2b9b`;
  preview.alt = selected === 'bedro' ? 'Коленный модуль для протеза бедра' : `Пример протеза ${zone.word}`;
  if (!shin) preview.className = 'product-render';
  document.querySelector('#zc-proto').replaceChildren(preview);
  document.querySelector('#zc-cta-text').textContent=`Подобрать протез\u00A0${zone.word}`;
  const [x,y]=points()[pointIndex];
  document.querySelector('#leader').setAttribute('points',`${679+x*251},${77+y*669} 927,546 953,546`);
}
document.querySelector('.stage').insertAdjacentHTML('afterbegin','<svg class="leader" aria-hidden="true" viewBox="0 0 1672 941"><polyline id="leader" fill="none" stroke="white" stroke-width="1"/></svg>');
for(const button of document.querySelectorAll('.sw-btn'))button.onclick=()=>{profile=button.dataset.type;render()};
for(const [i,el] of [...document.querySelectorAll('.svc')].entries()) el.style.setProperty('--icon',`url(${art}icon-${i+4}.webp?v=0efdce5e4a5f2b9b)`);
document.querySelector('#btn-start').onclick=()=>labels.children[ZONES.findIndex(z=>z.id===selected)].focus();
for(const el of document.querySelectorAll('.header-cta,.btn-ghost,#zc-cta,a[href="#consult"]')) el.onclick=e=>{
  e.preventDefault();document.querySelector('#summary').textContent=`${profiles[profile]}\u00A0·\u00A0${ZONES.find(z=>z.id===selected).name}`;dialog.showModal();
};
function fit(){document.querySelector('.screen').style.zoom=innerWidth<800?1:document.documentElement.clientWidth/1672}
for (const button of document.querySelectorAll('.situation-action')) {
  button.onclick = () => {
    document.querySelector('#summary').textContent = button.closest('article').querySelector('h3').textContent;
    dialog.showModal();
  };
}
window.addEventListener('resize',fit);fit();render();
preloadLights('male');preloadLights('female');
