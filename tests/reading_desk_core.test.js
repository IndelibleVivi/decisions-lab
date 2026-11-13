#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const core = require('../site/reading-desk-core.js');

const NOW = '2026-11-14T03:04:05.000Z';
const LATER = '2026-11-14T04:05:06.000Z';

function source(id, title = '', text = '', url = '') {
  return { id, title, text, url };
}

function condition(id, state, sourceIds = [], text = '') {
  return { id, text, state, sourceIds, note: '' };
}

function conclusion(id, requires = [], defeaters = [], text = '') {
  return { id, text, requires, defeaters, note: '' };
}

function documentWith(conditions, conclusions, sources = []) {
  return {
    id: 'reading_1',
    title: '发布条件审阅',
    question: '现在可以发布吗？',
    createdAt: NOW,
    updatedAt: NOW,
    sources,
    conditions,
    conclusions,
  };
}

function snapshot(value) {
  return JSON.stringify(value);
}

function testBrowserAndNodeExports() {
  const code = fs.readFileSync(require.resolve('../site/reading-desk-core.js'), 'utf8');
  const browser = {};
  browser.globalThis = browser;
  browser.URL = URL;
  browser.Set = Set;
  browser.Map = Map;
  vm.runInNewContext(code, browser);
  assert.equal(typeof browser.ReadingDeskCore.evaluate, 'function');
  assert.equal(browser.ReadingDeskCore.STATES.join(','), 'yes,no,unknown');
  assert.equal(typeof core.blankDocument, 'function');
}

function testBlankDocument() {
  const blank = core.blankDocument('desk-1', NOW);
  assert.deepEqual(blank, {
    id: 'desk-1',
    title: '未命名阅读',
    question: '',
    createdAt: NOW,
    updatedAt: NOW,
    sources: [],
    conditions: [],
    conclusions: [],
  });
  assert.deepEqual(core.STATES, ['yes', 'no', 'unknown']);
  assert.throws(() => core.blankDocument('__proto__', NOW), /原型键|字母或数字/);
  assert.throws(() => core.blankDocument('desk-1', 'not-a-time'), /ISO/);
  assert.throws(() => core.blankDocument('desk-1', '2026-11-14'), /UTC ISO/);
}

function testNormalEvaluationAndPrecedence() {
  const doc = documentWith(
    [
      condition('scope-reviewed', 'yes'),
      condition('owner-approved', 'yes'),
      condition('legal-blocked', 'no'),
      condition('launch-window-open', 'unknown'),
      condition('security-blocked', 'yes'),
    ],
    [
      conclusion('publish', ['scope-reviewed', 'owner-approved'], ['legal-blocked']),
      conclusion('blocked-required', ['scope-reviewed', 'legal-blocked'], []),
      conclusion('blocked-defeater', ['scope-reviewed', 'owner-approved'], ['security-blocked']),
      conclusion('exception-precedence', ['legal-blocked', 'launch-window-open'], ['security-blocked']),
    ],
  );
  const evaluated = core.evaluate(doc);

  assert.deepEqual(evaluated[0], {
    id: 'publish',
    status: 'supported',
    missing: [],
    blockedBy: [],
    satisfied: ['scope-reviewed', 'owner-approved', 'legal-blocked'],
  });
  assert.equal(evaluated[1].status, 'blocked');
  assert.deepEqual(evaluated[1].blockedBy, ['legal-blocked']);
  assert.equal(evaluated[2].status, 'blocked');
  assert.deepEqual(evaluated[2].blockedBy, ['security-blocked']);
  assert.equal(evaluated[3].status, 'blocked', 'a required no beats an unknown required or defeater');
  assert.deepEqual(evaluated[3].missing, ['launch-window-open']);
  assert.deepEqual(evaluated[3].blockedBy, ['legal-blocked', 'security-blocked']);
}

function testUnknownsAndEmptyRequirements() {
  const doc = documentWith(
    [
      condition('known', 'yes', ['source_1'], '来源文字与真值无关'),
      condition('missing-required', 'unknown'),
      condition('missing-defeater', 'unknown'),
      condition('counterexample', 'yes'),
    ],
    [
      conclusion('needs-recipe', [], ['counterexample']),
      conclusion('unknown-required', ['missing-required']),
      conclusion('still-uncertain', ['known'], ['missing-defeater']),
    ],
    [source('source_1', '材料', '这段材料不会自动把条件设为 yes')],
  );
  const evaluated = core.evaluate(doc);

  assert.equal(evaluated[0].status, 'unconfigured', 'an empty conjunction is not automatic support');
  assert.deepEqual(evaluated[0].missing, []);
  assert.deepEqual(evaluated[0].blockedBy, ['counterexample']);
  assert.equal(evaluated[1].status, 'uncertain');
  assert.deepEqual(evaluated[1].missing, ['missing-required']);
  assert.deepEqual(evaluated[1].blockedBy, []);
  assert.equal(evaluated[2].status, 'uncertain');
  assert.deepEqual(evaluated[2].missing, ['missing-defeater'], 'unknown is reported, not treated as no');
  assert.deepEqual(evaluated[2].satisfied, ['known']);
  assert.equal(doc.conditions[0].state, 'yes');
}

