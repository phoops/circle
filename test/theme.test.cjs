const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const source = readFileSync(join(__dirname, '../javascripts/theme.js'), 'utf8');

function load(images, devicePixelRatio) {
  const window = new EventTarget();
  window.devicePixelRatio = devicePixelRatio;
  runInNewContext(source, { window, document: { images } });
  window.dispatchEvent(new Event('load'));
  window.dispatchEvent(new Event('load'));
}

test('standard-density displays keep the original requests', () => {
  const image = { src: '/attachments/thumbnail/13', width: 48, height: 70 };
  load([image], 1);
  assert.equal(image.src, '/attachments/thumbnail/13');
});

test('high-density thumbnails are scaled once and retain their display size', () => {
  const images = ['/attachments/thumbnail/13', '/attachments/thumbnail/29/64']
    .map(src => ({ src, width: 48, height: 70 }));
  load(images, 2);
  assert.deepEqual(images, [
    { src: '/attachments/thumbnail/13?size=140', width: 48, height: 70 },
    { src: '/attachments/thumbnail/29/128', width: 48, height: 70 }
  ]);
});

test('avatar size parameters keep other query fields and unrelated images intact', () => {
  const images = [
    { src: '/assets/logo.png' },
    { src: '/contacts_thumbnail/no-size' },
    { src: '/contacts_thumbnail/17/40' },
    { src: '/people/avatar/9?size=32' },
    { src: 'https://www.gravatar.com/avatar/example?d=mm&size=22&r=g' },
    { src: '/attachments/thumbnail/15', width: 0, height: 0 }
  ];
  load(images, 2);
  assert.deepEqual(images.map(i => i.src), [
    '/assets/logo.png', '/contacts_thumbnail/no-size', '/contacts_thumbnail/17/80',
    '/people/avatar/9?size=64', 'https://www.gravatar.com/avatar/example?d=mm&size=44&r=g',
    '/attachments/thumbnail/15'
  ]);
  assert.equal(images[4].width, 22);
  assert.equal(images[4].height, 22);
});
