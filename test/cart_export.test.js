const assert = require('node:assert/strict');
require('../web/cart_export.js');
const original = {
  field_100: '100 1# $a العبادي، أحمد عبد الزهرة محمد، $e مؤلف.',
  field_245: '245 10 $a كتاب القيادة',
  field_041: '041 ## $a ara',
  field_650: ['650 #4 $a الإدارة', '650 #4 $a القيادة'],
  field_700: ['700 1# $a Doe, John, $e supervisor.'],
  custom_fields: [{tag:'640', indicators:'##', value:'$a Msc'}]
};
const exportAs = (format,natural=true,r=original) => catalibExport(JSON.stringify([r]),format,natural);
const mrk = exportAs('mrk');
assert.ok(mrk.includes('=100  0\\$aأحمد عبد الزهرة محمد العبادي،$eمؤلف.'));
assert.ok(mrk.includes('=700  1\\$aDoe, John,$esupervisor.'));
assert.ok(mrk.includes('=640  \\\\$aMsc'));
assert.equal(mrk.match(/=650/g).length,2);
assert.deepEqual(JSON.parse(exportAs('xlsx',false)).records,[original]);
for (const [a,b] of [
  ['100 1# $a Doe, Jane.', '100 0# $a Jane Doe.'],
  ['100 0# $a Jane Doe.', '100 0# $a Jane Doe.'],
  ['100 1# $a Doe, John, Jr.', '100 1# $a Doe, John, Jr.'],
  ['100 1# $a Doe, Jane, $d 1970-', '100 0# $a Jane Doe, $d 1970-']
]) assert.equal(JSON.parse(exportAs('xlsx',true,{field_100:a})).records[0].field_100,b);
assert.throws(()=>exportAs('mrk',true,{}),/245/);
const bytes = Buffer.from(exportAs('mrc'));
const base = +bytes.toString('ascii',12,17);
assert.equal(+bytes.toString('ascii',0,5),bytes.length);
assert.equal(bytes.at(-1),29);
let position=base;
for(let j=24;j<base-1;j+=12){
  const dir=bytes.toString('ascii',j,j+12);
  assert.equal(base+Number(dir.slice(7)),position);
  position+=Number(dir.slice(3,7));
  assert.equal(bytes[position-1],30);
  if(dir.startsWith('008')) assert.equal(Number(dir.slice(3,7)),41);
}
assert.equal(position,bytes.length-1);