function testCompareIsScopedAndImmutable() {
  const doc = documentWith(
    [
      condition('alpha-ready', 'unknown'),
      condition('beta-ready', 'unknown'),
    ],
    [
      conclusion('alpha-result', ['alpha-ready']),
      conclusion('beta-result', ['beta-ready']),
    ],
  );
  const before = snapshot(doc);
  const overrides = { 'alpha-ready': 'yes' };
  const overrideSnapshot = snapshot(overrides);
  const result = core.compare(doc, overrides);

  assert.equal(snapshot(doc), before, 'comparison must not mutate its input');
  assert.equal(snapshot(overrides), overrideSnapshot, 'comparison must not mutate overrides');
  assert.equal(result.baseline[0].status, 'uncertain');
  assert.equal(result.baseline[1].status, 'uncertain');
  assert.equal(result.scenario[0].status, 'supported');
  assert.equal(result.scenario[1].status, 'uncertain');
  assert.deepEqual(result.changedIds, ['alpha-result'], 'only conclusions using the overridden condition change');
  assert.throws(() => core.evaluate(doc, { missing: 'yes' }), /不存在/);
  assert.throws(() => core.evaluate(doc, { 'alpha-ready': 'maybe' }), /yes、no/);
  const invalidOverride = JSON.parse('{"not valid":"yes"}');
  assert.throws(() => core.evaluate(doc, invalidOverride), /字母、数字/);
  assert.throws(
    () => core.evaluate(doc, JSON.parse('{"__proto__":"yes"}')),
    /原型键/,
  );
  assert.throws(
    () => core.evaluate(doc, Object.defineProperty({}, 'alpha-ready', {
      enumerable: true,
      get() { throw new Error('caller getter ran'); },
    })),
    /访问器/,
  );
}

function testReferenceAndIdentityValidation() {
  const baseConditions = [condition('a', 'yes'), condition('b', 'no')];
  assert.throws(
    () => core.parseDocument(documentWith(
      [condition('a', 'yes', ['missing-source'])],
      [conclusion('c', ['a'])],
    )),
    /不存在.*missing-source/,
  );
  assert.throws(
    () => core.parseDocument(documentWith(baseConditions, [conclusion('c', ['not-a-condition'])])),
    /不存在.*not-a-condition/,
  );
  assert.throws(
    () => core.parseDocument(documentWith(baseConditions, [conclusion('c', ['a', 'b'], ['a'])])),
    /requires 与 defeaters/,
  );
  assert.throws(
    () => core.parseDocument(documentWith(baseConditions, [conclusion('c', ['a', 'a'])])),
    /重复 ID/,
  );
  assert.throws(
    () => core.parseDocument(documentWith(baseConditions, [conclusion('c', [], ['b', 'b'])])),
    /重复 ID/,
  );
  assert.throws(
    () => core.parseDocument(documentWith(
      [condition('a', 'yes', ['source_1']), condition('a', 'no', ['source_1'])],
      [],
      [source('source_1')],
    )),
    /重复 ID/,
  );
  assert.throws(
    () => core.parseDocument(documentWith(
      [condition('a', 'yes', ['source_1', 'source_1'])],
      [],
      [source('source_1')],
    )),
    /重复 ID/,
  );
  assert.throws(
    () => core.parseDocument({
      ...documentWith([], []),
      sources: [source('source_1'), source('source_1')],
    }),
    /重复 ID/,
  );
  assert.throws(
    () => core.parseDocument(documentWith([], [
      conclusion('same'),
      conclusion('same'),
    ])),
    /重复 ID/,
  );
  assert.throws(
    () => core.parseDocument(documentWith([condition('中文条件', 'yes')], [])),
    /字母、数字/,
    'IDs stay portable ASCII even when visible content is Chinese',
  );
  assert.throws(
    () => core.parseDocument(documentWith([condition('constructor', 'yes')], [])),
    /原型键/,
  );
}

