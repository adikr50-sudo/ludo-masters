(()=>{'use strict';
const svg=document.getElementById('board'),rollBtn=document.getElementById('roll'),status=document.getElementById('status'),playersEl=document.getElementById('players'),colors=['#e84b50','#31a7e8','#f2c94c','#36b66b'],names=['Red','Blue','Yellow','Green'],starts=[39,0,13,26],safe=[0,8,13,21,26,34,39,47],NS='http://www.w3.org/2000/svg';
const route=[[7,1],[7,2],[7,3],[7,4],[7,5],[6,6],[5,6],[4,6],[3,6],[2,6],[1,6],[0,7],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,7],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0],[6,1],[6,2],[6,3]];
let players=[],turn=0,dice=0,waiting=false,gameOver=false,sound=true,sixes=0;
const dieValues=[0,0,0,0],faces=['⚄','⚀','⚁','⚂','⚃','⚄','⚅'];
function dieSvg(value){
 const pipSets={0:[[50,50],[30,30],[70,70],[30,70],[70,30]],1:[[50,50]],2:[[30,30],[70,70]],3:[[30,30],[50,50],[70,70]],4:[[30,30],[70,30],[30,70],[70,70]],5:[[30,30],[70,30],[50,50],[30,70],[70,70]],6:[[30,28],[70,28],[30,50],[70,50],[30,72],[70,72]]};
 const pips=pipSets[value]||pipSets[5];
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="dieFace" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".65" stop-color="#edf5ff"/><stop offset="1" stop-color="#c7dcf5"/></linearGradient><linearGradient id="dieSide" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b7d0ef"/><stop offset="1" stop-color="#7ea7d5"/></linearGradient></defs><path d="M18 16L79 9Q88 8 89 18L95 76Q96 84 87 87L28 96Q18 97 16 87L8 29Q7 20 18 16Z" fill="#7898c1" opacity=".28"/><path d="M17 14L76 7Q86 6 87 16L94 74Q95 83 85 85L27 93Q17 95 15 84L7 27Q6 17 17 14Z" fill="url(#dieSide)" stroke="#7096c2" stroke-width="3"/><path d="M17 14L76 7Q86 6 87 16L93 69L25 78L7 27Q6 17 17 14Z" fill="url(#dieFace)" stroke="#fff" stroke-width="3"/><path d="M25 78L93 69L94 74Q95 83 85 85L27 93Q17 95 15 84L14 79Z" fill="#b8d0eb" opacity=".7"/>'+pips.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="6.8" fill="#174c86"/><circle cx="'+(x-1.5)+'" cy="'+(y-2)+'" r="2" fill="#8ec4ff" opacity=".7"/>').join('')+'</svg>';
}
const STORE='ludo-masters-local-v1';
let saved={games:0,wins:0,history:[],favorites:[],volume:65};
try{saved={...saved,...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch(e){}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(saved))}catch(e){}}
function recordWin(seat){saved.wins++;saved.history.unshift({winner:names[seat],when:new Date().toLocaleString(),mode:players.some(p=>p.cpu)?'CPU':'Local'});saved.history=saved.history.slice(0,12);persist()}
function el(tag,a={},p=svg){let n=document.createElementNS(NS,tag);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,v));p.appendChild(n);return n}
function cell(x,y,w=1,h=1,fill,stroke='#c8ced6'){el('rect',{x:x*40+1,y:y*40+1,width:w*40-2,height:h*40-2,rx:3,fill,stroke,'stroke-width':1.4})}
function centre(x,y){return [x*40+20,y*40+20]}
function tokenPos(pi,t,ti){if(t.pos===-1){let b=[[2.35,2.35],[3.65,2.35],[2.35,3.65],[3.65,3.65]][ti],s=[[9,0],[0,0],[0,9],[9,9]][pi];return[s[0]+b[0],s[1]+b[1]]}if(t.pos>=57){let h=[[8,7],[7,6],[6,7],[7,8]][pi];return[h[0]+(ti%2-.5)*.24,h[1]+(Math.floor(ti/2)-.5)*.24]}if(t.pos>=51){let k=t.pos-50;return pi===0?[14-k,7]:pi===1?[7,k]:pi===2?[k,7]:[7,14-k]}return route[(starts[pi]+t.pos)%52]}
function draw(){
svg.innerHTML='';
const defs=el('defs',{});
colors.forEach((c,i)=>{const g=el('linearGradient',{id:'home'+i,x1:'0',y1:'0',x2:'1',y2:'1'},defs);el('stop',{offset:'0%','stop-color':c,'stop-opacity':'1'},g);el('stop',{offset:'100%','stop-color':c,'stop-opacity':'.68'},g);const t=el('radialGradient',{id:'token'+i,cx:'30%',cy:'22%',r:'78%'},defs);el('stop',{offset:'0%','stop-color':'#ffffff'},t);el('stop',{offset:'22%','stop-color':c},t);el('stop',{offset:'100%','stop-color':c},t)});
const shadow=el('filter',{id:'tokenShadow',x:'-40%',y:'-40%',width:'180%',height:'190%'},defs);el('feGaussianBlur',{stdDeviation:'2'},shadow);
cell(0,0,15,15,'#f7faff');
let homes=[[9,0],[0,0],[0,9],[9,9]];
homes.forEach(([x,y],i)=>{cell(x,y,6,6,'url(#home'+i+')');cell(x+1,y+1,4,4,'#ffffff')});
route.forEach((p,i)=>cell(p[0],p[1],1,1,safe.includes(i)?'#f7df9c':'#fff'));
for(let p=0;p<4;p++)for(let step=1;step<=6;step++){
 let x=p===0?14-step:p===1?7:p===2?step:7;
 let y=p===0?7:p===1?step:p===2?7:14-step;
 cell(x,y,1,1,colors[p],'#fff');
}
[[300,65,'↓',colors[1]],[535,300,'←',colors[0]],[300,535,'↑',colors[3]],[65,300,'→',colors[2]]].forEach(([x,y,glyph,color])=>{const arrow=el('text',{x,y,'text-anchor':'middle','dominant-baseline':'middle','font-size':27,'font-weight':1000,fill:color,stroke:'#fff','stroke-width':2.5,'paint-order':'stroke'});arrow.textContent=glyph});
el('polygon',{points:'240,240 360,240 300,300',fill:colors[1]});
el('polygon',{points:'360,240 360,360 300,300',fill:colors[0]});
el('polygon',{points:'360,360 240,360 300,300',fill:colors[3]});
el('polygon',{points:'240,360 240,240 300,300',fill:colors[2]});
let pieces=[];
players.forEach((pl,pi)=>pl.tokens.forEach((t,ti)=>{
 let seat=pl.seat,pos=tokenPos(seat,t,ti);
 let key=t.pos===-1?'base-'+pi+'-'+ti:pos.map(v=>Math.round(v*100)).join(':');
 pieces.push({pl,pi,ti,t,pos,key});
}));
let groups=new Map();
pieces.forEach(piece=>{if(!groups.has(piece.key))groups.set(piece.key,[]);groups.get(piece.key).push(piece)});
pieces.forEach(piece=>{
 let {pi,ti,t,pos,key}=piece,seat=piece.pl.seat,[x,y]=centre(...pos);
 let group=groups.get(key),slot=group.indexOf(piece);
 if(t.pos!==-1&&group.length>1){
  let offsets=[[ -7,-7],[7,-7],[-7,7],[7,7],[0,-10],[10,0],[0,10],[-10,0]];
  let off=offsets[slot%offsets.length];x+=off[0];y+=off[1];
 }
 let g=el('g',{style:'cursor:pointer'});
 el('circle',{cx:x,cy:y+1,r:13.5,fill:'#0003'},g);
 el('circle',{cx:x,cy:y-1,r:11.5,fill:'url(#token'+seat+')',stroke:'#fff','stroke-width':2.8},g);
 el('path',{d:'M '+(x-5)+' '+(y-6)+' Q '+x+' '+(y-12)+' '+(x+5)+' '+(y-6),fill:'none',stroke:'#fff9','stroke-width':2,'stroke-linecap':'round'},g);
 el('text',{x,y:y+4,'text-anchor':'middle','font-size':9,'font-weight':900,fill:seat===2?'#493300':'#fff'},g).textContent=String(ti+1);
 if(waiting&&pi===turn&&canMove(pi,ti))el('circle',{cx:x,cy:y-1,r:17,fill:'none',stroke:'#f5d47b','stroke-width':3.5,'stroke-dasharray':'4 3'},g);
 g.addEventListener('click',()=>move(pi,ti));
});
}
function render(){playersEl.innerHTML='';players.forEach((p,i)=>{let d=document.createElement('span');d.className='player'+(i===turn?' active':'');d.innerHTML='<i class="dot" style="--c:'+colors[p.seat]+'"></i>'+names[p.seat]+' '+p.tokens.filter(t=>t.pos===57).length+'/4'+(p.cpu?' 🤖':'');playersEl.appendChild(d)});document.querySelectorAll('.player-card').forEach(card=>{let seat=+card.dataset.seat,idx=players.findIndex(p=>p.seat===seat),active=idx===turn;card.classList.toggle('inactive',idx<0);card.classList.toggle('active',active);let b=card.querySelector('button');b.innerHTML=dieSvg(dieValues[seat]||5);b.disabled=idx<0||!active||waiting||gameOver||players[idx].cpu;b.classList.toggle('active-turn',active);let score=document.getElementById('score-'+seat);if(score)score.textContent=idx<0?'Not playing':players[idx].tokens.filter(t=>t.pos===57).length+'/4 home'})}
function say(s){status.textContent=s;render()}
function animateDice(){const activeDie=document.querySelector('.player-card.active .player-die');if(!activeDie)return;activeDie.classList.remove('rolling');void activeDie.offsetWidth;activeDie.classList.add('rolling');setTimeout(()=>activeDie.classList.remove('rolling'),520)}
function start(n,cpu,countMatch=true){if(countMatch){saved.games++;persist()}const seats=n===2?[0,2]:n===3?[0,1,2]:[0,1,2,3];players=seats.map((seat,i)=>({seat,cpu:cpu&&i>0,tokens:Array.from({length:4},()=>({pos:-1}))}));turn=0;dice=0;waiting=false;gameOver=false;sixes=0;dieValues.fill(0);document.getElementById('setup').classList.add('hide');document.getElementById('winner').classList.add('hide');document.getElementById('modeTag').textContent=cpu?'VS CPU':'LOCAL GAME';rollBtn.disabled=false;draw();say(names[players[turn].seat]+"'s turn — roll the dice")}
function canMove(pi,ti){let p=players[pi].tokens[ti].pos;return p<57&&(p===-1?dice===6:p+dice<=57)}
function next(){if(gameOver)return;turn=(turn+1)%players.length;dice=0;waiting=false;sixes=0;rollBtn.textContent='⚄';rollBtn.disabled=false;document.getElementById('hint').disabled=true;draw();say(names[players[turn].seat]+"'s turn");cpuMove()}
function roll(){if(waiting||gameOver||players[turn].cpu)return;dice=1+Math.floor(Math.random()*6);dieValues[players[turn].seat]=dice;animateDice();waiting=true;if(dice===6)sixes++;else sixes=0;if(sixes===3){say(names[players[turn].seat]+" rolled three sixes — turn cancelled");waiting=false;rollBtn.disabled=true;render();setTimeout(next,850);return}rollBtn.textContent=['⚀','⚁','⚂','⚃','⚄','⚅'][dice-1];let opts=players[turn].tokens.map((t,i)=>canMove(turn,i)?i:-1).filter(i=>i>=0);draw();if(!opts.length){say(names[players[turn].seat]+" rolled "+dice+" — no legal move");waiting=false;if(dice===6){say(names[players[turn].seat]+" gets another roll");rollBtn.disabled=false;rollBtn.textContent='⚄';render()}else{rollBtn.disabled=true;setTimeout(next,850)}}else{say(names[players[turn].seat]+" rolled "+dice+" — choose a glowing token");document.getElementById('hint').disabled=false}}
function move(pi,ti){if(pi!==turn||!waiting||!canMove(pi,ti))return;let t=players[pi].tokens[ti];t.pos=t.pos===-1?0:t.pos+dice;let captured=0;if(t.pos<51){let idx=(starts[players[pi].seat]+t.pos)%52;if(!safe.includes(idx))players.forEach((pl,pj)=>{if(pj!==pi)pl.tokens.forEach(q=>{if(q.pos>=0&&q.pos<51&&(starts[pl.seat]+q.pos)%52===idx){q.pos=-1;captured++}})})}waiting=false;document.getElementById('hint').disabled=true;beep();if(players[pi].tokens.every(q=>q.pos===57)){gameOver=true;recordWin(players[pi].seat);draw();document.getElementById('winTitle').textContent=names[players[pi].seat]+' wins!';document.getElementById('winner').classList.remove('hide');return}draw();if(dice===6||captured||t.pos===57){dice=0;rollBtn.textContent='⚄';rollBtn.disabled=false;say(names[players[pi].seat]+' plays again'+(captured?' — capture!':t.pos===57?' — home!':''));setTimeout(cpuMove,500)}else{rollBtn.disabled=true;say('Token moved — next player');setTimeout(next,650)}}
function cpuMove(){if(gameOver||!players[turn]?.cpu||waiting)return;setTimeout(()=>{if(gameOver||!players[turn]?.cpu)return;dice=1+Math.floor(Math.random()*6);dieValues[players[turn].seat]=dice;animateDice();rollBtn.textContent=['⚀','⚁','⚂','⚃','⚄','⚅'][dice-1];sixes=dice===6?sixes+1:0;if(sixes===3){say(names[players[turn].seat]+' rolled three sixes — turn cancelled');setTimeout(next,850);return}waiting=true;let opts=players[turn].tokens.map((t,i)=>canMove(turn,i)?i:-1).filter(i=>i>=0);if(!opts.length){waiting=false;say(names[players[turn].seat]+' rolled '+dice+' — no legal move');if(dice===6){say('CPU gets another roll');setTimeout(cpuMove,500)}else setTimeout(next,600);return}let chosen=opts.map(i=>{let t=players[turn].tokens[i],nextPos=t.pos===-1?0:t.pos+dice,score=t.pos===-1?30:nextPos>=57?160:nextPos>=51?95:nextPos;let landing=nextPos<51?(starts[players[turn].seat]+nextPos)%52:-1;if(landing>=0&&!safe.includes(landing)){let enemies=players.flatMap((pl,pj)=>pj===turn?[]:pl.tokens.filter(q=>q.pos>=0&&q.pos<51&&(starts[pl.seat]+q.pos)%52===landing));if(enemies.length)score+=120+enemies.length*15}if(landing>=0&&safe.includes(landing))score+=12;if(nextPos>=51)score+=18;return{i,score}}).sort((a,b)=>b.score-a.score)[0].i;draw();say(names[players[turn].seat]+' rolled '+dice);setTimeout(()=>move(turn,chosen),650)},650)}
function beep(){if(!sound)return;try{let c=new(window.AudioContext||window.webkitAudioContext)(),o=c.createOscillator(),g=c.createGain();o.frequency.value=520;g.gain.setValueAtTime(.04*(Math.max(0,Math.min(100,Number(saved.volume)||0))/100),c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.09);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.09)}catch(e){}}
document.getElementById('hint').onclick=()=>{if(!waiting)return;let legal=players[turn].tokens.map((t,i)=>canMove(turn,i)?i+1:null).filter(Boolean);say(legal.length?'Legal tokens: '+legal.join(', ')+'. Tap a glowing token.':'No legal move.');};
rollBtn.onclick=roll;document.querySelectorAll('[data-player-roll]').forEach(b=>b.addEventListener('click',()=>{const idx=players.findIndex(p=>p.seat===+b.dataset.playerRoll);if(idx===turn)roll()}));document.getElementById('newGame').onclick=()=>document.getElementById('setup').classList.remove('hide');document.querySelectorAll('[data-count]').forEach(b=>b.onclick=()=>start(+b.dataset.count,false));document.querySelectorAll('[data-cpu-count]').forEach(b=>b.onclick=()=>start(+b.dataset.cpuCount,true));document.getElementById('cpu').onclick=()=>start(4,true);document.getElementById('again').onclick=()=>{document.getElementById('winner').classList.add('hide');document.getElementById('setup').classList.remove('hide')};function syncSound(){document.getElementById('sound').textContent=sound?'🔊 Sound On':'🔇 Sound Off';document.getElementById('topSound').textContent=sound?'🔊':'🔇';document.getElementById('settingsSound').textContent=sound?'🔊 Sound: On':'🔇 Sound: Off';const slider=document.getElementById('volume');slider.value=String(saved.volume);document.getElementById('volumeValue').textContent=saved.volume+'%'}
function toggleSound(){sound=!sound;syncSound()}
document.getElementById('sound').onclick=toggleSound;
document.getElementById('topSound').onclick=toggleSound;
document.getElementById('settings').onclick=()=>document.getElementById('settingsPanel').classList.remove('hide');
document.getElementById('settingsSound').onclick=toggleSound;
document.getElementById('volume').addEventListener('input',e=>{saved.volume=Number(e.target.value);document.getElementById('volumeValue').textContent=saved.volume+'%';persist()});
document.getElementById('closeSettings').onclick=()=>document.getElementById('settingsPanel').classList.add('hide');
document.getElementById('closeNav').onclick=()=>document.getElementById('navPanel').classList.add('hide');
document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('[data-nav]').forEach(x=>x.classList.toggle('active',x===b));
 const tab=b.dataset.nav,done=players.reduce((n,p)=>n+p.tokens.filter(t=>t.pos===57).length,0),total=players.length*4;
 const descriptions={
  Home:'Your live Ludo board is ready. Roll your colour dice and move your tokens.',
  Analysis:'Live game analysis: '+done+' of '+total+' tokens have reached home. Current turn: '+(players[turn]?names[players[turn].seat]:'—')+'.',
  Results:gameOver?'Game finished. '+(document.getElementById('winTitle').textContent)+'':'No winner yet. '+done+' tokens have reached home in this match.',
  Favorites:'Favourite players can be selected here in a future profile update. Your current match remains saved on this screen.',
  Profile:'Local player profile · '+players.length+' active seats · '+(players.some(p=>p.cpu)?'CPU match':'Pass-and-play match')+'.'
 };
 if(tab==='Home'){document.getElementById('navPanel').classList.add('hide');return}
 document.getElementById('navTitle').textContent=tab;
 document.getElementById('navDescription').textContent=descriptions[tab];
 const extra=document.getElementById('navExtra');
 if(tab==='Favorites'){
  extra.innerHTML=names.map((name,seat)=>'<button class="btn favorite-toggle" data-favorite-seat="'+seat+'">'+(saved.favorites.includes(seat)?'★':'☆')+' '+name+' player</button>').join('');
 }else if(tab==='Results'){
  extra.innerHTML=saved.history.length?saved.history.map(item=>'<div class="history-row"><strong>'+item.winner+' won</strong><small>'+item.mode+' · '+item.when+'</small></div>').join(''):'<p class="hint">No completed matches yet.</p>';
 }else if(tab==='Analysis'){
  extra.innerHTML='<div class="stats-grid"><div><strong>'+saved.games+'</strong><small>Matches started</small></div><div><strong>'+saved.wins+'</strong><small>Wins recorded</small></div><div><strong>'+done+'</strong><small>Tokens home now</small></div></div>';
 }else if(tab==='Profile'){
  extra.innerHTML='<div class="history-row"><strong>Local profile</strong><small>Saved on this device · '+saved.games+' matches · '+saved.wins+' wins</small></div>';
 }else extra.innerHTML='';
 document.getElementById('navPanel').classList.remove('hide');
}));
document.getElementById('navExtra').addEventListener('click',e=>{const b=e.target.closest('[data-favorite-seat]');if(!b)return;const seat=+b.dataset.favoriteSeat;saved.favorites=saved.favorites.includes(seat)?saved.favorites.filter(x=>x!==seat):[...saved.favorites,seat];persist();b.textContent=(saved.favorites.includes(seat)?'★':'☆')+' '+names[seat]+' player';});
syncSound();start(4,false,false);document.getElementById('setup').classList.remove('hide');
})();