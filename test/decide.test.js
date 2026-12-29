const test = require('node:test');
const assert = require('node:assert');
const { decide } = require('../src/decide.js');

const base = { kind: 'img', width: 2161, available: 1100, hidden: false, inScroller: false, carousel: false, positioned: false };
const run = (over) => decide({ ...base, ...over });

test('fits an overflowing image', () => assert.equal(run({}), 'fit'));
test('leaves an element that already fits', () => assert.equal(run({ width: 800 }), 'skip'));
test('ignores a difference of 1px or less', () => assert.equal(run({ width: 1101 }), 'skip'));
test('leaves hidden elements', () => assert.equal(run({ hidden: true }), 'skip'));
test('leaves carousels', () => assert.equal(run({ carousel: true }), 'skip'));
test('leaves absolute or fixed elements', () => assert.equal(run({ positioned: true }), 'skip'));
test('leaves elements in very narrow slots', () => assert.equal(run({ available: 60 }), 'skip'));
test('leaves a table inside a horizontal scroller', () => assert.equal(run({ kind: 'table', inScroller: true }), 'skip'));
test('fits a large image even inside a scroller', () => assert.equal(run({ inScroller: true }), 'fit'));

const { targetWidth } = require('../src/decide.js');

test('caps image width', () => assert.equal(targetWidth('img', 1612, 900), 900));
test('uses the column width when it is narrower than the cap', () => assert.equal(targetWidth('img', 600, 900), 600));
test('treats a cap of 0 as no limit', () => assert.equal(targetWidth('img', 1612, 0), 1612));
test('does not cap tables', () => assert.equal(targetWidth('table', 1612, 900), 1612));

const { scaleCoords } = require('../src/decide.js');

test('defers to the table when the row holds other large media', () => assert.equal(run({ sharesRow: true }), 'skip'));
test('scales image map coordinates on both axes', () => assert.equal(scaleCoords('100,200,300,400', 'rect', 0.5, 0.25), '50,50,150,100'));
test('scales a circle radius by the horizontal factor', () => assert.equal(scaleCoords('100,200,40', 'circle', 0.5, 0.5), '50,100,20'));
