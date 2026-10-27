
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    simultaneous_submissions: {
      executor: 'per-vu-iterations',
      vus: 100,
      iterations: 1,
      maxDuration: '60s',
    },
  },
};

const API_URL = 'https://api.notzeronsut.xyz/api/applications';

export default function () {
  const id = `${Date.now()}-${__VU}`;

  const payload = JSON.stringify({
    name: `Load Test ${id}`,
    email: `loadtest-${id}@example.com`,
    phone: String(6100000000 + __VU * 100000 + __ITER),
    year: '1st',
    linkedinUrl: '',
  });

  const response = http.post(API_URL, payload, {
    headers: {
      'Content-Type': 'application/json',
    },
    tags: { test_type: 'simultaneous_submission' },
  });

  const success = check(response, {
    'submission returned 201': (r) => r.status === 201,
  });

  if (!success) {
    console.log(
      `VU=${__VU} status=${response.status} body=${response.body}`
    );
  }
}