function testLinkAndStateValidation() {
  for (const url of [
    'javascript:alert(1)',
    'ftp://example.com/source',
    '//example.com/source',
  ]) {
    assert.throws(
      () => core.parseDocument(documentWith([], [], [source('source_1', '来源', '', url)])),
      /http\(s\)/,
      url,
    );
  }
  assert.throws(
    () => core.parseDocument(documentWith([], [], [
      source('source_1', '来源', '', 'https://user:secret@example.com/source'),
    ])),
    /用户名或密码/,
  );
  assert.throws(
    () => core.parseDocument(documentWith([], [], [
      source('source_1', '来源', '', 'https://@example.com/source'),
    ])),
    /用户名或密码/,
  );
  assert.throws(
    () => core.parseDocument(documentWith([], [], [
      source('source_1', '来源', '', 'https://example.com\\@evil.example/source'),
    ])),
    /反斜杠/,
    'the WHATWG parser rewrites a backslash-held authority into a path',
  );
  assert.throws(
    () => core.parseDocument(documentWith([], [], [
      source('source_1', '来源', '', 'https://example.com/source\nhttps://evil.example'),
    ])),
    /空白或控制字符/,
  );
  assert.doesNotThrow(
    () => core.parseDocument(documentWith([], [], [
      source('source_1', '公开来源', '', 'https://example.com/source'),
      source('source_2', '无链接来源', '', ''),
    ])),
  );
  assert.throws(
    () => core.parseDocument(documentWith([condition('a', 'maybe')], [])),
    /yes、no 或 unknown/,
  );
  assert.throws(
    () => core.parseDocument({
      ...documentWith([], []),
      conditions: 'not-an-array',
    }),
    /必须是数组/,
  );
  assert.throws(
    () => core.parseDocument({
      ...documentWith([], []),
      sources: [Object.defineProperty({}, 'id', {
        enumerable: true,
        get() { throw new Error('caller getter ran'); },
      })],
    }),
    /缺少字段|访问器/,
  );
  assert.throws(
    () => core.parseDocument({
      ...documentWith([], []),
      sources: Array.prototype.map.call([source('source_1')], (item, index) => (
        index === 0 ? Object.defineProperty([], 0, {
          enumerable: true,
          get() { throw new Error('caller getter ran'); },
        }) : item
      )),
    }),
    /普通对象|访问器/,
  );
}

function testWhitelistAndPrototypeSafety() {
  const parsed = core.parseDocument({
    ...documentWith(
      [condition('a', 'yes', ['source_1'])],
      [conclusion('c', ['a'])],
      [source('source_1', '标题', '正文', '')],
    ),
    ignored: 'top-level extra',
    sources: [{ ...source('source_1', '标题', '正文', ''), ignored: true }],
    conditions: [{ ...condition('a', 'yes', ['source_1']), ignored: true }],
    conclusions: [{ ...conclusion('c', ['a']), ignored: true }],
  });
  assert.equal(Object.hasOwn(parsed, 'ignored'), false);
  assert.equal(Object.hasOwn(parsed.sources[0], 'ignored'), false);
  assert.equal(Object.hasOwn(parsed.conditions[0], 'ignored'), false);
  assert.equal(Object.hasOwn(parsed.conclusions[0], 'ignored'), false);

  const hostile = JSON.parse(`{
    "id":"reading_1","title":"","question":"","createdAt":"${NOW}","updatedAt":"${NOW}",
    "__proto__":{"polluted":true},"sources":[],"conditions":[],"conclusions":[]
  }`);
  assert.throws(() => core.parseDocument(hostile), /原型键/);
  assert.equal({}.polluted, undefined);
  assert.throws(() => core.parseDocument({
    ...documentWith([], []),
    sources: [{ ...source('source_1'), constructor: 'not data' }],
  }), /原型键/);
}

