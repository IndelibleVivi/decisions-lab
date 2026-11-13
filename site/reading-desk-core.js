// Deterministic, local-only model for the reading desk.
//
// This module validates user-authored documents and evaluates their explicit
// condition graph. Text in a source never becomes evidence by implication.
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module && module.exports) {
    module.exports = api;
  } else if (root) {
    root.ReadingDeskCore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var STATES = Object.freeze(['yes', 'no', 'unknown']);
  var DOCUMENT_FORMAT = 'decisions-lab-reading-desk';
  var WORKSPACE_FORMAT = 'decisions-lab-reading-desk-library';
  var VERSION = 1;
  var MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  var ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/;
  var PROTOTYPE_KEYS = Object.freeze(['__proto__', 'prototype', 'constructor']);
  var LIMITS = Object.freeze({
    title: 300,
    question: 5000,
    sourceText: 100000,
    conditionText: 5000,
    conclusionText: 5000,
    note: 10000,
    url: 2000,
    sources: 100,
    conditions: 100,
    conclusions: 50,
    documents: 20,
  });

  function fail(message) {
    throw new Error(message);
  }

  function isPlainObject(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
    var prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  }

  function assertPlainObject(value, label) {
    if (!isPlainObject(value)) fail(label + '必须是普通对象');
    var keys = Object.keys(value);
    for (var i = 0; i < keys.length; i++) {
      if (PROTOTYPE_KEYS.indexOf(keys[i]) !== -1) {
        fail(label + '不能包含原型键「' + keys[i] + '」');
      }
    }
  }

  function ownField(object, key, label) {
    var descriptor = Object.getOwnPropertyDescriptor(object, key);
    if (!descriptor) fail(label + '缺少字段「' + key + '」');
    if (!Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
      fail(label + '字段「' + key + '」不能是访问器');
    }
    return descriptor.value;
  }

  function stringField(object, key, label, maximum, allowEmpty) {
    var value = ownField(object, key, label);
    if (typeof value !== 'string') fail(label + '字段「' + key + '」必须是字符串');
    if (!allowEmpty && value.length === 0) fail(label + '字段「' + key + '」不能为空');
    if (value.length > maximum) {
      fail(label + '字段「' + key + '」不能超过 ' + maximum + ' 个字符');
    }
    return value;
  }

  function arrayField(object, key, label, limit) {
    var value = ownField(object, key, label);
    if (!Array.isArray(value)) fail(label + '字段「' + key + '」必须是数组');
    if (value.length > limit) fail(label + '字段「' + key + '」最多包含 ' + limit + ' 项');
    var items = [];
    for (var i = 0; i < value.length; i++) {
      var descriptor = Object.getOwnPropertyDescriptor(value, i);
      if (!descriptor) {
        fail(label + '字段「' + key + '」不能包含空槽');
      }
      if (!Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
        fail(label + '字段「' + key + '」不能包含访问器');
      }
      items.push(descriptor.value);
    }
    return items;
  }

  function assertId(value, label) {
    if (typeof value !== 'string' || !ID_PATTERN.test(value)) {
      fail(label + '必须是 1–80 位字母、数字、下划线或连字符，并以字母或数字开头');
    }
    if (PROTOTYPE_KEYS.indexOf(value) !== -1) fail(label + '不能使用原型键「' + value + '」');
    return value;
  }

  function idField(object, key, label) {
    return assertId(ownField(object, key, label), label + '字段「' + key + '」');
  }

  function stateField(object, key, label) {
    var value = ownField(object, key, label);
    if (STATES.indexOf(value) === -1) {
      fail(label + '字段「' + key + '」必须是 yes、no 或 unknown');
    }
    return value;
  }

  function assertIsoTimestamp(value, label) {
    if (typeof value !== 'string') fail(label + '必须是 ISO 时间戳字符串');
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) {
      fail(label + '必须是规范 UTC ISO 时间戳（例如 2026-11-14T03:04:05.000Z）');
    }
    var date = new Date(value);
    if (!Number.isFinite(date.getTime()) || date.toISOString() !== value) {
      fail(label + '必须是规范的 ISO 时间戳字符串');
    }
    return value;
  }

  function validateUrl(value, label) {
    if (value === '') return value;
    if (/[\u0000-\u0020\u007f]/.test(value)) {
      fail(label + '不能包含空白或控制字符');
    }
    if (value.indexOf('\\') !== -1) {
      fail(label + '不能包含反斜杠；请使用标准 http(s) URL');
    }
    if (!/^https?:\/\//i.test(value)) fail(label + '只能留空或使用 http(s) 绝对地址');
    var parsed;
    try {
      parsed = new URL(value);
    } catch (_) {
      fail(label + '不是有效的绝对 URL');
    }
    // URL parses `https://@host` without exposing an empty userinfo marker.
    // Reject that form from the source text so credential-like links cannot
    // slip through just because both parsed credential fields are empty.
    var authorityAndRest = value.slice(value.indexOf('://') + 3);
    var authorityEnd = authorityAndRest.search(/[\/?#\\]/);
    var authority = authorityEnd === -1 ? authorityAndRest : authorityAndRest.slice(0, authorityEnd);
    if (authority.indexOf('@') !== -1) fail(label + '不能包含用户名或密码');
    if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) {
      fail(label + '只能留空或使用 http(s) 绝对地址');
    }
    if (parsed.username || parsed.password) fail(label + '不能包含用户名或密码');
    return value;
  }

  function idListField(object, key, label, limit, knownIds) {
    var source = arrayField(object, key, label, limit);
    var seen = new Set();
    var result = [];
    for (var i = 0; i < source.length; i++) {
      var id = assertId(source[i], label + '字段「' + key + '」第 ' + (i + 1) + ' 项');
      if (seen.has(id)) fail(label + '字段「' + key + '」不能包含重复 ID「' + id + '」');
      if (!knownIds.has(id)) fail(label + '字段「' + key + '」引用了不存在的 ID「' + id + '」');
      seen.add(id);
      result.push(id);
    }
    return result;
  }

  function parseSource(value, index) {
    var label = '第 ' + (index + 1) + ' 个来源';
    assertPlainObject(value, label);
    return {
      id: idField(value, 'id', label),
      title: stringField(value, 'title', label, LIMITS.title, true),
      text: stringField(value, 'text', label, LIMITS.sourceText, true),
      url: validateUrl(stringField(value, 'url', label, LIMITS.url, true), label + '字段「url」'),
    };
  }

  function parseCondition(value, index, sourceIds) {
    var label = '第 ' + (index + 1) + ' 个条件';
    assertPlainObject(value, label);
    return {
      id: idField(value, 'id', label),
      text: stringField(value, 'text', label, LIMITS.conditionText, true),
      state: stateField(value, 'state', label),
      sourceIds: idListField(value, 'sourceIds', label, LIMITS.sources, sourceIds),
      note: stringField(value, 'note', label, LIMITS.note, true),
    };
  }

  function parseConclusion(value, index, conditionIds) {
    var label = '第 ' + (index + 1) + ' 个结论';
    assertPlainObject(value, label);
    var requires = idListField(value, 'requires', label, LIMITS.conditions, conditionIds);
    var defeaters = idListField(value, 'defeaters', label, LIMITS.conditions, conditionIds);
    var requiredIds = new Set(requires);
    for (var i = 0; i < defeaters.length; i++) {
      if (requiredIds.has(defeaters[i])) {
        fail(label + '的 requires 与 defeaters 不能同时包含条件「' + defeaters[i] + '」');
      }
    }
    return {
      id: idField(value, 'id', label),
      text: stringField(value, 'text', label, LIMITS.conclusionText, true),
      requires: requires,
      defeaters: defeaters,
      note: stringField(value, 'note', label, LIMITS.note, true),
    };
  }

  function uniqueIdSet(items, label) {
    var ids = new Set();
    for (var i = 0; i < items.length; i++) {
      if (ids.has(items[i].id)) fail(label + '不能包含重复 ID「' + items[i].id + '」');
      ids.add(items[i].id);
    }
    return ids;
  }

  function parseDocument(value) {
    assertPlainObject(value, '文档');

    var id = idField(value, 'id', '文档');
    var title = stringField(value, 'title', '文档', LIMITS.title, true);
    var question = stringField(value, 'question', '文档', LIMITS.question, true);
    var createdAt = assertIsoTimestamp(ownField(value, 'createdAt', '文档'), '文档字段「createdAt」');
    var updatedAt = assertIsoTimestamp(ownField(value, 'updatedAt', '文档'), '文档字段「updatedAt」');
    var sourceValues = arrayField(value, 'sources', '文档', LIMITS.sources);
    var conditionValues = arrayField(value, 'conditions', '文档', LIMITS.conditions);
    var conclusionValues = arrayField(value, 'conclusions', '文档', LIMITS.conclusions);

    var sources = sourceValues.map(parseSource);
    var sourceIds = uniqueIdSet(sources, '来源');
    var conditions = conditionValues.map(function (condition, index) {
      return parseCondition(condition, index, sourceIds);
    });
    var conditionIds = uniqueIdSet(conditions, '条件');
    var conclusions = conclusionValues.map(function (conclusion, index) {
      return parseConclusion(conclusion, index, conditionIds);
    });
    uniqueIdSet(conclusions, '结论');

    return {
      id: id,
      title: title,
      question: question,
      createdAt: createdAt,
      updatedAt: updatedAt,
      sources: sources,
      conditions: conditions,
      conclusions: conclusions,
    };
  }

  function parseOverrides(overrides, conditions) {
    assertPlainObject(overrides, '状态覆盖');
    var knownIds = new Set(conditions.map(function (condition) { return condition.id; }));
    var result = Object.create(null);
    var keys = Object.keys(overrides);
    for (var i = 0; i < keys.length; i++) {
      var id = keys[i];
      assertId(id, '状态覆盖条件 ID');
      if (!knownIds.has(id)) fail('状态覆盖包含不存在的条件 ID「' + id + '」');
      var descriptor = Object.getOwnPropertyDescriptor(overrides, id);
      if (!descriptor || !Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
        fail('状态覆盖「' + id + '」不能是访问器');
      }
      var state = descriptor.value;
      if (STATES.indexOf(state) === -1) {
        fail('状态覆盖「' + id + '」必须是 yes、no 或 unknown');
      }
      result[id] = state;
    }
    return result;
  }

  function evaluate(document, overrides) {
    var parsed = parseDocument(document);
    var suppliedOverrides = overrides === undefined ? {} : overrides;
    var checkedOverrides = parseOverrides(suppliedOverrides, parsed.conditions);
    var states = new Map();

    for (var i = 0; i < parsed.conditions.length; i++) {
      var condition = parsed.conditions[i];
      states.set(condition.id, Object.prototype.hasOwnProperty.call(checkedOverrides, condition.id)
        ? checkedOverrides[condition.id]
        : condition.state);
    }

    return parsed.conclusions.map(function (conclusion) {
      var missing = [];
      var blockedBy = [];
      var satisfied = [];
      var requiredNo = false;
      var requiredUnknown = false;
      var defeaterYes = false;
      var defeaterUnknown = false;

      conclusion.requires.forEach(function (id) {
        var state = states.get(id);
        if (state === 'yes') {
          satisfied.push(id);
        } else if (state === 'no') {
          requiredNo = true;
          blockedBy.push(id);
        } else {
          requiredUnknown = true;
          missing.push(id);
        }
      });
      conclusion.defeaters.forEach(function (id) {
        var state = states.get(id);
        if (state === 'yes') {
          defeaterYes = true;
          blockedBy.push(id);
        } else if (state === 'no') {
          satisfied.push(id);
        } else {
          defeaterUnknown = true;
          missing.push(id);
        }
      });

      var status;
      if (conclusion.requires.length === 0) {
        status = 'unconfigured';
      } else if (requiredNo || defeaterYes) {
        status = 'blocked';
      } else if (requiredUnknown || defeaterUnknown) {
        status = 'uncertain';
      } else {
        status = 'supported';
      }

      return {
        id: conclusion.id,
        status: status,
        missing: missing,
        blockedBy: blockedBy,
        satisfied: satisfied,
      };
    });
  }

  function compare(document, overrides) {
    var parsed = parseDocument(document);
    var suppliedOverrides = overrides === undefined ? {} : overrides;
    parseOverrides(suppliedOverrides, parsed.conditions);
    var baseline = evaluate(parsed);
    var scenario = evaluate(parsed, suppliedOverrides);
    var changedIds = [];
    for (var i = 0; i < baseline.length; i++) {
      if (baseline[i].status !== scenario[i].status) {
        changedIds.push(parsed.conclusions[i].id);
      }
    }
    return { baseline: baseline, scenario: scenario, changedIds: changedIds };
  }

  function exportDocument(document) {
    return JSON.stringify({
      format: DOCUMENT_FORMAT,
      version: VERSION,
      document: parseDocument(document),
    }, null, 2);
  }

  function utf8ByteLength(text) {
    var bytes = 0;
    for (var i = 0; i < text.length; i++) {
      var code = text.charCodeAt(i);
      if (code <= 0x7f) {
        bytes += 1;
      } else if (code <= 0x7ff) {
        bytes += 2;
      } else if (code >= 0xd800 && code <= 0xdbff) {
        var next = text.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          bytes += 4;
          i += 1;
        } else {
          bytes += 3;
        }
      } else {
        bytes += 3;
      }
      if (bytes > MAX_IMPORT_BYTES) return bytes;
    }
    return bytes;
  }

  function importDocument(text, newId, now) {
    if (typeof text !== 'string') fail('导入内容必须是 JSON 文本');
    if (utf8ByteLength(text) > MAX_IMPORT_BYTES) fail('导入 JSON 不能超过 2 MiB');

    var value;
    try {
      value = JSON.parse(text);
    } catch (error) {
      fail('导入内容不是有效 JSON');
    }

    assertPlainObject(value, '导入包');
    if (ownField(value, 'format', '导入包') !== DOCUMENT_FORMAT) {
      fail('导入包 format 不是 decisions-lab-reading-desk');
    }
    var version = ownField(value, 'version', '导入包');
    if (version !== VERSION) fail('不支持导入包 version：' + String(version));

    var imported = parseDocument(ownField(value, 'document', '导入包'));
    var identity = assertId(newId, '新文档 ID');
    var timestamp = assertIsoTimestamp(now, '导入时间戳');
    return {
      id: identity,
      title: imported.title,
      question: imported.question,
      createdAt: timestamp,
      updatedAt: timestamp,
      sources: imported.sources,
      conditions: imported.conditions,
      conclusions: imported.conclusions,
    };
  }

  function blankDocument(id, now) {
    var identity = assertId(id, '文档 ID');
    var timestamp = assertIsoTimestamp(now, '创建时间戳');
    return {
      id: identity,
      title: '未命名阅读',
      question: '',
      createdAt: timestamp,
      updatedAt: timestamp,
      sources: [],
      conditions: [],
      conclusions: [],
    };
  }

  function parseWorkspace(value) {
    assertPlainObject(value, '阅读库');
    if (ownField(value, 'format', '阅读库') !== WORKSPACE_FORMAT) {
      fail('阅读库 format 不是 decisions-lab-reading-desk-library');
    }
    var version = ownField(value, 'version', '阅读库');
    if (version !== VERSION) fail('不支持阅读库 version：' + String(version));

    var documentValues = arrayField(value, 'documents', '阅读库', LIMITS.documents);
    if (documentValues.length === 0) fail('阅读库必须至少包含一个文档');
    var documents = documentValues.map(parseDocument);
    uniqueIdSet(documents, '阅读库文档');

    var activeId = assertId(ownField(value, 'activeId', '阅读库'), '阅读库字段「activeId」');
    if (!documents.some(function (document) { return document.id === activeId; })) {
      fail('阅读库 activeId 必须指向一个现有文档');
    }

    return {
      format: WORKSPACE_FORMAT,
      version: VERSION,
      activeId: activeId,
      documents: documents,
    };
  }

  return {
    STATES: STATES,
    parseDocument: parseDocument,
    parseWorkspace: parseWorkspace,
    evaluate: evaluate,
    compare: compare,
    exportDocument: exportDocument,
    importDocument: importDocument,
    blankDocument: blankDocument,
  };
});
