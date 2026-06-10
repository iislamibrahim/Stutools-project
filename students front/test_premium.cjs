
async function run() {
  const loginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@stutools.com', password: 'Password123!' })
  });
  const loginData = await loginRes.json();
  const token = loginData.token;

  const reserveRes = await fetch('http://localhost:5000/api/payments/subscriptions/create', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  
  const text = await reserveRes.text();
  console.log("Response:", reserveRes.status, text);
}
run();
