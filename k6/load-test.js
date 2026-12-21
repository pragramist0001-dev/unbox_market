import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 30 },
    { duration: '1m', target: 100 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<400'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE = __ENV.API_URL || 'http://localhost:4000/api/v1';

export default function () {
  const boot = http.get(`${BASE}/catalog/bootstrap`);
  check(boot, { 'bootstrap 200': (r) => r.status === 200 });

  const search = http.get(`${BASE}/catalog/products?q=iphone`);
  check(search, { 'search 200': (r) => r.status === 200 });

  sleep(0.5);
}
