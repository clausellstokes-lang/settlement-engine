/**
 * edgeClientIp.test.js — `_shared/requestMeta.ts :: edgeClientIp`, the edge-set address alone
 * (the sixteenth chair's cure 1 on engine-generate, 2026-12-06).
 *
 * The helper answers `cf-connecting-ip` when, and only when, the value has the shape of an IPv4
 * or IPv6 address, and the one shared UNKNOWN_CLIENT_IP otherwise. It never reads
 * `x-forwarded-for` or `x-real-ip`. `readRequestMeta` is untouched and keeps its own order.
 */
import { describe, it, expect } from 'vitest';
import { edgeClientIp, readRequestMeta, UNKNOWN_CLIENT_IP } from '../../supabase/functions/_shared/requestMeta.ts';

const req = (headers) => new Request('https://edge.test/fn', { method: 'POST', headers });

describe('edgeClientIp reads the edge-set address and nothing else', () => {
  it('the shared value is the literal sentinel 0.0.0.0', () => {
    expect(UNKNOWN_CLIENT_IP).toBe('0.0.0.0');
  });

  it('answers a well-formed cf-connecting-ip, IPv4 or IPv6, whatever the other two headers say', () => {
    const forged = { 'x-forwarded-for': '198.51.100.1', 'x-real-ip': '192.0.2.1' };
    for (const ip of ['203.0.113.7', '0.0.0.0', '255.255.255.255', '2001:db8::7', '::1', '::', '2001:DB8:0:0:8:800:200C:417A',
      '::ffff:203.0.113.7', '64:ff9b::192.0.2.33', 'fe80::', '1:2:3:4:5:6:7:8', '1:2:3:4:5:6:192.0.2.1']) {
      expect(edgeClientIp(req({ 'cf-connecting-ip': ip, ...forged })), ip).toBe(ip);
    }
  });

  it('never reads x-forwarded-for or x-real-ip: without cf-connecting-ip the answer is the shared value', () => {
    expect(edgeClientIp(req({ 'x-forwarded-for': '198.51.100.1, 10.0.0.1', 'x-real-ip': '192.0.2.1' }))).toBe(UNKNOWN_CLIENT_IP);
    expect(edgeClientIp(req({}))).toBe(UNKNOWN_CLIENT_IP);
  });

  it('a malformed cf-connecting-ip is the shared value', () => {
    for (const bad of ['', 'not-an-address', '203.0.113.300', '203.0.113', '203.0.113.7.1', '203.0.113.07', '203.0.113.7, 198.51.100.1',
      '203.0.113.7x', '2001:db8::g', '2001:db8:::7', '1::2::3', '1:2:3:4:5:6:7:8:9', '1:2:3:4:5:6:7', ':1', '1:', '12345::',
      'fe80::1%eth0', '::ffff:203.0.113.300', '[2001:db8::7]', `${'a:'.repeat(30)}a`]) {
      expect(edgeClientIp(req({ 'cf-connecting-ip': bad, 'x-forwarded-for': '198.51.100.1' })), JSON.stringify(bad)).toBe(UNKNOWN_CLIENT_IP);
    }
  });

  it('readRequestMeta keeps its own order (cf-connecting-ip, then x-forwarded-for, then x-real-ip)', () => {
    expect(readRequestMeta(req({ 'x-forwarded-for': '198.51.100.1, 10.0.0.1', 'x-real-ip': '192.0.2.1' })).ip).toBe('198.51.100.1');
    expect(readRequestMeta(req({ 'x-real-ip': '192.0.2.1' })).ip).toBe('192.0.2.1');
  });
});