function testImportRoundTripAndIdentity() {
  const original = documentWith(
    [condition('condition_a', 'unknown', ['source_a'])],
    [conclusion('conclusion_b', ['condition_a'], [], '保留“原始”引号与反斜杠 \\n 文本')],
    [source(
      'source_a',
      '中文标题',
      ' 第一行\n第二行\n\\t 保留空白 ',
      'https://example.com/%E8%B7%AF%E5%BE%84?q=%E4%B8%80',
    )],
  );
  original.id = 'source-desk';
  original.title = '讨论稿：发布依据';

  const exported = core.exportDocument(original);
  assert.equal(typeof exported, 'string');
  assert.match(exported, /\n {2}"format": "decisions-lab-reading-desk"/);
  const imported = core.importDocument(exported, 'copy-desk', LATER);

  assert.equal(imported.id, 'copy-desk');
  assert.equal(imported.title, original.title, 'title stays unchanged even though identity is new');
  assert.equal(imported.createdAt, LATER);
  assert.equal(imported.updatedAt, LATER);
  assert.equal(imported.sources[0].id, 'source_a');
  assert.equal(imported.conditions[0].id, 'condition_a');
  assert.equal(imported.conclusions[0].id, 'conclusion_b');
  assert.equal(imported.conclusions[0].text, original.conclusions[0].text);
}

function testImportValidationAndSize() {
  const doc = documentWith([], []);
  const good = JSON.parse(core.exportDocument(doc));
  const importJson = (value) => core.importDocument(JSON.stringify(value), 'copy-1', NOW);

  assert.throws(() => importJson({ ...good, format: 'wrong' }), /format/);
  assert.throws(() => importJson({ ...good, version: 2 }), /version/);
  assert.throws(() => importJson({ format: good.format, version: 1 }), /缺少字段.*document/);
  assert.throws(() => importJson({
    ...good,
    document: {
      ...doc,
      conditions: [{ ...condition('a', 'unsupported'), state: 'unsupported' }],
    },
  }), /yes、no 或 unknown/);
  assert.throws(() => core.importDocument('{bad json', 'copy-1', NOW), /有效 JSON/);
  assert.throws(
    () => core.importDocument('x'.repeat(2 * 1024 * 1024 + 1), 'copy-1', NOW),
    /2 MiB/,
  );
}

function testImportPreservesRawChineseFields() {
  const original = documentWith(
    [condition('c1', 'unknown', ['s1'], '条件文字')],
    [conclusion('z1', ['c1'], [], '结论文字')],
    [source('s1', '来源标题', '原文：第一行\n  第二行 \\ 保留', '')],
  );
  original.question = '问题中的“中文引号”与 <tag>';
  original.conditions[0].note = '条件备注\n原样保留';
  original.conclusions[0].note = '结论备注';

  const imported = core.importDocument(core.exportDocument(original), 'new-id', LATER);
  assert.equal(imported.question, original.question);
  assert.equal(imported.sources[0].text, original.sources[0].text);
  assert.equal(imported.conditions[0].note, original.conditions[0].note);
  assert.equal(imported.conditions[0].id, 'c1');
  assert.equal(imported.conclusions[0].id, 'z1');
}

function testWorkspaceValidation() {
  const first = core.blankDocument('desk-a', NOW);
  const second = core.blankDocument('desk-b', NOW);
  const workspace = {
    format: 'decisions-lab-reading-desk-library',
    version: 1,
    activeId: 'desk-b',
    documents: [first, second],
    ignored: true,
  };
  const parsed = core.parseWorkspace(workspace);
  assert.equal(parsed.activeId, 'desk-b');
  assert.equal(parsed.documents.length, 2);
  assert.equal(Object.hasOwn(parsed, 'ignored'), false);
  assert.equal(parsed.documents[0].id, 'desk-a');

  assert.throws(
    () => core.parseWorkspace({ ...workspace, activeId: 'absent' }),
    /activeId/,
  );
  assert.throws(
    () => core.parseWorkspace({ ...workspace, documents: [first, { ...second, id: 'desk-a' }] }),
    /重复 ID/,
  );
  assert.throws(
    () => core.parseWorkspace({ ...workspace, documents: [] }),
    /至少包含一个文档/,
  );
  assert.throws(
    () => core.parseWorkspace({ ...workspace, version: 9 }),
    /不支持.*version/,
  );
  assert.throws(
    () => core.parseWorkspace({
      ...workspace,
      documents: Array.from({ length: 21 }, (_, index) => core.blankDocument('doc_' + index, NOW)),
    }),
    /最多包含 20 项/,
  );
}

function run() {
  testBrowserAndNodeExports();
  testBlankDocument();
  testNormalEvaluationAndPrecedence();
  testUnknownsAndEmptyRequirements();
  testCompareIsScopedAndImmutable();
  testReferenceAndIdentityValidation();
  testLinkAndStateValidation();
  testWhitelistAndPrototypeSafety();
  testImportRoundTripAndIdentity();
  testImportValidationAndSize();
  testImportPreservesRawChineseFields();
  testWorkspaceValidation();
  console.log('Reading desk core behavior checks passed.');
}

run();
