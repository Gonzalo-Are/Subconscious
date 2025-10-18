// inside SubscriptionList.jsx
const [items, setItems] = useState([]);

const handleUpdated = (id, updatedData) => {
  setItems(prev => prev.map(it => (it.id === id ? { ...it, ...updatedData } : it)));
};

const handleDeleted = (id) => {
  setItems(prev => prev.filter(it => it.id !== id));
};

// pass to item
<SubscriptionItem
  key={sub.id}
  subscription={sub}
  onUpdated={handleUpdated}
  onDeleted={handleDeleted}
/>
