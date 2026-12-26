const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const game = fs.readFileSync('www/game.js', 'utf8');
const html = fs.readFileSync('www/index.html', 'utf8');

test('every JavaScript DOM lookup exists in the game page', () => {
  const ids = [...game.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map(m => m[1]);
  for (const id of ids) assert.match(html, new RegExp(`id=["']${id}["']`), 'Missing DOM element: ' + id);
});

test('game supports 2, 3 and 4 player seat configurations plus matching CPU modes', () => {
  assert.match(game, /n===2\?\[0,2\]:n===3\?\[0,1,2\]:\[0,1,2,3\]/);
  assert.match(html, /data-count="2"/);
  assert.match(html, /data-count="3"/);
  assert.match(html, /data-count="4"/);
  assert.match(html, /data-cpu-count="2"/);
  assert.match(html, /data-cpu-count="3"/);
  assert.match(html, /2 Seats · 1 CPU/);
  assert.match(html, /3 Seats · 2 CPU/);
  assert.match(html, /4 Seats · 3 CPU/);
  assert.match(game, /data-cpu-count/);
});

test('each player starts with four tokens and all four colors are defined', () => {
  assert.match(game, /Array\.from\(\{length:4\},\(\)=>\(\{pos:-1\}\)\)/);
  assert.match(game, /colors=\['#e84b50','#31a7e8','#f2c94c','#36b66b'\]/);
});

test('tokens require a six to leave base and cannot overshoot home', () => {
  assert.match(game, /p===-1\?dice===6:p\+dice<=57/);
  assert.match(game, /t\.pos===-1\?0:t\.pos\+dice/);
});

test('capture respects safe squares and sends captured tokens to base', () => {
  assert.match(game, /if\(!safe\.includes\(idx\)\)/);
  assert.match(game, /q\.pos=-1/);
  assert.match(game, /safe=\[0,8,13,21,26,34,39,47\]/);
});

test('three consecutive sixes cancel the turn in human and CPU modes', () => {
  assert.match(game, /if\(sixes===3\)/);
  assert.match(game, /if\(sixes===3\)\{say\(names\[players\[turn\]\.seat\]/);
});

test('six, capture and reaching home grant another turn', () => {
  assert.match(game, /dice===6\|\|captured\|\|t\.pos===57/);
});

test('winner is declared only after all four tokens reach home', () => {
  assert.match(game, /tokens\.every\(q=>q\.pos===57\)/);
  assert.match(game, /winTitle/);
});

test('CPU mode and sound controls are wired into the interface', () => {
  assert.match(game, /cpuMove\(\)/);
  assert.match(html, /id="cpu"/);
  assert.match(game, /getElementById\('sound'\)/);
});

test('page loads the game script and contains the board and dice controls', () => {
  assert.match(html, /<script src="game\.js"><\/script>/);
  assert.match(html, /id="board"/);
  assert.match(html, /id="roll"/);
});

test('PWA manifest declares a standalone installable app and icon', () => {
  const manifest = JSON.parse(fs.readFileSync('www/manifest.webmanifest', 'utf8'));
  assert.equal(manifest.name, 'LUDO MASTERS');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some(icon => icon.src === 'icons/icon.svg'));
  assert.match(html, /rel="manifest" href="manifest\.webmanifest"/);
});

test('offline service worker precaches the game shell and cleans old caches', () => {
  const worker = fs.readFileSync('www/sw.js', 'utf8');
  for (const asset of ['./index.html', './game.js', './manifest.webmanifest']) assert.ok(worker.includes(asset));
  assert.match(worker, /caches\.keys\(\)/);
  assert.ok(worker.includes('pathname.match(/\\.(html|js|webmanifest|svg)$/)'), 'static asset cache regex must match file extensions');
  assert.match(html, /serviceWorker\.register\("\.\/sw\.js"\)/);
});

test('app icon is a valid scalable SVG asset', () => {
  const icon = fs.readFileSync('www/icons/icon.svg', 'utf8');
  assert.match(icon, /<svg[^>]+viewBox="0 0 512 512"/);
  assert.match(icon, /LUDO|#f4c65e|#e84b50/);
});

test('each player has an individual dice control and turn-gated activation', () => { for (const seat of [0,1,2,3]) assert.match(html, new RegExp('data-player-roll="'+seat+'"')); assert.match(game, /dieValues\[players\[turn\]\.seat\]=dice/); assert.match(game, /b\.disabled=idx<0\|\|!active\|\|waiting\|\|gameOver\|\|players\[idx\]\.cpu/); });
test('game screen uses the white and blue player-card layout', () => { assert.match(html, /--blue:#2476d3/); assert.match(html, /player-dice-grid/); assert.match(html, /bottom-nav/); assert.match(html, /id="settings"/); });

test('four full-body chibi character assets are assigned to the correct player seats', () => {
  for (const name of ['red','blue','yellow','green']) {
    assert.match(html, new RegExp('src="characters/'+name+'\\.svg"'));
    const art = fs.readFileSync('www/characters/'+name+'.svg', 'utf8');
    assert.match(art, /<svg[^>]+viewBox="0 0 180 220"/);
    assert.match(art, /linearGradient/);
    assert.match(art, /radialGradient/);
    assert.match(art, /<ellipse/);
    assert.match(art, /<path/);
  }
  assert.match(html, /id="playerDiceTop"/);
  assert.match(html, /id="playerDiceBottom"/);
});


test('active player own die animates instead of hidden legacy die', () => {
  assert.match(game, /querySelector\('\.player-card\.active \.player-die'\)/);
  assert.match(html, /\.player-die\.rolling/);
});
test('new game selection is shown on first launch', () => {
  assert.match(game, /start\(4,false,false\);document\.getElementById\('setup'\)\.classList\.remove\('hide'\)/);
});
test('human three-six cancellation refreshes disabled dice state', () => {
  assert.match(game, /waiting=false;rollBtn\.disabled=true;render\(\);setTimeout\(next,850\)/);
});
test('CPU no-legal-move result updates the visible turn status', () => {
  assert.match(game, /rolled '\+dice\+' — no legal move/);
});

test('manifest and browser theme colors match the white-blue game interface', () => {
  const manifest = JSON.parse(fs.readFileSync('www/manifest.webmanifest', 'utf8'));
  assert.equal(manifest.theme_color, '#edf5ff');
  assert.equal(manifest.background_color, '#edf5ff');
  assert.match(html, /name="theme-color" content="#edf5ff"/);
});
test('service worker cache version is bumped for the updated interface', () => {
  const worker = fs.readFileSync('www/sw.js', 'utf8');
  assert.match(worker, /ludo-masters-shell-v9/);
});

test('locked 3D gold logo appears in header, opening screen and app icon', () => { const logo=fs.readFileSync('www/icons/logo.svg','utf8'); const icon=fs.readFileSync('www/icons/icon.svg','utf8'); assert.match(logo,/LUDO/); assert.match(logo,/MASTERS/); assert.match(html,/src="icons\/logo\.svg"/); assert.match(icon,/MASTERS/); assert.match(fs.readFileSync('www/sw.js','utf8'),/icons\/logo\.svg/); });

test('local profile stats, match history and favorite player controls are persisted', () => { assert.match(game,/localStorage\.getItem\(STORE/); assert.match(game,/saved\.history\.unshift/); assert.match(game,/data-favorite-seat/); assert.match(html,/id="navExtra"/); });

test('sound volume control is persisted and applied to sound effects', () => { assert.match(html,/id="volume"/); assert.match(game,/saved\.volume=Number\(e\.target\.value\)/); assert.ok(game.includes('Math.min(100,Number(saved.volume)||0))/100')); });


test('all four character assets are separate full-body SVG illustrations', () => {
  for (const name of ['red','blue','yellow','green']) {
    const art = fs.readFileSync('www/characters/'+name+'.svg', 'utf8');
    assert.match(art, /viewBox="0 0 180 220"/);
    assert.match(art, /linearGradient/);
    assert.match(art, /radialGradient/);
  }
});
