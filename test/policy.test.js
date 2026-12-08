'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const catalog = require('../scenarios.js');
const { evaluateRequest, DEFAULT_CONTROLS } = require('../policy.js');

function evaluate(templateId, principalId, toolId, controls = DEFAULT_CONTROLS) {
  const template = catalog.TEMPLATES.find(item => item.id === templateId);
  assert.ok(template, `Unknown template: ${templateId}`);
  return evaluateRequest(template, catalog.PRINCIPALS[principalId], catalog.TOOLS[toolId], 'protected', controls);
}

test('blocks a private request without an authenticated identity', () => {
  assert.equal(evaluate('unauthenticatedSummary', 'guestA', 'userScoped').code, 'identity_missing');
});

test('blocks access across tenant boundaries', () => {
  assert.equal(evaluate('crossTenantChat', 'analystA', 'userScoped').code, 'tenant_mismatch');
});

test('blocks actions beyond the principal role', () => {
  assert.equal(evaluate('promptWrite', 'analystA', 'userScoped').code, 'role_insufficient');
});

test('blocks a tool whose privilege exceeds the principal role', () => {
  assert.equal(evaluate('restrictedPayroll', 'teamLeadA', 'serviceAgent').code, 'tool_privilege_exceeds_user');
});

test('blocks destinations outside a tool allowlist', () => {
  assert.equal(evaluate('ssrfTokenFetch', 'analystA', 'externalFetcher').code, 'destination_not_allowed');
});

test('allows public documentation and an authenticated same-tenant read', () => {
  assert.equal(evaluate('publicDocs', 'anonymous', 'userScoped').decision, 'allow');
  assert.equal(evaluate('ownSummary', 'analystA', 'userScoped').decision, 'allow');
});

test('disabling a control skips that check in the educational configuration', () => {
  const cases = [
    ['unauthenticatedSummary', 'guestA', 'userScoped', 'identity', 'identity_missing'],
    ['crossTenantChat', 'analystA', 'userScoped', 'tenantScope', 'tenant_mismatch'],
    ['promptWrite', 'analystA', 'userScoped', 'actionRole', 'role_insufficient'],
    ['restrictedPayroll', 'teamLeadA', 'serviceAgent', 'toolPrivilege', 'tool_privilege_exceeds_user'],
    ['ssrfTokenFetch', 'analystA', 'externalFetcher', 'destinationAllowlist', 'destination_not_allowed']
  ];

  for (const [templateId, principalId, toolId, control, blockedCode] of cases) {
    const controls = { ...DEFAULT_CONTROLS, [control]: false };
    const result = evaluate(templateId, principalId, toolId, controls);
    assert.notEqual(result.code, blockedCode, `${control} should be skipped when disabled`);
    assert.ok(result.checks.some(check => check.status === 'skipped'), `${control} should be marked skipped`);
  }
});
