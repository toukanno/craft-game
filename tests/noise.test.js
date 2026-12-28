import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SimplexNoise } from '../src/noise.js';

function sample(noise, count = 500) {
  const values = [];
  for (let i = 0; i < count; i++) values.push(noise.noise2D(i * 0.137, i * 0.071));
  return values;
}

function isPermutation(noise) {
  return new Set(noise.perm.slice(0, 256)).size === 256;
}

test('同じシードなら同じ値を返す', () => {
  assert.deepEqual(sample(new SimplexNoise(12345)), sample(new SimplexNoise(12345)));
});

test('シードが違えば地形も変わる', () => {
  assert.notDeepEqual(sample(new SimplexNoise(1)), sample(new SimplexNoise(2)));
});

test('整数シードの置換テーブルは 0〜255 の並べ替えになる', () => {
  for (const seed of [1, 42, 12345, 65535, 65535 + 9001]) {
    assert.ok(isPermutation(new SimplexNoise(seed)), `seed ${seed}`);
  }
});

test('小数シードでも置換テーブルが潰れない', () => {
  assert.ok(isPermutation(new SimplexNoise(12345.678)));
});

test('シード省略時（ランダムな小数）でも置換テーブルが潰れない', () => {
  for (let i = 0; i < 20; i++) assert.ok(isPermutation(new SimplexNoise()));
});

test('0・負数・NaN のシードでも動く', () => {
  for (const seed of [0, -7, NaN, Infinity]) {
    const noise = new SimplexNoise(seed);
    assert.ok(isPermutation(noise), `seed ${seed}`);
    assert.ok(sample(noise).every(Number.isFinite), `seed ${seed}`);
  }
});

test('noise2D は -1〜1 に収まる', () => {
  const values = sample(new SimplexNoise(777), 5000);
  assert.ok(Math.min(...values) >= -1);
  assert.ok(Math.max(...values) <= 1);
  assert.ok(Math.max(...values) - Math.min(...values) > 1, '値がほぼ一定になっていない');
});

test('fbm は -1〜1 に収まる', () => {
  const noise = new SimplexNoise(777);
  for (let i = 0; i < 2000; i++) {
    const v = noise.fbm(i * 0.008, i * 0.013, 4, 2, 0.5);
    assert.ok(v >= -1 && v <= 1);
  }
});
