// The workspace address rule. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ADDRESS_MAX, addressFromName, cleanAddress, isValidAddress } from '../src/lib/workspaceAddress.ts';

test('a company name in Latin letters suggests its address', () => {
  assert.equal(addressFromName('Al Noor Trading LLC'), 'alnoortradingllc');
  assert.equal(addressFromName('Café Lumière'), 'cafelumiere');
  assert.equal(addressFromName('A & B 24/7'), 'ab247');
});

test('a long name keeps whole words and stays inside what the server accepts', () => {
  const address = addressFromName('Bin Haider Darwish Printing and Designing Company');
  assert.equal(address, 'binhaiderdarwishprintingand');
  assert.ok(address.length <= ADDRESS_MAX);
  assert.ok(isValidAddress(address));
  assert.equal(addressFromName('x'.repeat(60)).length, ADDRESS_MAX);
});

test('a name with no Latin letters suggests nothing, so the person types one', () => {
  assert.equal(addressFromName('شركة النور للتجارة'), '');
  assert.equal(addressFromName('नूर ट्रेडिंग'), '');
  assert.equal(addressFromName('مخبز ٢٤'), '24');
  assert.equal(isValidAddress('24'), false);
});

test('a typed or pasted address is cleaned', () => {
  assert.equal(cleanAddress(' Al-Noor '), 'al-noor');
  assert.equal(cleanAddress('alnoor.paperandpen.om'), 'alnoor');
  assert.equal(cleanAddress('https://alnoor.paperandpen.om/login/code?email=a@b.co'), 'alnoor');
  assert.equal(cleanAddress('--noor'), 'noor');
  assert.equal(cleanAddress('النور'), '');
});

test('the rule is the one the server has', () => {
  for (const good of ['abc', 'al-noor', '24x', 'a'.repeat(30)]) assert.equal(isValidAddress(good), true, good);
  for (const bad of ['', 'ab', 'noor-', '-noor', 'a'.repeat(31), 'نور', 'Al']) assert.equal(isValidAddress(bad), false, bad);
});
