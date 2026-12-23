// What the sign-up form does with the server's refusals. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signupAttemptKey, signupProblem } from '../src/lib/signupAttempt.ts';

test('each refusal goes to the field it is about', () => {
  assert.equal(signupProblem({ code: 'subdomain_taken' }), 'address');
  assert.equal(signupProblem({ code: 'subdomain_reserved', message: 'Subdomain "shop" is reserved' }), 'address');
  assert.equal(signupProblem({ code: 'email_exists' }), 'email');
  assert.equal(signupProblem({ code: 'phone_required' }), 'phone');
  assert.equal(signupProblem({ code: 'network' }), 'network');
});

test('a server without codes is understood from its words', () => {
  assert.equal(signupProblem({ message: 'Subdomain "alnoor" is already taken' }), 'address');
  assert.equal(signupProblem({ message: 'tenantId must be 3-30 lowercase alphanumeric characters or hyphens' }), 'address');
  assert.equal(signupProblem(new Error('An account with this email already exists')), 'email');
});

test('anything else is not blamed on a field', () => {
  assert.equal(signupProblem({ code: 'workspace_provisioning_failed', message: 'Workspace provisioning did not finish.' }), null);
  assert.equal(signupProblem(null), null);
  assert.equal(signupProblem(undefined), null);
});

test('a second press sends the same key', () => {
  const key = signupAttemptKey();
  assert.match(key, /^[\x21-\x7e]{1,128}$/);
  assert.equal(signupAttemptKey(), key);
});
