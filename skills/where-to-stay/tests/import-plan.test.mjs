import {test} from 'node:test';
import assert from 'node:assert/strict';
import {extract} from '../scripts/import-plan.mjs';

test('keeps transfer days and price bands without inventing rates or bookings', () => {
  const result = extract({
    days: [{city:'Kyoto', stops:[{name:'Station',lat:0,lon:0}],timeline:[{t:'10:00',what:'Museum'}]},
      {city:'Kyoto → Osaka',stops:[]}],
    hotels:[{base:'Kyoto',options:[{name:'A',band:'¥10–15k',link:'private'}]}],
    legs:[{from:'KIX',to:'Kyoto',booking:'private'}]
  });
  assert.equal(result.days.length,2);
  assert.equal(result.days[0].stops[0].lng,0);
  assert.equal(result.days[0].schedule[0].time,'10:00');
  assert.deepEqual(result.stays[0].candidates,[{name:'A',quotedBand:'¥10–15k'}]);
  assert.equal(result.transfers[0].from,'KIX');
  assert(!JSON.stringify(result).includes('private'));
});
test('omits invalid coordinates and accepts a missing shortlist', () => {
  const r=extract({days:[{city:'Osaka',stops:[{query:'Namba',lat:99,lon:135}]}]});
  assert.deepEqual(r.stays,[]);
  assert.deepEqual(r.days[0].stops,[{name:'Namba',query:'Namba'}]);
});
test('rejects unrelated files', () => {
  for(const bad of [{}, {days:[]}, {days:[{}]}, {days:[{city:'X',stops:'Y'}]}]) assert.throws(()=>extract(bad));
});
