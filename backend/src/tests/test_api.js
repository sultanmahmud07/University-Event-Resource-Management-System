const http = require('http');

const PORT = process.env.PORT || 8000;
const BASE_URL = `http://localhost:${PORT}/api/v1`;

const request = (method, path, data = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const url = `${BASE_URL}${path}`;
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    const req = http.request(`http://localhost:${PORT}${path}`, options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('--- Starting Campus Connect API Automated Tests ---');

  try {
    // 1. Verify health check
    const health = await new Promise((resolve) => {
      http.get(`http://localhost:${PORT}/health`, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => resolve(JSON.parse(data)));
      }).on('error', (e) => resolve({ error: e.message }));
    });

    console.log('Health check status:', health.status || 'Offline');
    if (health.status !== 'OK') {
      console.error('Server is not running. Please start the server first.');
      process.exit(1);
    }

    // 2. Register student
    const studentEmail = `student-${Date.now()}@university.edu`;
    const regResult = await request('POST', '/api/v1/auth/register', {
      name: 'Test Student',
      email: studentEmail,
      password: 'password123',
      role: 'student',
    });
    console.log('Register student outcome:', regResult.status === 201 ? 'SUCCESS ✅' : 'FAIL ❌', regResult.data?.message);

    // 3. Login student
    const loginResult = await request('POST', '/api/v1/auth/login', {
      email: studentEmail,
      password: 'password123',
    });
    const token = loginResult.data?.data?.token;
    console.log('Login student outcome:', loginResult.status === 200 ? 'SUCCESS ✅' : 'FAIL ❌', loginResult.data?.message);

    if (!token) {
      console.error('Token missing, skipping protected route tests.');
      process.exit(1);
    }

    const authHeaders = { Authorization: `Bearer ${token}` };

    // 4. Fetch profile
    const profileResult = await request('GET', `/api/v1/users/${loginResult.data.data.user._id}`, null, authHeaders);
    console.log('Fetch profile outcome:', profileResult.status === 200 ? 'SUCCESS ✅' : 'FAIL ❌');

    // 5. Submit feedback
    const feedbackResult = await request('POST', '/api/v1/feedbacks', {
      rating: 5,
      message: 'Great platform! Smooth navigation and clear styling.',
    }, authHeaders);
    console.log('Submit feedback outcome:', feedbackResult.status === 201 ? 'SUCCESS ✅' : 'FAIL ❌', feedbackResult.data?.message);

    // 6. Fetch events
    const eventsResult = await request('GET', '/api/v1/events');
    console.log('Fetch public events list outcome:', eventsResult.status === 200 ? 'SUCCESS ✅' : 'FAIL ❌');

    console.log('--- API Automated Tests Completed ---');
  } catch (error) {
    console.error('API Verification error:', error);
  }
};

runTests();
