/* eslint-disable no-undef */
import { useEffect, useState } from 'react';
import { useRef } from 'react';
import axios from 'axios';
import styles from '../styles/NewsPage.module.css';
import Head from 'next/head';

const PAGE_SIZE = 12;

const Index = () => {
  const [news, setNews] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [retryKey, setRetryKey] = useState(0);
  const loadMoreRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const fetchNews = async () => {
      setLoading(true);
      setError(null);

      try {
        const apiKey = process.env.NEXT_PUBLIC_TOKEN_INSIGHT;
        const response = await axios.get(
          `https://api.tokeninsight.com/api/v1/news/list`, {
            headers: {
              "accept": "application/json",
              "TI_API_KEY": apiKey
            }
          }
        );

        const articles = response.data?.data?.items;
        if (!Array.isArray(articles)) {
          throw new Error('The news provider returned an unexpected response.');
        }

        if (isMounted) {
          setNews(articles);
          setVisibleCount(PAGE_SIZE);
        }
      } catch (error) {
        console.error('Error fetching news:', error);
        if (isMounted) {
          setError(error.response?.data?.message || error.message || 'Failed to fetch news.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchNews();

    return () => {
      isMounted = false;
    };
  }, [retryKey]);

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || loading || error || visibleCount >= news.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((current) => Math.min(current + PAGE_SIZE, news.length));
        }
      },
      { rootMargin: '250px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [error, loading, news.length, visibleCount]);

  const loadMore = () => {
    setVisibleCount((current) => Math.min(current + PAGE_SIZE, news.length));
  };

  return (
    <>
    <Head>
      <title>News - The Crypto Lab</title>
      <meta name="description" content="About CoinChain, built by Sumeet Sonawane for The Selection Lab" />
    </Head>
    <header className='hero-header'>
      <h1>Crypto News</h1>
    </header>
    <div className={styles.news}>
      {loading && news.length === 0 && <p className={styles.status}>Loading news...</p>}
      {error && (
        <div className={styles.status} role="alert">
          <p>Could not load news: {error}</p>
          <button type="button" className={styles.loadMoreButton} onClick={() => setRetryKey((key) => key + 1)}>
            Try again
          </button>
        </div>
      )}
      {!loading && !error && news.length === 0 && (
        <p className={styles.status}>No news articles are available right now.</p>
      )}
      {news.length > 0 && (
        <>
          <div className={styles.newsGrid}>
            {news.slice(0, visibleCount).map((article, index) => (
              <article key={article.url || `${article.timestamp}-${index}`} className={styles.newsCard}>
                <div className={styles.newsImageContainer}>
                  <img
                    src={article.image_url || '/bitcoin.jpg'}
                    alt=""
                    className={styles.newsImage}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className={styles.newsContent}>
                  <h2>{article.title}</h2>
                  {article.description && <p>{article.description}</p>}
                  <p className={styles.newsMeta}>
                    <span>{new Date(article.timestamp).toLocaleDateString()}</span> | <span>tokeninsight.com</span>
                  </p>
                  <a href={article.url} target="_blank" rel="noopener noreferrer">
                    Read more
                  </a>
                </div>
              </article>
            ))}
          </div>
          {visibleCount < news.length && (
            <div className={styles.pagination}>
              <span className={styles.resultsCount}>
                Showing {visibleCount} of {news.length} articles
              </span>
              <div ref={loadMoreRef} className={styles.loadMoreSentinel}>
                <button type="button" className={styles.loadMoreButton} onClick={loadMore}>
                  Load more
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
    </>
  );
};

export default Index;
