import React, { useEffect, useState } from 'react';
import api from '../api/subscriptions'; // adjust path if needed
import { useToast } from './ToastProvider'; // optional if you have ToastProvider; otherwise remove and use alert()

export default function EditSubscriptionModal({ subscription, onClose, onUpdated, onDeleted }) {
  const [form, setForm] = useState({
    name: '',
    price: '',
    billingCycle: '',
    nextPayment: ''
  });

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
          <button onClick={() => onClose()}>Cancel</button>
          {/* Save/Delete handlers will be added in Commit 3 */}
        </div>
      </div>
    </div>
  );
}
