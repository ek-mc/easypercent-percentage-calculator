// Run the actual shipped inline script, not a copied implementation.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(process.env.APP_HTML || path.join(__dirname, '../index.html'), 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
assert.equal(scripts.length, 1, 'expected actual inline app script');
function fixture(clipboardFails=false) {
 const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 const inputs = new Set([...html.matchAll(/<input[^>]*\bid="([^"]+)"/g)].map(m=>m[1]));
 const nodes = Object.fromEntries(ids.map(id=>[id,{value:'',innerHTML:'',innerText:'',textContent:'',events:{},addEventListener(e,fn){this.events[e]=fn;}}]));
 const buttons = [...html.matchAll(/data-copy-target="([^"]+)"/g)].map(m=>({dataset:{copyTarget:m[1]},textContent:'Copy result',events:{},addEventListener(e,fn){this.events[e]=fn;}}));
 const writes=[], timers=[];
 const context = vm.createContext({document:{getElementById:id=>nodes[id],querySelectorAll:s=>s==='input'?[...inputs].map(id=>nodes[id]):buttons}, navigator:{clipboard:{writeText:async text=>{if(clipboardFails)throw Error('denied');writes.push(text);}}}, setTimeout:fn=>timers.push(fn)});
 new vm.Script(scripts[0],{filename:'index.html:inline'}).runInContext(context,{timeout:1000});
 return {nodes,buttons,writes,timers,fill(values){for(const [id,value] of Object.entries(values))nodes[id].value=String(value);nodes[Object.keys(values)[0]].events.input();}, output(id){return nodes[id].innerHTML.replace(/<[^>]*>/g,'');}};
}
test('all inputs and copy controls are wired, empty values are not zero',()=>{const f=fixture();assert.equal(Object.keys(f.nodes).filter(id=>id.includes('_')&&!id.endsWith('_out')).length,8);assert.equal(f.buttons.length,4);for(const id of ['a_out','b_out','c_out','d_out'])assert.match(f.output(id),/—/);assert.match(f.nodes.year.textContent.toString(),/^\d{4}$/);});
test('percent-of: decimals, negative and zero values',()=>{const f=fixture();f.fill({a_pct:12.5,a_base:240});assert.equal(f.output('a_out'),'Result: 30');f.fill({a_pct:-20,a_base:150});assert.equal(f.output('a_out'),'Result: -30');f.fill({a_pct:0});assert.equal(f.output('a_out'),'Result: 0');});
test('part/whole percent rejects zero and empty denominators',()=>{const f=fixture();f.fill({b_part:25,b_whole:200});assert.equal(f.output('b_out'),'Result: 12.5%');f.fill({b_whole:0});assert.equal(f.output('b_out'),'Result: —%');f.fill({b_whole:''});assert.equal(f.output('b_out'),'Result: —%');});
test('increase/decrease preserves sign and handles zero baseline',()=>{const f=fixture();f.fill({c_old:80,c_new:100});assert.equal(f.output('c_out'),'Change: 20 (25%)');f.fill({c_old:100,c_new:80});assert.equal(f.output('c_out'),'Change: -20 (-20%)');f.fill({c_old:0,c_new:10});assert.equal(f.output('c_out'),'Change: 10 (—%)');});
test('add/subtract percentages and negative percentage inversion',()=>{const f=fixture();f.fill({d_base:200,d_pct:15});assert.equal(f.output('d_out'),'+%: 230 | -%: 170');f.fill({d_pct:-15});assert.equal(f.output('d_out'),'+%: 170 | -%: 230');});
test('clearing input and non-finite arithmetic never render NaN/Infinity',()=>{const f=fixture();f.fill({a_pct:20,a_base:100});f.fill({a_base:''});assert.equal(f.output('a_out'),'Result: —');f.fill({a_pct:'1e309',a_base:10});assert.equal(f.output('a_out'),'Result: —');f.fill({d_base:'1e308',d_pct:'1e308'});assert.doesNotMatch(f.output('d_out'),/NaN|Infinity/);});
test('copy success copies rendered text and restores button',async()=>{const f=fixture();f.nodes.a_out.innerText='Result: 30';await f.buttons[0].events.click();assert.deepEqual(f.writes,['Result: 30']);assert.equal(f.buttons[0].textContent,'Copied!');f.timers[0]();assert.equal(f.buttons[0].textContent,'Copy result');});
test('clipboard denial is handled without losing results',async()=>{const f=fixture(true);f.nodes.a_out.innerText='Result: 30';await f.buttons[0].events.click();assert.equal(f.buttons[0].textContent,'Copy failed');assert.equal(f.nodes.a_out.innerText,'Result: 30');f.timers[0]();assert.equal(f.buttons[0].textContent,'Copy result');});
test('static deliverable keeps canonical/local assets and all expected calculators',()=>{assert.match(html,/<link rel="canonical" href="https:\/\/easypercent\.eu\/"/);for(const id of ['a_out','b_out','c_out','d_out'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);for(const rel of ['favicon.svg','assets/screenshot.jpg','robots.txt','sitemap.xml'])assert.ok(fs.statSync(path.join(__dirname,'..',rel)).isFile());});
