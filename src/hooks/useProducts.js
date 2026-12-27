import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { SAMPLE_PRODUCTS } from '../lib/seedProducts';

export function useProducts() {
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [usingFallback, setUsingFallback] = useState(!isFirebaseConfigured);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setProducts(SAMPLE_PRODUCTS);
      setLoading(false);
      setUsingFallback(true);
      return undefined;
    }

    const q = query(collection(db, 'products'), orderBy('name', 'asc'));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          // Until owner adds or seeds products in /admin, display clearly labeled Sample items.
          setProducts(SAMPLE_PRODUCTS);
          setUsingFallback(true);
        } else {
          const list = snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          }));
          setProducts(list);
          setUsingFallback(false);
        }
        setLoading(false);
        setError('');
      },
      (err) => {
        console.warn('Products snapshot error:', err?.message);
        setProducts(SAMPLE_PRODUCTS);
        setUsingFallback(true);
        setError(err?.message || 'Could not load live products.');
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  return { products, loading, usingFallback, error };
}
