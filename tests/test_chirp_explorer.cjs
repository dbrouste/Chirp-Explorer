const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const script = html.split('<script>\nlet rows=')[1].split('</script>')[0];
new Function('let rows=' + script); // Check syntax of the complete explorer.
const helpers = script.slice(script.indexOf('function n(v)'), script.indexOf('\n', script.indexOf('function n(v)')));
const filters = script.slice(script.indexOf('function harmonicOrder('), script.indexOf('function fillAnalysisFilterSelects('));
const elements = {};
const document = {createElement: () => ({
  append(){}, replaceChildren(){}, setAttribute(){}, querySelectorAll(){return [];},
  addEventListener(type, listener){this[type]=listener;}
})};
const $ = id => elements[id] ??= document.createElement();
const run = new Function('$', 'document', helpers + '\n' + filters + `
  let rows=[], filteredIndices=[], analysisSelection=null;
  function resetPendingSelection(){}
  function invalidateAnalysesAfterFilterChange(){}
  function renderRaw3D(){}
  function renderAnalysisFilter2D(){}
  return {
    load(data){rows=data; initFilters();},
    select(indices){analysisSelection=new Set(indices);},
    analysisIndices
  };
`);
const explorer = run($, document);
explorer.load(['', '0', '79.9', '80', '95'].map((confidence_score,i)=>({
  confidence_score, harmonic_order:i===4?2:1
})));
const input = $('minConfidence');
function set(value){
  input.value=String(value);
  input.valueAsNumber=value;
  input.change({target:input});
}
assert.deepEqual(explorer.analysisIndices(), [0,1,2,3,4]);
set(0);
assert.deepEqual(explorer.analysisIndices(), [1,2,3,4]);
set(80);
assert.deepEqual(explorer.analysisIndices(), [3,4]);
set(100);
assert.deepEqual(explorer.analysisIndices(), []);
$('harmonicOptions').querySelectorAll=()=>[{value:'1'}];
set(80);
assert.deepEqual(explorer.analysisIndices(), [3]);
explorer.select([0,2,3]);
assert.deepEqual(explorer.analysisIndices(), [3]);
$('clearConfidence').click();
assert.deepEqual(explorer.analysisIndices(), [0,2,3]);
explorer.load([{harmonic_order:1}]);
assert.equal($('confidenceFilter').hidden,true);
assert.deepEqual(explorer.analysisIndices(), [0]);

// Run with Papa Parse 5.4.1 on NODE_PATH to exercise the browser CSV parser.
const test = require('node:test');
let parser;
try { parser = require('papaparse'); } catch (error) {
  if(error.code!=='MODULE_NOT_FOUND')throw error;
}
test('multiple exports, missing fields and rejected batches', {skip:!parser}, async ()=>{
  const loader=script.slice(script.indexOf('const csvOrigin='),script.indexOf('async function loadCsv('));
  const {readCsvBatch,csvOrigin}=new Function('$','Papa',loader+';return {readCsvBatch,csvOrigin}')($,parser);
  const file=(name,text)=>({name,text:async()=>text});
  const first=file('old.csv','\uFEFFwav,start_ms\na.wav,1');
  const second=file('new.csv','confidence_score;wav;harmonic_order\n89;b.wav;1\n45;c.wav;2');
  const {data,columns}=await readCsvBatch([first,second]);
  assert.deepEqual(data.map(r=>r.wav),['a.wav','b.wav','c.wav']);
  assert.equal(data[1][csvOrigin],'CSV 2 · new.csv');
  assert.ok(columns.has('start_ms')&&columns.has('confidence_score'));
  const view=run($,document);
  $('harmonicOptions').querySelectorAll=()=>[];
  view.load(data);
  assert.equal($('confidenceFilter').hidden,false);
  assert.equal($('harmonicFilter').hidden,false);
  set(80);
  assert.deepEqual(view.analysisIndices(),[1]);
  await assert.rejects(readCsvBatch([first,file('bad.csv','a,b\n1,2,3')]),/bad.csv/);
  assert.equal((await readCsvBatch(['wav,start_ms\na.wav,1'])).data.length,1);
});
