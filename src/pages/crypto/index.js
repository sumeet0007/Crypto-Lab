import Head from 'next/head';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import CryptoCard from '../../components/CryptoCard';

// In-memory cache
let cache = null;
const CACHE_DURATION = 5 * 60 * 1000; // Cache duration: 5 minutes
let cacheTimestamp = 0;

export default function Index() {
  const [cryptos, setCryptos] = useState([]);
  const [filteredCryptos, setFilteredCryptos] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchCryptos = async () => {
      try {
        const currentTime = Date.now();

        // Check if cache is valid
        if (cache && (currentTime - cacheTimestamp < CACHE_DURATION)) {
          if (isMounted) {
            setCryptos(cache);
            setFilteredCryptos(cache);
            setError(null);
          }
        } else {
          const response = await axios.get('/api/crypto');
          const data = response.data;
          if (!Array.isArray(data)) {
            throw new Error('The cryptocurrency provider returned an unexpected response.');
          }

          // Update cache
          cache = data;
          cacheTimestamp = currentTime;

          if (isMounted) {
            setCryptos(data);
            setFilteredCryptos(data);
            setError(null);
          }
        }
      } catch (error) {
        console.error('Error fetching cryptos:', error.message);
        if (isMounted) {
          setError(error.response?.data?.error || error.message || 'Failed to fetch cryptocurrencies.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCryptos();

    const interval = setInterval(() => {
      fetchCryptos(); 
    }, 30000); // Update every 30 seconds

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [retryKey]);

  const handleSearch = (event) => {
    setSearch(event.target.value);
    const filtered = cryptos.filter((crypto) =>
      crypto.name.toLowerCase().includes(event.target.value.toLowerCase())
    );
    setFilteredCryptos(filtered);
  };

  return (
    <div>
      <Head>
        <title>Coin List</title>
        <meta name="description" content="Live cryptocurrency price tracker" />
      </Head>

      <header className='hero-header'>
        <h1>Live Cryptocurrency Price Tracker</h1>
        <input
          type="text"
          placeholder="Search cryptocurrency..."
          value={search}
          onChange={handleSearch}
        />
      </header>

      <main>
        {loading && <p>Loading...</p>}
        {error && (
          <div role="alert">
            <p>Error: {error}</p>
            <button type="button" onClick={() => {
              setLoading(true);
              setRetryKey((key) => key + 1);
            }}>
              Try again
            </button>
          </div>
        )}
        {filteredCryptos.length > 0 && (
          <div>
            <h2>Cryptocurrencies</h2>
            <div className="crypto-cards">
              {filteredCryptos.map((crypto) => (
                <Link key={crypto.id} href={`/crypto/${crypto.id}`} passHref>
                    <CryptoCard crypto={crypto} />
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
