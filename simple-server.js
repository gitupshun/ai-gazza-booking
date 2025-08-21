const express = require('express');
const path = require('path');
const fs = require('fs');

console.log('🤖 AI Gazza - Simple Deployment Version');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// Basic CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Simple file-based storage
const getBookings = () => {
  try {
    const data = fs.readFileSync(path.join(dataDir, 'bookings.json'), 'utf8');
    return JSON.parse(data);
  } catch {
    return {};
  }
};

const saveBookings = (bookings) => {
  fs.writeFileSync(path.join(dataDir, 'bookings.json'), JSON.stringify(bookings, null, 2));
};

// Routes
app.get('/', (req, res) => {
  res.json({
    message: '🤖 AI Gazza is running!',
    status: 'ready',
    version: '1.0.0',
    endpoints: [
      'GET /health - Health check',
      'POST /tool/save_booking - Save booking data',
      'POST /tool/finalise_ticket - Finalise booking',
      'GET /dashboard - Staff dashboard',
      'GET /api/bookings - Get all bookings'
    ]
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    message: 'AI Gazza is ready to take bookings!',
    uptime: process.uptime()
  });
});

// Vapi tool endpoints
app.post('/tool/save_booking', (req, res) => {
  try {
    console.log('📝 Save booking:', req.body);
    
    const { call_id } = req.body;
    if (!call_id) {
      return res.status(400).json({ ok: false, error: 'call_id required' });
    }

    const bookings = getBookings();
    const existing = bookings[call_id] || { call_id, created_at: new Date().toISOString() };
    const updated = { ...existing, ...req.body, updated_at: new Date().toISOString() };
    
    bookings[call_id] = updated;
    saveBookings(bookings);

    console.log('✅ Booking saved for call:', call_id);
    res.json({ ok: true, state: updated });
  } catch (error) {
    console.error('❌ Save booking error:', error);
    res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

app.post('/tool/finalise_ticket', (req, res) => {
  try {
    console.log('🎯 Finalise ticket:', req.body);
    
    const { call_id } = req.body;
    if (!call_id) {
      return res.status(400).json({ ok: false, error: 'call_id required' });
    }

    const bookings = getBookings();
    const booking = bookings[call_id];
    
    if (!booking) {
      return res.status(404).json({ ok: false, error: 'Booking not found' });
    }

    const ticketId = 'T-' + call_id.slice(0, 6);
    console.log('🎫 Ticket created:', ticketId);

    // Log to console (would be Slack/SMS in full version)
    console.log('\n📋 NEW BOOKING FOR STAFF:');
    console.log(`Name: ${booking.caller_name || 'TBD'}`);
    console.log(`Phone: ${booking.mobile || 'TBD'}`);
    console.log(`Service: ${booking.service ? booking.service.join(', ') : 'TBD'}`);
    console.log(`Hair: ${booking.hair_length || '?'} ${booking.hair_texture || ''}`);
    console.log(`Date: ${booking.date_pref || 'TBD'} (${booking.time_bucket || 'TBD'})`);
    console.log(`Stylist: ${booking.stylist_pref || 'Anyone'}`);
    console.log('─'.repeat(40));

    res.json({ 
      ok: true, 
      ticketId,
      message: 'Booking finalised - check console/logs for details'
    });
  } catch (error) {
    console.error('❌ Finalise error:', error);
    res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// Dashboard endpoints
app.get('/api/bookings', (req, res) => {
  try {
    const bookings = getBookings();
    const bookingList = Object.values(bookings).sort((a, b) => 
      new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at)
    );
    
    res.json({
      bookings: bookingList,
      count: bookingList.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Get bookings error:', error);
    res.status(500).json({ error: 'Failed to load bookings' });
  }
});

app.get('/dashboard', (req, res) => {
  const html = `
<!DOCTYPE html>
<html>
<head>
    <title>AI Gazza Dashboard</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: -apple-system, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; }
        .header { background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .bookings { background: white; border-radius: 8px; overflow: hidden; }
        .booking { padding: 20px; border-bottom: 1px solid #eee; }
        .booking:last-child { border-bottom: none; }
        .name { font-size: 1.2em; font-weight: bold; color: #333; }
        .details { margin: 10px 0; color: #666; }
        .service { background: #e3f2fd; padding: 4px 8px; border-radius: 4px; display: inline-block; margin: 2px; }
        .empty { text-align: center; padding: 40px; color: #999; }
        button { background: #4caf50; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🤖 AI Gazza Dashboard</h1>
            <p>INCH Hair Salon Bookings</p>
            <button onclick="loadBookings()">🔄 Refresh</button>
        </div>
        <div class="bookings" id="bookings-container">
            <div class="empty">Loading bookings...</div>
        </div>
    </div>

    <script>
        async function loadBookings() {
            try {
                const response = await fetch('/api/bookings');
                const data = await response.json();
                const container = document.getElementById('bookings-container');
                
                if (data.bookings.length === 0) {
                    container.innerHTML = '<div class="empty">No bookings yet</div>';
                    return;
                }
                
                container.innerHTML = data.bookings.map(booking => \`
                    <div class="booking">
                        <div class="name">\${booking.caller_name || 'Name TBD'}</div>
                        <div class="details">📱 \${booking.mobile || 'Phone TBD'}</div>
                        <div class="details">
                            \${(booking.service || []).map(s => \`<span class="service">\${s}</span>\`).join('')}
                        </div>
                        <div class="details">💇 \${booking.hair_length || '?'} \${booking.hair_texture || ''} hair</div>
                        <div class="details">📅 \${booking.date_pref || 'Date TBD'} (\${booking.time_bucket || 'Time TBD'})</div>
                        <div class="details">👩‍🎤 \${booking.stylist_pref || 'Anyone'}</div>
                        \${booking.notes ? \`<div class="details">📝 \${booking.notes}</div>\` : ''}
                    </div>
                \`).join('');
            } catch (error) {
                console.error('Failed to load bookings:', error);
            }
        }
        
        loadBookings();
        setInterval(loadBookings, 30000); // Refresh every 30 seconds
    </script>
</body>
</html>
  `;
  res.send(html);
});

// Start server
app.listen(port, () => {
  console.log('═'.repeat(50));
  console.log('🤖 AI Gazza Server Started!');
  console.log(`🌐 Server: http://localhost:${port}`);
  console.log(`📊 Dashboard: http://localhost:${port}/dashboard`);
  console.log(`🔧 Health: http://localhost:${port}/health`);
  console.log('═'.repeat(50));
});

module.exports = app;
