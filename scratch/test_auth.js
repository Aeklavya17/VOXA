async function testAuth() {
  const baseUrl = 'http://localhost:5000/api';
  const timestamp = Date.now();
  
  try {
    console.log('Testing Registration...');
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        handle: 'testuser_' + timestamp,
        email: 'test_' + timestamp + '@example.com',
        password: 'password123'
      })
    });
    const regData = await regRes.json();
    console.log('Registration Response:', JSON.stringify(regData, null, 2));
    
    if (regData.success) {
      console.log('Testing Login...');
      const loginRes = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regData.user.email,
          password: 'password123'
        })
      });
      const loginData = await loginRes.json();
      console.log('Login Response:', JSON.stringify(loginData, null, 2));
    }
    
  } catch (err) {
    console.error('Error:', err.message);
  }
}

testAuth();
