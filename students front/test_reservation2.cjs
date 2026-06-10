

async function test() {
  const loginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@stutools.com', password: 'Admin@123456' }) // Assume admin is premium
  });
  const { token } = await loginRes.json();
  
  if (!token) {
    console.log("Login failed");
    return;
  }

  const reserveRes = await fetch('http://localhost:5000/api/payments/subscriptions/create', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  
  const text = await reserveRes.text();
  console.log("Response:", reserveRes.status, text);

  const today = new Date().toISOString().split('T')[0];
  const maxDateObj = new Date();
  maxDateObj.setDate(maxDateObj.getDate() + 5);
  const maxDate = maxDateObj.toISOString().split('T')[0];

  const payload = {
    ToolId: toolToReserve.toolId,
    StartDate: new Date(today).toISOString(),
    EndDate: new Date(maxDate).toISOString(),
    Notes: 'Test reservation'
  };
  console.log("Payload:", payload);

  const reserveRes = await fetch('http://localhost:5000/api/reservations', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  
  const text = await reserveRes.text();
  console.log("Response:", reserveRes.status, text);
}

test();
