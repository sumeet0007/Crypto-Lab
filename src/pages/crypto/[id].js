import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Chart from '../../components/Chart';
import styles from '../../styles/CryptoDetail.module.css';

const cache = new Map();
const CACHE_DURATION = 10 * 60 * 1000;
const timeRanges = [
  { label: '1D', days: '1' },
  { label: '7D', days: '7' },
  { label: '1M', days: '30' },
  { label: '1Y', days: '365' },
];

const formatCurrency = (value) =>
  value == null
    ? '-'
    : Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: value < 1 ? 6 : 2 });

const formatNumber = (value) =>
  value == null ? '-' : Number(value).toLocaleString('en-US');

export default function CryptoDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [cryptoData, setCryptoData] = useState(null);
  const [coinDetails, setCoinDetails] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [selectedRange, setSelectedRange] = useState(timeRanges[2]);

  useEffect(() => {
    if (!id) return;

    const fetchDetails = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await axios.get('https://api.coingecko.com/api/v3/coins/markets', {
          params: {
            vs_currency: 'usd',
            ids: id,
            order: 'market_cap_desc',
            per_page: 1,
            page: 1,
            sparkline: false,
          },
        });

        setCoinDetails(response.data[0] || null);
      } catch {
        setError('Market details are temporarily unavailable.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  useEffect(() => {
    if (!id) return;

    const fetchChart = async () => {
      const cacheKey = `${id}-${selectedRange.days}`;
      setError(null);
      setChartLoading(true);

      try {
        const now = Date.now();
        const cached = cache.get(cacheKey);

        if (cached && now - cached.timestamp < CACHE_DURATION) {
          setCryptoData(cached.data);
        } else {
          const response = await axios.get(`/api/crypto/${id}`, {
            params: { days: selectedRange.days },
          });

          cache.set(cacheKey, { data: response.data, timestamp: now });
          setCryptoData(response.data);
        }
      } catch {
        setError('The price chart is temporarily unavailable.');
      } finally {
        setChartLoading(false);
      }
    };

    fetchChart();
  }, [id, selectedRange]);

  const change = coinDetails?.price_change_percentage_24h;
  const isPositive = change == null || change >= 0;

  return (
    <>
      <Head>
        <title>{coinDetails?.name || id || 'Cryptocurrency'} - The Crypto Lab</title>
        <meta name="description" content={`Market data and price chart for ${coinDetails?.name || id || 'this cryptocurrency'}`} />
      </Head>

      <main className={styles.page}>
        <div className={styles.breadcrumb}>
          <Link href="/crypto">Cryptocurrencies</Link>
          <span>/</span>
          <span>{coinDetails?.name || id}</span>
        </div>

        {loading && !coinDetails ? (
          <div className={styles.loadingPanel}>Loading market data...</div>
        ) : (
          <>
            <section className={styles.assetHeader}>
              <div className={styles.assetIdentity}>
                {coinDetails?.image ? (
                  <img src={coinDetails.image} alt="" className={styles.assetImage} />
                ) : (
                  <span className={styles.assetPlaceholder}>{id?.[0]?.toUpperCase()}</span>
                )}
                <div>
                  <p className={styles.assetName}>{coinDetails?.name || id}</p>
                  <p className={styles.assetSymbol}>{coinDetails?.symbol?.toUpperCase()} {coinDetails?.market_cap_rank ? `#${coinDetails.market_cap_rank}` : ''}</p>
                </div>
              </div>
              <div className={styles.assetPrice}>
                <p className={styles.price}>{formatCurrency(coinDetails?.current_price)}</p>
                {change != null && (
                  <p className={`${styles.change} ${isPositive ? styles.positive : styles.negative}`}>
                    {isPositive ? '+' : ''}{Number(change).toFixed(2)}% today
                  </p>
                )}
              </div>
            </section>

            {error && <div className={styles.errorBanner}>{error}</div>}

            <section className={styles.metricGrid} aria-label="Key market metrics">
              <article className={styles.metricCard}>
                <span>Market cap</span>
                <strong>{formatCurrency(coinDetails?.market_cap)}</strong>
              </article>
              <article className={styles.metricCard}>
                <span>24h volume</span>
                <strong>{formatCurrency(coinDetails?.total_volume)}</strong>
              </article>
              <article className={styles.metricCard}>
                <span>24h high</span>
                <strong>{formatCurrency(coinDetails?.high_24h)}</strong>
              </article>
              <article className={styles.metricCard}>
                <span>24h low</span>
                <strong>{formatCurrency(coinDetails?.low_24h)}</strong>
              </article>
            </section>

            <section className={styles.dashboardGrid}>
              <article className={styles.chartCard}>
                <div className={styles.chartHeader}>
                  <div>
                    <span className={styles.sectionLabel}>Price performance</span>
                    <h1>{coinDetails?.name || id} price chart</h1>
                  </div>
                  <div className={styles.rangeTabs} aria-label="Chart time range">
                    {timeRanges.map((range) => (
                      <button
                        type="button"
                        key={range.days}
                        className={selectedRange.days === range.days ? styles.rangeActive : ''}
                        aria-pressed={selectedRange.days === range.days}
                        onClick={() => setSelectedRange(range)}
                      >
                        {range.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={styles.chartArea}>
                  {chartLoading && <div className={styles.chartStatus}>Updating chart...</div>}
                  {cryptoData?.prices ? <Chart data={cryptoData} /> : !chartLoading && <div className={styles.chartStatus}>No chart data available</div>}
                </div>
              </article>

              <aside className={styles.detailsCard}>
                <h2>Market details</h2>
                <dl>
                  <div><dt>Circulating supply</dt><dd>{formatNumber(coinDetails?.circulating_supply)}</dd></div>
                  <div><dt>Total supply</dt><dd>{formatNumber(coinDetails?.total_supply)}</dd></div>
                  <div><dt>Maximum supply</dt><dd>{formatNumber(coinDetails?.max_supply)}</dd></div>
                  <div><dt>All-time high</dt><dd>{formatCurrency(coinDetails?.ath)}</dd></div>
                  <div><dt>ATH change</dt><dd>{coinDetails?.ath_change_percentage == null ? '-' : `${Number(coinDetails.ath_change_percentage).toFixed(2)}%`}</dd></div>
                  <div><dt>All-time low</dt><dd>{formatCurrency(coinDetails?.atl)}</dd></div>
                </dl>
              </aside>
            </section>
          </>
        )}
      </main>
    </>
  );
}
