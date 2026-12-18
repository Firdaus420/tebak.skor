export default async function handler(req, res) {
  // Set header CORS agar aman dipanggil dari frontend sendiri
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { endpoint } = req.query;
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'FOOTBALL_DATA_API_KEY belum diatur di Environment Variables Vercel.' });
  }

  // Whitelist endpoint yang diizinkan (jadwal & klasemen)
  const allowedPaths = [
    /^competitions\/[A-Z0-9]+\/matches$/,
    /^competitions\/[A-Z0-9]+\/standings$/,
    /^matches$/
  ];

  if (!endpoint || !allowedPaths.some((regex) => regex.test(endpoint))) {
    return res.status(400).json({ error: 'Endpoint tidak valid.' });
  }

  try {
    const queryParams = new URLSearchParams();
    if (req.query.status) queryParams.append('status', req.query.status);
    if (req.query.dateFrom) queryParams.append('dateFrom', req.query.dateFrom);
    if (req.query.dateTo) queryParams.append('dateTo', req.query.dateTo);

    const qs = queryParams.toString();
    const url = `https://api.football-data.org/v4/${endpoint}${qs ? `?${qs}` : ''}`;

    const response = await fetch(url, {
      headers: { 'X-Auth-Token': apiKey }
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: 'Gagal menghubungi API Football-Data.org', detail: err.message });
  }
}
