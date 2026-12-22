const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'projects.html'), 'utf8');
const code = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const slugs = ['show-all', 'applied-ai', 'web-development', 'animation', 'firmware'];
const files = ['projects-show-all.html', 'projects-data.html', 'projects-webdev.html', 'projects-animation.html', 'projects-firmware.html'];

function page(hash = '') {
  let content = 'ALL', listener;
  const requests = [];
  const categories = {};
  const links = slugs.map(slug => ({
    active: false, attrs: { href: '#' + slug },
    getAttribute(key) { return this.attrs[key]; },
    setAttribute(key, value) { this.attrs[key] = value; },
    removeAttribute(key) { delete this.attrs[key]; }
  }));
  function $(value) {
    if (value === categories) return { find: () => ({ each: fn => links.forEach(link => fn.call(link)) }) };
    if (links.includes(value)) return { parent: () => ({ toggleClass: (_, selected) => value.active = selected }) };
    return { replaceWith: data => content = data };
  }
  $.get = (file, callback) => {
    if (callback) return;
    const request = {
      file, done(fn) { this.resolve = fn; return this; },
      fail(fn) { this.reject = fn; return this; },
      abort() { this.aborted = true; this.reject(this, 'abort'); }
    };
    requests.push(request);
    return request;
  };
  const window = { location: { hash }, addEventListener: (_, fn) => listener = fn };
  vm.runInNewContext(code, { $, window, document: { getElementById: id => id === 'project-categories' ? categories : { outerHTML: 'ALL' } } });
  return {
    requests, links, content: () => content,
    navigate(hash) { window.location.hash = hash; listener(); }
  };
}

test('every category has a unique real link and loads the matching fragment', () => {
  slugs.forEach((slug, index) => {
    assert.ok(html.includes('href="#' + slug + '"'));
    assert.ok(fs.existsSync(path.join(root, files[index])));
    const p = page('#' + slug);
    assert.equal(p.links.filter(link => link.active).length, 1);
    assert.equal(p.links[index].attrs['aria-current'], 'true');
    if (index === 0) assert.equal(p.content(), 'ALL');
    else assert.equal(p.requests[0].file, files[index]);
  });
});

test('empty and unknown fragments show all; legacy data fragment works', () => {
  for (const hash of ['', '#', '#unknown', '#__proto__']) assert.equal(page(hash).content(), 'ALL');
  assert.equal(page('#data').requests[0].file, 'projects-data.html');
  assert.equal(page('#ai-data').requests[0].file, 'projects-data.html');
  assert.equal(page('#computer-vision').requests[0].file, 'projects-data.html');
});

test('history changes restore selection and stale requests cannot replace it', () => {
  const p = page('#applied-ai');
  const old = p.requests[0];
  p.navigate('#firmware');
  assert.equal(old.aborted, true);
  p.requests[1].resolve('FIRMWARE');
  old.resolve('STALE AI DATA');
  assert.equal(p.content(), 'FIRMWARE');
  p.navigate('#show-all');
  p.requests[1].resolve('STALE FIRMWARE');
  assert.equal(p.content(), 'ALL');
  assert.equal(p.links[0].active, true);
  assert.equal(p.links[4].attrs['aria-current'], undefined);
  p.navigate('#applied-ai');
  p.requests[2].resolve('AI DATA');
  assert.equal(p.content(), 'AI DATA');
});

test('failed requests display a recovery message for the selected category', () => {
  const p = page('#animation');
  p.requests[0].reject({}, 'error');
  assert.match(p.content(), /role="alert"/);
  assert.match(p.content(), /reload/);
});

 test('Applied AI category includes all five projects', () => {
  const combined = fs.readFileSync(path.join(root, 'projects-data.html'), 'utf8');
  assert.equal((combined.match(/<h5>/g) || []).length, 5);
  for (const title of ['MiniSOC: Cybersecurity LLM', 'Satellite data analysis', 'Object detection: cars', 'Object detection: ships', 'Handwriting recognition: MNIST']) assert.ok(combined.includes(title));
  assert.ok(!html.includes('id="computer-vision"'));
  assert.ok(html.includes('Applied AI <span class="badge">5</span>'));
});
