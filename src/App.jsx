import { useEffect, useState } from 'react';

function ItemList({ items, onSelect }) {
  if (items.length === 0) return <p>No items yet.</p>;
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button type="button" onClick={() => onSelect(item)}>
            {item.name}
          </button>
        </li>
      ))}
    </ul>
  );
}

function ItemDetail({ item, onBack }) {
  return (
    <section>
      <h2>Item details</h2>
      <p>ID: {item.id}</p>
      <p>Price: ${item.price}</p>
      <button type="button" onClick={onBack}>Back to list</button>
    </section>
  );
}

function AddItemForm({ onAdd }) {
  const [name, setName] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setProblem('Name cannot be empty.');
      return;
    }
    setProblem('');
    setBusy(true);
    try {
      await onAdd(name.trim());
      setName('');
    } catch (err) {
      setProblem(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="item-name">Name</label>{' '}
      <input id="item-name" value={name} onChange={(e) => setName(e.target.value)} />{' '}
      <button type="submit" disabled={busy}>Add item</button>
      {problem && <p role="alert" style={{ color: 'crimson' }}>{problem}</p>}
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch('/api/items', { signal: controller.signal });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        setItems(await res.json());
      } catch (e) {
        if (e.name !== 'AbortError') setError(e.message || 'Something went wrong');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, []);

  async function addItem(name) {
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    if (!res.ok) throw new Error('Could not save the item.');
    const created = await res.json();
    setItems((prev) => [...prev, created]);
  }

  return (
    <div style={{ maxWidth: 480, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h1>Items</h1>

      {loading && <p role="status">Loading...</p>}
      {error && <p role="alert">Error: {error}</p>}

      {!loading && !error && (
        selected ? (
          <ItemDetail item={selected} onBack={() => setSelected(null)} />
        ) : (
          <>
            <ItemList items={items} onSelect={setSelected} />
            <AddItemForm onAdd={addItem} />
          </>
        )
      )}
    </div>
  );
}