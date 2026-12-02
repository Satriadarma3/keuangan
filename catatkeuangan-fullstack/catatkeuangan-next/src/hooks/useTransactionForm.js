import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { getCategories } from '../api/categories';
import { getWallets } from '../api/wallets';
import { createTransaction } from '../api/transactions';
import { todayLocal } from '../utils/format';

export function useTransactionForm({ onDone } = {}) {
  const router = useRouter();
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [walletId, setWalletId] = useState('');
  const [date, setDate] = useState(todayLocal);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [allCategories, setAllCategories] = useState([]);
  const [wallets, setWallets] = useState([]);

  useEffect(() => {
    let off = false;
    Promise.all([getCategories(), getWallets()])
      .then(([c, w]) => {
        if (off) return;
        setAllCategories(c);
        setWallets(w);
        setWalletId((prev) => prev || w[0]?.id || '');
      })
      .catch((e) => !off && setError(e.message));
    return () => {
      off = true;
    };
  }, []);

  const categories = useMemo(() => allCategories.filter((c) => c.type === type), [allCategories, type]);

  useEffect(() => {
    if (!categories.some((c) => c.id === categoryId)) setCategoryId(categories[0]?.id || '');
  }, [categories, categoryId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!walletId || !categoryId) {
      setError('Pilih dompet dan kategori terlebih dahulu.');
      return;
    }
    if (!(Number(amount) > 0)) {
      setError('Jumlah harus lebih besar dari 0.');
      return;
    }
    setSaving(true);
    try {
      const tx = await createTransaction({ type, amount: Number(amount), categoryId, walletId, date, note });
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(
          'ck_last_tx',
          JSON.stringify({
            type: tx.type,
            amount: tx.amount,
            category: tx.categoryName,
            walletId: tx.walletId,
            walletName: tx.walletName,
            date: tx.date,
            note: tx.note,
          })
        );
      }
      onDone?.();
      router.push('/sukses');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan transaksi.');
    } finally {
      setSaving(false);
    }
  }

  return {
    type, setType, amount, setAmount, categories, categoryId, setCategoryId,
    wallets, walletId, setWalletId, date, setDate, note, setNote, saving, error, handleSubmit,
  };
}

