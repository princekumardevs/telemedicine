import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import app from '../src/app.js';
import { normalizePhone, getPhoneCandidates } from '../src/utils/phone.js';
import { haversineKm } from '../src/utils/geo.js';
import { generateOTP } from '../src/services/otp.service.js';
import { sendSMS } from '../src/services/sms.service.js';

function invokeApp(method, url, bodyObj) {
  return new Promise((resolve, reject) => {
    const req = new EventEmitter();
    req.method = method;
    req.url = url;
    req.headers = { 'content-type': 'application/json' };
    req.ip = '127.0.0.1';
    req.socket = { remoteAddress: '127.0.0.1' };
    req.connection = req.socket;

    const chunks = [];
    const res = new EventEmitter();
    res.statusCode = 200;
    res.headers = {};
    res.setHeader = (k, v) => {
      res.headers[k.toLowerCase()] = v;
    };
    res.getHeader = (k) => res.headers[k.toLowerCase()];
    res.removeHeader = (k) => {
      delete res.headers[k.toLowerCase()];
    };
    res.writeHead = (code, hdrs = {}) => {
      res.statusCode = code;
      Object.entries(hdrs).forEach(([k, v]) => res.setHeader(k, v));
    };
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) res.write(chunk);
      const raw = Buffer.concat(chunks).toString('utf8');
      resolve({ status: res.statusCode, text: raw });
    };

    app.handle(req, res, reject);

    process.nextTick(() => {
      if (bodyObj !== undefined) {
        req.emit('data', Buffer.from(JSON.stringify(bodyObj)));
      }
      req.emit('end');
    });
  });
}

test('normalizePhone normalizes 10-digit Indian numbers and preserves +91', () => {
  assert.equal(normalizePhone('9876543210'), '+919876543210');
  assert.equal(normalizePhone(' 919876543210 '), '+919876543210');
  assert.equal(normalizePhone('+91 98765-43210'), '+919876543210');
  assert.equal(normalizePhone(''), '');
});

test('getPhoneCandidates returns both normalized and 10-digit forms', () => {
  const candidates = getPhoneCandidates('+919876543210');
  assert.ok(candidates.includes('+919876543210'));
  assert.ok(candidates.includes('9876543210'));
});

test('haversineKm computes approximate Delhi-to-Jaipur distance accurately', () => {
  const dist = haversineKm(28.6315, 77.2167, 26.9196, 75.7878);
  assert.ok(dist > 220 && dist < 260, `Expected ~237 km, got ${dist}`);
  assert.equal(haversineKm(28.6315, 77.2167, 28.6315, 77.2167), 0);
});

test('generateOTP respects length and returns numeric digits', () => {
  const otp6 = generateOTP(6);
  assert.match(otp6, /^\d{6}$/);
  const otp4 = generateOTP(4);
  assert.match(otp4, /^\d{4}$/);
});

test('sendSMS uses dev fallback when Twilio credentials are absent', async () => {
  const result = await sendSMS('+919876543210', 'Test OTP');
  assert.equal(result.devMode, true);
});

test('Express app health check and auth guards respond with expected status codes', async () => {
  const health = await invokeApp('GET', '/');
  assert.equal(health.status, 200);
  assert.equal(health.text, 'Telemedicine API Running!');

  const protectedRoutes = [
    ['POST', '/api/admin/verify-doctor', { doctorId: 'abc' }],
    ['GET', '/api/admin/analytics'],
    ['POST', '/api/prescriptions', { diagnosis: 'Fever' }],
    ['POST', '/api/notes', { content: 'Note' }],
    ['POST', '/api/records', { title: 'Test' }],
    ['POST', '/api/queue/join', { doctor: 'abc' }],
    ['POST', '/api/queue/start-next', { doctor: 'abc' }],
    ['GET', '/api/consultations/test-room'],
    ['GET', '/api/notifications'],
    ['PATCH', '/api/notifications/read-all'],
    ['POST', '/api/notifications/send'],
    ['PATCH', '/api/appointments/abc/reschedule', { datetime: new Date().toISOString() }],
    ['POST', '/api/csc', { name: 'CSC' }],
    ['DELETE', '/api/csc/abc'],
    ['PATCH', '/api/admin/users/abc/status', { active: false }],
  ];

  for (const [method, route, body] of protectedRoutes) {
    const res = await invokeApp(method, route, body);
    assert.equal(res.status, 401, `${method} ${route} should require auth`);
  }

  const badOtp = await invokeApp('POST', '/api/auth/send-otp', {});
  assert.equal(badOtp.status, 400);
});
