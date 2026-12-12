// src/pages/api/crypto/[id].js

import axios from 'axios';

export default async function handler(req, res) {
  const { id, days = '30' } = req.query;
  const allowedDays = ['1', '7', '30', '365'];
  const requestedDays = Array.isArray(days) ? days[0] : days;
  const chartDays = allowedDays.includes(requestedDays) ? requestedDays : '30';

  try {
    const response = await axios.get(`https://api.coingecko.com/api/v3/coins/${id}/market_chart`, {
      params: {
        vs_currency: 'usd',
        days: chartDays,
        localization: false
      }
    });
    res.status(200).json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
