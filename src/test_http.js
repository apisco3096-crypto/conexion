import http from 'http';

const options = {
  hostname: '127.0.0.1',
  port: 3000,
  path: '/usuarios',
  path: '/docentes',
  method: 'GET',
  timeout: 10000,
};

const req = http.request(options, (res) => {
  console.log(`statusCode: ${res.statusCode}`);
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const parsed = JSON.parse(data || 'null');
      console.log('body:', parsed);
    } catch (e) {
      console.log('body raw:', data);
    }
    process.exit(0);
  });
});

req.on('error', (err) => {
  console.error('request error:', err && (err.stack || err.message || err));
  process.exit(2);
});

req.on('timeout', () => {
  console.error('request timed out');
  req.abort();
});

req.end();
