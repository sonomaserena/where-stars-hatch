import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read = path => readFileSync('dist/'+path,'utf8');
const home = read('index.html');
test('directory is lightweight and names no restricted work awaiting review', () => {
  assert.equal(home.match(/<details /g).length,5);
  assert.match(home,/Nothing waiting for review/);
  assert.doesNotMatch(home, /<canvas|<script src|b\.js|\.glb|\.bin|pbr\/|webgl/i);
  assert.ok(readFileSync('dist/title.jpg').length < 120000);
});
test('directory and archive resolve to real stages with Back navigation', () => {
  const stage = read('stage.html');
  const views = JSON.parse(stage.match(/const views = (.*)/)[1]);
  assert.equal(Object.keys(views).length,8);
  for (const key of Object.keys(views)) assert.ok(home.includes('stage?view='+key+'"'));
  for (const [,path] of home.matchAll(/href="([^"]+)"/g)) {
    if (path.startsWith('stage?view=')) assert.ok(views[path.split('=')[1]]);
    else assert.ok(existsSync('dist/'+path+'index.html'));
  }
  assert.match(stage,/href="\.\/">‹ Back/);
  assert.doesNotMatch(home.split('id="archive"')[1].split('</details>')[0],/Test model|study|comparison<\/small>/);
});
test('restricted projections stay under the Characters gate', () => {
  const groups = JSON.parse(read('characters/list.json'));
  for (const {id,name,status} of JSON.parse(readFileSync('characters/catalog.json'))) {
    assert.ok(!home.includes(name) && !home.includes(id+'/'));
    assert.equal(groups.review.includes('characters/'+id+'/'),status==='Ready for review');
    assert.ok(groups.people.includes('characters/'+id+'/'));
    assert.equal(groups.archive.includes(name),status==='Accepted');
  }
});
