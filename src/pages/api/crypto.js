/* eslint-disable no-undef */
import axios from 'axios';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const options = {
      method: 'GET',
      url: 'https://api.coingecko.com/api/v3/coins/markets',
      params: {
        vs_currency: 'usd'
      },
      headers: {
        accept: 'application/json',
        ...(process.env.COINGECKO_API_KEY && {
          'x-cg-demo-api-key': process.env.COINGECKO_API_KEY
        })
      },
      timeout: 10000
    };

    const response = await axios.request(options);
    if (!Array.isArray(response.data)) {
      console.error('CoinGecko returned an unexpected cryptocurrency list response');
      return res.status(502).json({ error: 'The cryptocurrency provider returned an unexpected response.' });
    }

    res.status(200).json(response.data);
  } catch (error) {
    const upstreamStatus = error.response?.status;
    const status = upstreamStatus === 429 ? 429 : 502;
    let message = 'Could not reach the cryptocurrency provider. Please try again.';

    if (upstreamStatus === 401 || upstreamStatus === 403) {
      message = 'The cryptocurrency provider rejected the API credentials. Check the server-side CoinGecko API key.';
    } else if (upstreamStatus === 429) {
      message = 'The cryptocurrency provider is rate-limiting requests. Please wait a moment and try again.';
    } else if (error.code === 'ECONNABORTED') {
      message = 'The cryptocurrency provider took too long to respond. Please try again.';
    }

    console.error('CoinGecko request failed:', {
      status: upstreamStatus,
      code: error.code
    });
    return res.status(status).json({ error: message });
  }
}
