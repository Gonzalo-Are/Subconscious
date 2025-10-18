import React, { useEffect, useState } from 'react';
import api from '../api/subscriptions'; // previously added
import { useToast } from './ToastProvider'; // optional - if not present, use alert()

export default function EditSubscriptionModal({ subscription, onClose, onUpdated, onDeleted }) {
  const { showToast } = useToast ? useToast() : { showToast: (m) => alert(m) }; // fallback to alert
  const [form, setForm] = useState({ name: '', price: '', billingCycle: '', nextPayment: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (subscription) {
      setForm({
        name: subscription.name || '',
        price: subscription.price || '',
        billingCycle: subscription.billingCycle || '',
        nextPayment: subscription.nextPayment || ''
      });
    }
  }, [subscription]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await api.updateSubscription(subscription.id, form);
      showToast && showToast('Subscription saved');
      if (onUpdated) onUpdated(subscription.id, updated);
      onClose && onClose();
    } catch (err) {
      console.error(err);
      showToast && showToast('Save failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this subscription?')) return;
    setIsDeleting(true);
    try {
      await api.deleteSubscription(subscription.id);
      showToast && showToast('Subscription deleted');
      if (onDeleted) onDeleted(subscription.id);
      onClose && onClose();
    } catch (err) {
      console.error(err);
      showToast && showToast('Delete failed');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <h3>Edit Subscription</h3>

        <label>
          Name
          <input name="name" value={form.name} onChange={handleChange} />
        </label>

        <label>
          Price
          <input name="price" value={form.price} onChange={handleChange} />
        </label>

        <label>
          Billing Cycle
          <input name="billingCycle" value={form.billingCycle} onChange={handleChange} />
        </label>

        <label>
          Next Payment
          <input name="nextPayment" value={form.nextPayment} onChange={handleChange} />
        </label>

        <div className="modal-actions">
          <button onClick={handleSave} disabled={isSaving || isDeleting}>
            {isSaving ? 'Saving…' : 'Save'}
          </button>

          <button onClick={handleDelete} disabled={isDeleting || isSaving}>
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>

          <button onClick={onClose} disabled={isSaving || isDeleting}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
