/* Time-cued, scene-specific SVG storyboards for lesson 1. */
(() => {
  'use strict';
  const reveal = (step, html) => `<g class="story-reveal" data-enter="${step}">${html}</g>`;
  const skin = '#f2c8a6';
  function person(x, y, clothes = '#277b68', { gender = 'boy', mood = 'smile', pose = 'idle', scale = 1, age = 'child', role = '' } = {}) {
    const adult = age === 'adult';
    const hairColor = role === 'elder' ? '#d7d3c8' : adult ? '#3a302c' : '#352b29';
    const size = adult ? 1.12 : 1;
    const mouth = { smile:'M-10 11 Q0 19 10 11', sad:'M-10 16 Q0 8 10 16', surprised:'M0 9a4 6 0 1 0 .1 0', calm:'M-9 13 Q0 14 9 13', worried:'M-10 15 Q0 9 10 15' }[mood] || 'M-10 11 Q0 19 10 11';
    const brows = mood === 'sad' || mood === 'worried'
      ? '<path d="M-27-244q8-6 17-3m20 0q9-3 17 3"/>'
      : '<path d="M-27-245q8-4 17 0m20 0q9-4 17 0"/>';
    let leftArm = 'M-35-164Q-57-146-60-111L-62-88', rightArm = 'M35-164Q57-145 60-111L61-88';
    let leftHand = [-62,-88], rightHand = [61,-88];
    if (pose === 'wave') { leftArm = 'M-35-164Q-68-159-78-195L-82-207'; leftHand = [-82,-207]; }
    if (pose === 'talk') { rightArm = 'M35-164Q63-162 81-183L93-194'; rightHand = [93,-194]; }
    if (pose === 'offer') { leftArm = 'M-35-164Q-63-143-88-131L-104-123'; rightArm = 'M35-164Q64-143 87-128L101-120'; leftHand = [-104,-123]; rightHand = [101,-120]; }
    if (pose === 'listen') { leftArm = 'M-35-164Q-53-140-51-104L-51-87'; rightArm = 'M35-164Q58-140 59-105L59-87'; leftHand = [-51,-87]; rightHand = [59,-87]; }
    if (pose === 'think') { rightArm = 'M35-164Q69-171 67-192L59-205'; rightHand = [59,-205]; }
    if (pose === 'comfort') { rightArm = 'M35-164Q69-159 88-167L103-168'; rightHand = [103,-168]; }
    const arm = (side, path, hand) => `<g class="story-arm ${side}"><path d="${path}" fill="none" stroke="#445f59" stroke-opacity=".35" stroke-width="23" stroke-linecap="round" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="${clothes}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${hand[0]}" cy="${hand[1]}" r="9" fill="${skin}" stroke="#bd8c70" stroke-width="2"/><path d="M${hand[0]-3} ${hand[1]+2}q3 3 7 0" fill="none" stroke="#cc9a7e" stroke-width="1.5" stroke-linecap="round"/></g>`;
    const hairBack = gender === 'girl'
      ? '<path d="M-49-218Q-57-252-43-278Q-30-299 0-300Q31-299 44-278Q57-253 49-218L42-167Q27-149 0-146Q-28-149-42-167Z" fill="#eee3d2" stroke="#cabda9" stroke-width="3"/><path d="M-47-231Q-53-267-34-284" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/>'
      : `<path d="M-41-224Q-49-245-42-270Q-34-293-5-294Q29-298 40-271Q48-249 41-224Z" fill="${hairColor}"/>`;
    const hairFront = gender === 'girl'
      ? '<path d="M-40-223Q-37-251-29-268Q-17-279 0-279Q18-279 29-268Q38-251 40-223L35-199Q25-184 17-178L0-170L-17-178Q-27-185-35-199Z" fill="none" stroke="#fff8ea" stroke-width="8" stroke-linecap="round"/><path d="M-38-200Q-33-178-23-167Q0-153 23-167Q33-178 38-200L36-158Q18-145 0-145Q-20-145-36-158Z" fill="#f7eddf" stroke="#d8cab7" stroke-width="2"/><path d="M-20-162Q0-152 20-162" fill="none" stroke="#ded0be" stroke-width="2"/>'
      : `<path d="M-41-243Q-47-273-28-285Q-14-297 4-292Q26-297 38-278Q45-264 41-241Q35-244 31-258Q19-255 9-265Q-7-254-29-258Q-33-247-41-243Z" fill="${hairColor}"/><path d="M-28-276Q-17-286-2-286" fill="none" stroke="#756054" stroke-opacity=".65" stroke-width="3" stroke-linecap="round"/>`;
    const armAnim = pose === 'wave' ? ' arm-wave' : pose === 'talk' || pose === 'offer' || pose === 'comfort' ? ' arm-gesture' : '';
    return `<g class="story-actor${gender === 'girl' ? ' actor-female' : ''}${armAnim}${pose === 'talk' ? ' speaking' : ''}${role ? ` actor-${role}` : ''}" transform="translate(${x} ${y}) scale(${scale * size})">
      <ellipse cx="0" cy="-4" rx="49" ry="9" fill="rgba(25,48,44,.15)"/>
      <path d="M-28-89L-29-42L-32-14Q-22-8-8-12L-1-58L5-58L12-12Q26-8 37-14L30-89Z" fill="#405966" stroke="#334a55" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-31-18Q-36-11-39-8Q-39-3-32-3H-7L-7-14Z M11-14L12-3H39Q44-5 40-9L34-18Z" fill="#304650"/>
      ${arm('left', leftArm, leftHand)}${arm('right', rightArm, rightHand)}
      ${gender === 'girl' ? `<g class="actor-manteau"><path d="M-42-177Q-34-187-18-189H18Q34-187 42-177L42-118L49-44Q25-38 0-38Q-25-38-49-44L-42-118Z" fill="${clothes}" stroke="#4b665f" stroke-opacity=".48" stroke-width="3" stroke-linejoin="round"/><path d="M0-153v110M-43-52Q0-44 43-52" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2.5"/><path d="M-34-101h15v13h-15m53-13h15v13H19" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linejoin="round"/><g fill="#fff" fill-opacity=".55"><circle cx="5" cy="-137" r="2"/><circle cx="5" cy="-115" r="2"/><circle cx="5" cy="-93" r="2"/><circle cx="5" cy="-71" r="2"/></g></g>` : `<path d="M-42-177Q-34-187-18-189H18Q34-187 42-177L38-91Q20-82 0-82Q-20-82-38-91Z" fill="${clothes}" stroke="#4b665f" stroke-opacity=".42" stroke-width="3" stroke-linejoin="round"/><path d="M-34-96Q0-87 34-96" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>`}
      <path d="M-31-174Q-34-140-31-111M28-174Q32-144 30-112" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="4" stroke-linecap="round"/>
      <path d="M-13-195v17q13 9 26 0v-17" fill="#e9b797" stroke="#bb896e" stroke-width="2"/>
      <g class="actor-head">
        ${hairBack}
        ${gender === 'boy' ? '<ellipse cx="-39" cy="-231" rx="7" ry="10" fill="#eab999"/><ellipse cx="39" cy="-231" rx="7" ry="10" fill="#eab999"/>' : ''}
        <path d="M-37-250Q-37-279 0-280Q37-279 37-250L35-224Q33-206 19-198Q9-192 0-191Q-9-192-19-198Q-33-206-35-224Z" fill="${skin}" stroke="#bd8b70" stroke-width="2.5"/>
        <path d="M-31-233q-3 24 12 32" fill="none" stroke="#e6aa8c" stroke-width="4" opacity=".55" stroke-linecap="round"/>
        <g fill="none" stroke="#6d5144" stroke-width="2.8" stroke-linecap="round">${brows}</g>
        <g class="actor-eyes"><ellipse cx="-18" cy="-234" rx="6.5" ry="5" fill="#fffaf1"/><ellipse cx="18" cy="-234" rx="6.5" ry="5" fill="#fffaf1"/><circle cx="-17" cy="-234" r="3.5" fill="#3f3530"/><circle cx="19" cy="-234" r="3.5" fill="#3f3530"/><circle cx="-16" cy="-235" r="1" fill="#fff"/><circle cx="20" cy="-235" r="1" fill="#fff"/></g>
        <path d="M1-229q-3 8-1 10q2 2 5 0" fill="none" stroke="#c38d70" stroke-width="2" stroke-linecap="round"/>
        <g transform="translate(0 -230)"><path class="story-mouth" d="${mouth}" fill="none" stroke="#945c50" stroke-width="3" stroke-linecap="round"/></g>
        ${hairFront}
      </g>
    </g>`;
  }
  function bubble(x, y, color = '#fff6d9', scale = 1) {
    return `<g class="story-bubble" transform="translate(${x} ${y}) scale(${scale})"><path d="M-77-43Q-77-57-62-57H62Q77-57 77-42V17Q77 32 62 32H17L-13 57V32H-61Q-77 32-77 17Z" fill="${color}" stroke="#fff" stroke-width="5"/><circle cx="-28" cy="-10" r="7" fill="#52766d"/><circle cx="0" cy="-10" r="7" fill="#52766d"/><circle cx="28" cy="-10" r="7" fill="#52766d"/></g>`;
  }
  function heart(x, y, s = 1, color = '#f18574') {
    return `<path class="story-heart" transform="translate(${x} ${y}) scale(${s})" d="M0 27C-14 14-42-3-42-24c0-28 36-35 42-7 7-28 42-21 42 7C42-3 14 14 0 27Z" fill="${color}" stroke="#fff7dc" stroke-width="5"/>`;
  }
  function phone(x, y, s = 1, safe = false) {
    return `<g class="story-phone" transform="translate(${x} ${y}) scale(${s})"><rect x="-47" y="-84" width="94" height="168" rx="18" fill="#203c4a" stroke="#f6e6c4" stroke-width="6"/><rect x="-36" y="-67" width="72" height="127" rx="9" fill="${safe ? '#d9f1df' : '#fff0dc'}"/><circle cx="0" cy="72" r="5" fill="#fff"/><path d="M-22-42h39M-22-23h27" stroke="#72948a" stroke-width="6" stroke-linecap="round"/><circle class="phone-ping" cx="20" cy="7" r="15" fill="${safe ? '#78c69a' : '#f08c76'}"/><path d="M15 7h10M20 2v10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  function book(x, y, s = 1, color = '#78a9cf') {
    return `<g class="story-book" transform="translate(${x} ${y}) scale(${s})"><path d="M0-36Q-54-53-95-34V38Q-47 20 0 43Z" fill="#fff8e7" stroke="#456b79" stroke-width="5"/><path d="M0-36Q54-53 95-34V38Q47 20 0 43Z" fill="${color}" stroke="#456b79" stroke-width="5"/><path d="M0-33v72M-72-16h44m-44 18h44m43-18h45m-45 18h45" stroke="#87a7a2" stroke-width="4" stroke-linecap="round"/></g>`;
  }
  function door(x, y, s = 1) {
    return `<g class="story-door" transform="translate(${x} ${y}) scale(${s})"><rect x="-72" y="-164" width="144" height="164" rx="8" fill="#b98158" stroke="#f7dfac" stroke-width="8"/><rect x="-54" y="-145" width="108" height="145" rx="5" fill="#d5a56d"/><circle cx="34" cy="-72" r="7" fill="#ffe49b"/></g>`;
  }
  function shield(x, y, s = 1) {
    return `<g class="story-shield" transform="translate(${x} ${y}) scale(${s})"><path d="M0-80L70-53V-5Q66 54 0 86Q-66 54-70-5V-53Z" fill="#91d8b4" stroke="#fff2cb" stroke-width="8"/><path d="M-30 0l22 23 44-49" fill="none" stroke="#1d6854" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  function clock(x, y, s = 1) {
    return `<g class="story-clock" transform="translate(${x} ${y}) scale(${s})"><circle r="68" fill="#fff7df" stroke="#d3a14f" stroke-width="8"/><path d="M0-51v53l36 19" fill="none" stroke="#4c6259" stroke-width="8" stroke-linecap="round"/><circle r="8" fill="#4c6259"/></g>`;
  }
  function desk(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-91-36H91V-10H-91Z" fill="#d8a769" stroke="#825b36" stroke-width="5"/><path d="M-69-10v74m138-74v74" stroke="#8c6645" stroke-width="9" stroke-linecap="round"/><path d="M-42-50l65 0" stroke="#faf0d4" stroke-width="8" stroke-linecap="round"/></g>`;
  }
  function bus(x, y, s = 1) {
    return `<g class="story-bus" transform="translate(${x} ${y}) scale(${s})"><path d="M-245-75Q-245-112-202-112H194Q240-112 240-70V53H-245Z" fill="#edbf59" stroke="#fff1ce" stroke-width="8"/><path d="M-205-94h93v66h-93zm111 0h93v66h-93zm111 0h72v66h-72z" fill="#c6e7e6" stroke="#6e8989" stroke-width="5"/><path d="M-224-13H218" stroke="#fff1ce" stroke-width="7"/><circle cx="-155" cy="59" r="31" fill="#283d45" stroke="#f6e8c5" stroke-width="8"/><circle cx="151" cy="59" r="31" fill="#283d45" stroke="#f6e8c5" stroke-width="8"/></g>`;
  }
  function rings(x, y) {
    return `<g class="story-rings" transform="translate(${x} ${y})"><circle r="154" fill="rgba(124,191,165,.14)" stroke="#f7d990" stroke-width="8"/><circle r="105" fill="rgba(121,180,196,.16)" stroke="#b6e7d0" stroke-width="7"/><circle r="55" fill="rgba(255,229,163,.24)" stroke="#fff" stroke-width="6"/><circle r="26" fill="#f5d092" stroke="#8d7650" stroke-width="4"/><circle cx="-5" cy="-5" r="3" fill="#443b31"/><circle cx="7" cy="-5" r="3" fill="#443b31"/><path d="M-7 7q7 6 14 0" fill="none" stroke="#8a5b43" stroke-width="3"/></g>`;
  }
  function face(cx, cy, mood = 'smile') {
    const mouths = { smile:'M-13 8Q0 21 13 8', sad:'M-13 15Q0 2 13 15', shy:'M-12 10Q0 17 12 10', surprised:'M0 7a7 9 0 1 0 .1 0', afraid:'M0 7a7 9 0 1 0 .1 0', frown:'M-13 13Q0 6 13 13', angry:'M-13 15Q0 4 13 15', calm:'M-11 11H11' };
    const brows = mood==='angry'||mood==='frown' ? '<path d="M-25-24l15 6m20 0 15-6" fill="none" stroke="#594137" stroke-width="4" stroke-linecap="round"/>' : mood==='afraid'||mood==='sad' ? '<path d="M-25-20l15-6m20 0 15 6" fill="none" stroke="#594137" stroke-width="4" stroke-linecap="round"/>' : '';
    return `<g class="story-face" transform="translate(${cx} ${cy})"><circle r="48" fill="#f6d3b0" stroke="#fff0cf" stroke-width="5"/>${brows}<circle cx="-16" cy="-8" r="4" fill="#49352a"/><circle cx="16" cy="-8" r="4" fill="#49352a"/><path d="${mouths[mood] || mouths.smile}" fill="none" stroke="#8d5440" stroke-width="4" stroke-linecap="round"/></g>`;
  }
  function relationExample() {
    const nodes=[['family','پدر و مادر',640,165],['sibling','خواهر یا برادر',870,275],['kin','خویشاوند',800,445],['friend','دوست',480,445],['teacher','آموزگار',410,275]];
    const lines=nodes.map(([, ,x,y])=>`<path d="M640 330L${x} ${y}"/>`).join('');
    return `<g class="relation-lines" fill="none" stroke="#6ba88d" stroke-width="5" stroke-dasharray="8 10">${lines}</g>${nodes.map(([key,label,x,y])=>`<g class="relation-node relation-${key}" transform="translate(${x} ${y})"><rect x="-91" y="-32" width="182" height="64" rx="20" fill="#fffaf0" stroke="#94bba4" stroke-width="4"/><text x="0" y="9" text-anchor="middle" direction="rtl" font-size="23" font-weight="700" fill="#245949">${label}</text></g>`).join('')}`;
  }
  function reflectionSheet(title, rows) {
    return `<g class="worksheet-card"><rect x="445" y="120" width="575" height="428" rx="24" fill="#fffdf5" stroke="#d7bd86" stroke-width="5"/><text x="740" y="165" text-anchor="middle" direction="rtl" font-size="25" font-weight="700" fill="#275a4d">${title}</text><path d="M475 180h515" stroke="#e1e9dc" stroke-width="3"/>${rows.map((row,i)=>`<g transform="translate(0 ${i*61})"><rect x="475" y="198" width="515" height="51" rx="12" fill="#eff7f0"/><rect x="500" y="211" width="24" height="24" rx="4" fill="#fff" stroke="#7da994" stroke-width="3"/><text x="955" y="232" text-anchor="start" direction="rtl" font-size="21" font-weight="700" fill="#365c50">${row}</text></g>`).join('')}</g>`;
  }
  function panel(body, tint = '#dcefe7') {
    return `<rect class="story-board" x="142" y="70" width="996" height="532" rx="42" fill="${tint}" fill-opacity=".89" stroke="#fff3cf" stroke-width="7"/><path d="M168 548Q450 518 682 551T1114 540" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="5"/>${body}`;
  }
  const girl=(x,y,opts={})=>person(x,y,'#608eab',{gender:'girl',scale:.83,...opts});
  const boy=(x,y,opts={})=>person(x,y,'#5a947b',{scale:.84,...opts});
  const adult=(x,y,opts={})=>person(x,y,'#aa8064',{age:'adult',scale:.8,...opts});
  const label=(x,y,text,color='#fff7e2')=>`<g class="emotion-label"><rect x="${x-155}" y="${y-33}" width="310" height="66" rx="20" fill="${color}" stroke="#d6bf96" stroke-width="4"/><text x="${x}" y="${y+9}" text-anchor="middle" direction="rtl" font-size="25" font-weight="700" fill="#426557" ${text.length>=22?'textLength="280" lengthAdjust="spacingAndGlyphs"':''}>${text}</text></g>`;
  const road=`<path d="M210 478h860v75H210z" fill="#82969a"/><path d="M250 515h780" stroke="#f7edd5" stroke-width="5" stroke-dasharray="55 38"/>`;
  const tv=`<g class="tv-set"><rect x="568" y="235" width="236" height="161" rx="16" fill="#425c63" stroke="#fff0ce" stroke-width="7"/><g class="tv-before"><rect x="584" y="251" width="204" height="127" rx="5" fill="#b8d7d0"/><circle cx="735" cy="280" r="17" fill="#f3d17d"/><path d="M590 370l58-65 47 45 35-30 50 50" fill="#81b39a"/></g><g class="tv-after"><rect x="584" y="251" width="204" height="127" rx="5" fill="#e5c896"/><path d="M600 284h164M600 314h164M600 344h164" stroke="#c79670" stroke-width="12" stroke-linecap="round"/><circle cx="685" cy="314" r="30" fill="#f8e9cc"/><path d="M679 299l21 15-21 15z" fill="#769f94"/></g><path d="M638 410h95m-47-14v14" stroke="#586b69" stroke-width="9" stroke-linecap="round"/></g>`;
  const flower=`<g fill="#efb486" stroke="#fff3df" stroke-width="4"><circle cx="595" cy="332" r="22"/><circle cx="627" cy="332" r="22"/><circle cx="611" cy="307" r="22"/><circle cx="611" cy="351" r="22"/></g><circle cx="611" cy="330" r="13" fill="#e8c663"/><path d="M611 367v126m0-35q-48 0-56-39 43 0 56 27" fill="none" stroke="#6da278" stroke-width="10" stroke-linecap="round"/>`;
  const ball=`<circle cx="640" cy="400" r="60" fill="#fff6de" stroke="#7d9a94" stroke-width="6"/><path d="M640 364l21 15-8 24h-26l-8-24zm-21 15-28-5m36 29-17 25m43-25 17 25m-9-49 28-5" fill="none" stroke="#7d9a94" stroke-width="5"/>`;
  const choice=(base,...revs)=>panel(base+revs.map(([step,html])=>reveal(step,html)).join(''),'#e6eee7');
  const scene={
    s00:()=>choice(reveal(0,boy(640,565,{pose:'wave'}))+reveal(0,face(435,290,'smile'))+reveal(0,face(845,290,'sad')),[2,heart(640,240,.55)],[4,label(640,155,'احساسات ما')]),
    s01:()=>choice(reveal(0,`<g class="moving-truck"><path d="M718 350h205v135H718zM923 395h65v90h-65z" fill="#d5a66c" stroke="#fff0d2" stroke-width="6"/><path d="M936 405h38l8 33h-46z" fill="#b5d7d4"/><circle cx="770" cy="493" r="30" fill="#3c555a"/><circle cx="944" cy="493" r="30" fill="#3c555a"/><rect x="757" y="310" width="62" height="40" fill="#c09369"/><rect x="826" y="300" width="72" height="50" fill="#c09369"/></g>`)+reveal(0,girl(350,565,{mood:'sad',pose:'wave'}))+reveal(0,`<g class="departing-friend">${person(570,565,'#ba8a72',{gender:'girl',scale:.83,mood:'sad',pose:'wave'})}</g>`),[2,label(480,210,'ممکن است دلتنگ شوم')],[3,heart(490,305,.5)]),
    s02:()=>choice(reveal(0,tv)+reveal(0,girl(365,565,{mood:'worried'}))+reveal(0,boy(938,565,{pose:'offer'}))+reveal(0,`<g class="tv-remote" transform="translate(845 458) rotate(-30)"><rect x="-11" y="-28" width="22" height="56" rx="7" fill="#4b6062" stroke="#ecdfc6" stroke-width="3"/><circle cy="-15" r="3" fill="#e6a27c"/><path d="M-5 0h10m-10 9h10" stroke="#e0e6da" stroke-width="3" stroke-linecap="round"/></g>`),[2,label(640,165,'ناراحتی یا عصبانیت')],[4,label(640,475,'آرام دربارهٔ خواسته‌ام حرف می‌زنم','#e2f2e5')]),
    s03:()=>choice(reveal(0,`<g class="startled-child">${girl(475,565,{mood:'surprised'})}</g>`)+reveal(0,`<path d="M240 420h180M800 420h240" stroke="#aebdb4" stroke-width="10"/>`),[1,`<g class="story-spark" fill="#f3c26d"><path d="M830 215l18 36 38-10-20 33 29 25-39 1-8 40-18-35-35 12 18-32-26-23 38-2z"/></g>`],[2,label(650,230,'ترس یا تعجب')],[4,shield(850,430,.45)]),
    s04:()=>choice(reveal(0,girl(460,565,{pose:'offer'}))+reveal(0,adult(825,565,{gender:'girl',pose:'offer'}))+reveal(0,`<g class="class-gift"><rect x="708" y="406" width="68" height="58" rx="5" fill="#e7b87c" stroke="#fff0d3" stroke-width="5"/><path d="M708 420h68m-34-14v58" stroke="#fff1cf" stroke-width="7"/><path d="M742 405q-32-25-32-7 0 13 32 7 32 6 32-7 0-18-32 7" fill="none" stroke="#f6dfab" stroke-width="6" stroke-linecap="round"/></g>`),[2,label(640,185,'شادی از دیده شدن تلاش')],[4,heart(640,285,.45)]),
    s05:()=>choice(reveal(0,boy(640,565,{pose:'think'}))+reveal(0,face(400,300,'smile'))+reveal(0,face(880,300,'sad')),[2,label(400,180,'احساس خوشایند')],[3,label(880,180,'احساس ناخوشایند')]),
    s06:()=>choice(reveal(0,girl(380,565,{pose:'wave'}))+reveal(0,flower)+reveal(0,girl(890,565)),[2,label(650,180,'دیدن دوستان و طبیعت')],[4,heart(790,255,.4)]),
    s07:()=>choice(reveal(0,boy(380,565,{pose:'listen'}))+reveal(0,`<path d="M730 425q94-15 208-8" fill="none" stroke="#8c7659" stroke-width="12" stroke-linecap="round"/><g class="listening-bird"><ellipse cx="838" cy="388" rx="57" ry="37" fill="#75ac96" stroke="#528671" stroke-width="5"/><circle cx="883" cy="371" r="27" fill="#75ac96" stroke="#528671" stroke-width="5"/><path d="M907 370l27 9-27 9" fill="#d6a45b"/><circle cx="890" cy="366" r="4" fill="#304d46"/><path class="bird-wing" d="M820 379q42-16 54 14-24 29-54-14" fill="#a4cdb0" stroke="#528671" stroke-width="4"/><path d="M822 421v16m24-16v16" stroke="#8c7659" stroke-width="5" stroke-linecap="round"/></g><g class="story-wave" fill="none" stroke="#6fae96" stroke-width="7" stroke-linecap="round"><path d="M696 290q-23 22 0 44m-33-61q-36 39 0 78"/></g>`),[2,label(675,190,'صداهای دلنشین برای هر کس متفاوت است')]),
    s08:()=>choice(reveal(0,girl(345,565,{pose:'offer'}))+reveal(0,girl(990,565,{pose:'listen',scale:.70}))+reveal(0,`<g class="drawing-paper"><rect x="572" y="206" width="300" height="240" rx="12" fill="#fff8e9" stroke="#b8a17a" stroke-width="8"/><circle cx="798" cy="255" r="23" fill="#eabc69"/><path class="drawing-line" pathLength="1" d="M600 396 L650 333 L700 379 L752 316 L837 396" fill="none" stroke="#74a88e" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g><g class="drawing-pencil" transform="translate(600 396)"><path d="M0 0l7-35 13 5-12 33-8 8z" fill="#e5ad62" stroke="#9b7852" stroke-width="3" stroke-linejoin="round"/><path d="M0 0l8 3-8 8z" fill="#695b4c"/><path d="M8-30l12 5" stroke="#fff0d5" stroke-width="3"/></g>`),[2,label(700,160,'نقاشی و کارهای دلخواه')]),
    s09:()=>choice(reveal(0,boy(365,565,{pose:'think'}))+reveal(0,`<g class="memory-thought"><circle cx="476" cy="305" r="10" fill="#fff7e6"/><circle cx="520" cy="270" r="16" fill="#fff7e6"/><rect x="565" y="160" width="420" height="295" rx="26" fill="#fff7e6" stroke="#e0cba6" stroke-width="6"/><circle cx="880" cy="220" r="28" fill="#ecca72"/><path d="M585 411q80-85 147-33 90-90 232 33" fill="#9ac7aa"/>${person(698,409,'#7c9db5',{gender:'girl',age:'adult',scale:.43,pose:'comfort'})}${person(840,409,'#c18f6f',{scale:.39,pose:'wave'})}</g>`),[2,label(775,505,'یک خاطرهٔ دلنشین')]),
    s10:()=>choice(reveal(0,girl(380,565,{pose:'think'}))+reveal(0,`<rect x="560" y="168" width="405" height="335" rx="20" fill="#fffdf5" stroke="#d5bd90" stroke-width="6"/><path d="M610 270h300m-300 48h300m-300 48h220" stroke="#b1c9be" stroke-width="6" stroke-linecap="round"/>`),[2,label(755,218,'زمان، مکان و احساس')]),
    s11:()=>choice(reveal(0,adult(320,565,{gender:'girl'}))+reveal(0,boy(540,565,{pose:'offer'}))+reveal(0,adult(950,565))+reveal(0,`<ellipse cx="740" cy="480" rx="170" ry="44" fill="#f5e5c6" stroke="#c6a983" stroke-width="5"/><circle cx="740" cy="465" r="26" fill="#e0b57e"/>`),[2,label(655,185,'کمک متناسب با نیاز خانواده')]),
    s12:()=>choice(reveal(0,girl(350,565,{pose:'offer'}))+reveal(0,adult(860,565,{gender:'girl',pose:'listen'}))+reveal(0,desk(640,510,1.2)),[2,label(640,205,'احترام و همکاری')],[4,heart(640,300,.42)]),
    s13:()=>choice(reveal(0,boy(435,565,{mood:'sad'}))+reveal(0,adult(845,565,{gender:'girl',pose:'comfort'})),[2,label(640,190,'غم احساسی طبیعی است')],[3,bubble(630,300,'#e3f1e5',.65)],[4,heart(640,230,.4)]),
    s14:()=>choice(reveal(0,girl(380,565,{pose:'think',mood:'sad'}))+reveal(0,`<rect x="590" y="180" width="310" height="300" rx="18" fill="#fffdf5" stroke="#d8c397" stroke-width="5"/><path d="M630 258h230m-230 55h230m-230 55h165" stroke="#bdd0c6" stroke-width="6" stroke-linecap="round"/>`),[2,label(745,160,'نوشتن تجربهٔ شخصی')],[3,label(745,455,'خواندن در کلاس اختیاری است','#e2f1e5')]),
    s15:()=>choice(reveal(0,boy(380,565,{mood:'sad'}))+reveal(0,adult(905,565,{gender:'girl',pose:'listen'})),[2,bubble(510,235,'#fff1d1',.7)],[3,label(675,185,'با فرد مورد اعتماد صحبت می‌کنم')],[4,heart(660,330,.48)]),
    s16:()=>choice(reveal(0,girl(370,565,{mood:'worried'}))+reveal(0,`<g><path d="M835 240v260" stroke="#8eaf94" stroke-width="12"/><ellipse cx="835" cy="300" rx="78" ry="67" fill="#dfbd77" stroke="#b49358" stroke-width="6"/><path d="M786 282h98m-108 25h118m-104 25h90" stroke="#a48550" stroke-width="5"/></g>`),[1,`<g class="bee bee-one" transform="translate(714 260)"><ellipse rx="17" ry="11" fill="#e8b850" stroke="#8b754e" stroke-width="3"/><path d="M-5-10v20m10-20v20" stroke="#705b44" stroke-width="4"/><ellipse cx="-5" cy="-13" rx="9" ry="6" fill="#fff" opacity=".8"/><ellipse cx="7" cy="-13" rx="9" ry="6" fill="#fff" opacity=".8"/></g><g class="bee bee-two" transform="translate(965 300)"><ellipse rx="17" ry="11" fill="#e8b850" stroke="#8b754e" stroke-width="3"/><path d="M-5-10v20m10-20v20" stroke="#705b44" stroke-width="4"/><ellipse cx="-5" cy="-13" rx="9" ry="6" fill="#fff" opacity=".8"/><ellipse cx="7" cy="-13" rx="9" ry="6" fill="#fff" opacity=".8"/></g>`],[2,label(650,185,'به لانه دست نمی‌زنیم')],[3,shield(650,360,.48)]),
    s17:()=>choice(reveal(0,`<g class="high-platform"><path d="M512 543V340h234v203z" fill="#cdbba3" stroke="#a59078" stroke-width="7"/><path d="M512 340h234" stroke="#f7ead4" stroke-width="10"/><path d="M535 425h185m-185 40h185" stroke="#b9a88f" stroke-width="4"/></g>`)+reveal(0,boy(315,565,{pose:'wave',scale:.72}))+reveal(0,`<g class="hamid-safe">${person(683,340,'#7797b4',{scale:.67,pose:'listen',mood:'worried',role:'hamid'})}</g>`)+reveal(0,`<g class="height-sign"><circle cx="830" cy="357" r="32" fill="#d98270" stroke="#fff1d6" stroke-width="5"/><path d="M813 357h34" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`),[2,label(870,195,'پریدن از بلندی خطرناک است')],[3,label(865,475,'به کار خطرناک نه می‌گویم','#dff0e3')],[4,shield(905,330,.38)]),
    s18:()=>choice(reveal(0,`<g class="crossing-setting"><rect x="205" y="417" width="870" height="70" fill="#e2dac9"/><rect x="205" y="487" width="870" height="68" fill="#82969a"/><path d="M235 523h810" stroke="#f7edd5" stroke-width="5" stroke-dasharray="55 38"/><path d="M572 488v65m35-65v65m35-65v65m35-65v65" stroke="#fff9e8" stroke-width="15"/><path d="M540 417v70m170-70v70" stroke="#d7cdbb" stroke-width="5"/></g>`)+reveal(0,girl(315,478,{pose:'listen',scale:.76}))+reveal(0,`<g class="traffic-car"><path d="M292 442h118l32 44H265l12-31z" fill="#d99570" stroke="#fff0d4" stroke-width="5"/><path d="M304 446h44v24h-61zm53 0h46l20 24h-66z" fill="#c9e6e0" stroke="#fff0d4" stroke-width="3"/><g class="traffic-wheel wheel-one"><circle cx="300" cy="488" r="19" fill="#3e5358"/><circle cx="300" cy="488" r="8" fill="#d7e1d7"/><path d="M300 480v16m-8-8h16" stroke="#788d88" stroke-width="2"/></g><g class="traffic-wheel wheel-two"><circle cx="410" cy="488" r="19" fill="#3e5358"/><circle cx="410" cy="488" r="8" fill="#d7e1d7"/><path d="M410 480v16m-8-8h16" stroke="#788d88" stroke-width="2"/></g></g>`),[2,label(710,185,'خطر برخورد خودرو یا قطار')],[3,label(710,260,'از گذرگاه امن عبور می‌کنیم','#dff1e4')]),
    s19:()=>choice(reveal(0,girl(350,565,{pose:'listen'}))+reveal(0,adult(850,565,{pose:'offer'})),[2,label(650,200,'با فرد ناشناس همراه نمی‌شویم')],[3,shield(650,340,.48)],[4,label(650,465,'به بزرگ‌تر مورد اعتماد خبر می‌دهیم','#e1f2e4')]),
    s20:()=>choice(reveal(0,boy(420,565,{pose:'think'}))+reveal(0,`<path d="M690 205l110 196H580z" fill="#f1cc78" stroke="#fff3d7" stroke-width="7"/><path d="M690 260v65m0 28v5" stroke="#745d3d" stroke-width="10" stroke-linecap="round"/>`),[2,label(690,465,'ترس به‌جا: هشدار خطر واقعی')],[4,shield(900,290,.4)]),
    s21:()=>choice(reveal(0,girl(400,565,{pose:'listen'}))+reveal(0,boy(870,565,{pose:'talk'})),[2,label(635,210,'احتیاط، ترسو بودن نیست')],[3,heart(640,335,.5)],[4,label(635,470,'احساس دیگران را جدی بگیریم','#e2f1e5')]),
    s22:()=>choice(reveal(0,girl(300,565,{pose:'think'}))+reveal(0,`<rect x="460" y="135" width="550" height="375" rx="22" fill="#fffdf5" stroke="#d6c29b" stroke-width="5"/><path d="M480 210h510M480 280h510M480 350h510M480 420h510M650 210v260M825 210v260" fill="none" stroke="#c3d4c8" stroke-width="4"/><text x="735" y="183" text-anchor="middle" direction="rtl" font-size="25" font-weight="700" fill="#3b6a59">کاربرگهٔ ترس</text><text x="910" y="254" text-anchor="middle" font-size="21" fill="#3b6a59">موضوع</text><text x="738" y="254" text-anchor="middle" font-size="21" fill="#3b6a59">به‌جا؟</text><text x="560" y="254" text-anchor="middle" font-size="21" fill="#3b6a59">میزان</text>`),[2,label(730,550,'تجربهٔ هر فرد متفاوت است')]),
    s23:()=>choice(reveal(0,girl(350,565,{pose:'think'}))+reveal(0,`<circle cx="735" cy="320" r="110" fill="#e4edf0" stroke="#b0c6c7" stroke-width="6"/><path d="M695 312q45-65 84 0v48h-84z" fill="#b8c9ce"/><circle cx="721" cy="316" r="5" fill="#667e82"/><circle cx="750" cy="316" r="5" fill="#667e82"/>`),[2,label(700,175,'آیا خطر واقعی وجود دارد؟')],[3,label(700,485,'با کمک بزرگ‌تر بررسی می‌کنم','#e2f1e5')]),
    s24:()=>choice(reveal(0,`<g class="bedroom"><rect x="490" y="158" width="430" height="329" rx="18" fill="#cad9db" stroke="#f3e9d6" stroke-width="6"/><path d="M510 460h390" stroke="#9aaead" stroke-width="6"/><g class="mystery-shadow"><path d="M570 424q-5-28 11-39-17-25-8-50 8-23 31-26 25 3 31 26 9 25-8 50 16 11 11 39z" fill="#566d76" opacity=".56"/></g><g class="chair-clothes"><path d="M624 465v-86h83v86m-93 0h104m-84-86v-39m62 39v-39" fill="none" stroke="#8a7361" stroke-width="9" stroke-linecap="round"/><path d="M639 340l18-13 10 8 10-8 18 13 13 32-15 6-5-10v44h-42v-44l-5 10-15-6z" fill="#a97d7e" stroke="#f3e5d5" stroke-width="4" stroke-linejoin="round"/></g><path class="light-beam" d="M848 448L615 278l-2 175 235 20z" fill="#fff2ba" opacity=".5"/></g>`)+reveal(0,girl(330,565,{mood:'worried',scale:.78}))+reveal(0,adult(980,565,{gender:'girl',pose:'offer',scale:.76}))+reveal(0,`<g class="torch"><path d="M824 451l47-8 5 27-47 7z" fill="#718d8b" stroke="#fff0d6" stroke-width="4"/><path d="M823 449v30" stroke="#f8e5ad" stroke-width="7" stroke-linecap="round"/></g>`),[2,label(648,205,'با بزرگ‌تر مورد اعتماد مشورت می‌کنم')],[3,label(660,520,'با نور، لباس روی صندلی را می‌بینیم','#e2f1e5')],[4,heart(650,265,.4)]),
    s25:()=>choice(reveal(0,boy(380,565,{pose:'think'}))+reveal(0,adult(920,565,{gender:'girl',pose:'listen'})),[2,label(650,180,'ترس را نام ببر و خطر را بررسی کن')],[3,label(650,265,'با بزرگ‌تر مورد اعتماد مشورت کن','#e2f1e5')],[4,shield(650,405,.48)]),
    s26:()=>choice(reveal(0,girl(390,565,{pose:'wave'}))+reveal(0,boy(875,565,{pose:'wave'}))+reveal(0,heart(640,300,.7)),[2,label(640,185,'شناخت احساس و کمک گرفتن')],[4,shield(640,440,.4)])
  };
  function render(id){const draw=scene[id]||scene.s26;return `<svg class="story-svg" data-scene="${id}" data-step="0" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="presentation" aria-hidden="true">${draw()}</svg>`}
  function setStep(root,index){const svg=root?.querySelector('.story-svg');if(!svg)return;const step=Math.max(0,Math.min(6,Number(index)||0));svg.dataset.step=String(step);svg.querySelectorAll('.story-reveal').forEach(el=>el.classList.toggle('in',Number(el.dataset.enter||0)<=step))}
  function setTime(root,seconds){
    const svg=root?.querySelector('.story-svg');if(!svg)return;
    const t=Math.max(0,Number(seconds)||0);
    const smooth=(a,b)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
    if(svg.dataset.scene==='s01'){
      svg.style.setProperty('--truck-x',`${70*smooth(1,5)}px`);
      svg.style.setProperty('--friend-x',`${45*smooth(1.4,5.2)}px`);
    }
    if(svg.dataset.scene==='s02')svg.style.setProperty('--channel-change',String(smooth(2.0,2.4)));
    if(svg.dataset.scene==='s04')svg.style.setProperty('--gift-x',`${-156*smooth(1.0,4.3)}px`);
    if(svg.dataset.scene==='s07')svg.style.setProperty('--wing-angle',`${Math.sin(t*5)*12}deg`);
    if(svg.dataset.scene==='s08'){
      const progress=smooth(.8,6);
      svg.style.setProperty('--drawing-progress',String(progress));
      const line=svg.querySelector('.drawing-line');
      if(line){const point=line.getPointAtLength(line.getTotalLength()*progress);svg.style.setProperty('--pencil-x',`${point.x-600}px`);svg.style.setProperty('--pencil-y',`${point.y-396}px`)}
    }
    if(svg.dataset.scene==='s09')svg.style.setProperty('--memory-visible',String(smooth(.6,2.8)));
    if(svg.dataset.scene==='s03')svg.style.setProperty('--startle-y',`${-28*(smooth(1,1.35)-smooth(1.35,1.9))}px`);
    if(svg.dataset.scene==='s17')svg.style.setProperty('--hamid-x',`${-32*smooth(3,5.5)}px`);
    if(svg.dataset.scene==='s18'){
      const travel=smooth(.5,7);
      svg.style.setProperty('--car-x',`${390*travel}px`);
      svg.style.setProperty('--wheel-angle',`${travel*720}deg`);
    }
    if(svg.dataset.scene==='s24')svg.style.setProperty('--room-light',String(smooth(2.8,5.5)));
  }
  window.MotaleatStoryboard={render,setStep,setTime,sceneIds:Object.keys(scene)};
})();
