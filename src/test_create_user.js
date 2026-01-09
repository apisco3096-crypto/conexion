import http from 'http';

function doPost(user, cb) {
  const data = JSON.stringify(user);
  const options = {
    hostname: '127.0.0.1',
    port: 3000,
    path: '/docentes',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data),
    },
    timeout: 5000,
  };

  const req = http.request(options, (res) => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
      let parsed = null;
      try { parsed = JSON.parse(body || 'null'); } catch(e) { parsed = body; }
      cb(null, { statusCode: res.statusCode, body: parsed });
    });
  });

  req.on('error', (err) => cb(err));
  req.write(data);
  req.end();
}

(async () => {
  const user = { cedula: '87654321', nombre: 'Docente Prueba', clave: 'mipassword' };
  console.log('Attempt 1: create docente', user.cedula);
  doPost(user, (err, res) => {
    if (err) return console.error('Error:', err);
    console.log('Result 1:', res.statusCode, res.body);

    console.log('Attempt 2: create same docente (should 409)');
    doPost(user, (err2, res2) => {
      if (err2) return console.error('Error:', err2);
      console.log('Result 2:', res2.statusCode, res2.body);
      process.exit(0);
    });
  });
})();
