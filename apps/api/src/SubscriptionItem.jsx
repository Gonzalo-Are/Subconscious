// inside SubscriptionItem.jsx (example)
import React from 'react';
import EditSubscriptionModal from './EditSubscriptionModal'; // will be created next

export default function SubscriptionItem({ subscription, onUpdated, onDeleted }) {
  const [showEdit, setShowEdit] = React.useState(false);

  return (
    <div className="subscription-row">
      <div className="subscription-info">
        <div className="name">{subscription.name}</div>
        <div className="price">${subscription.price}</div>
        <div className="cycle">{subscription.billingCycle}</div>
        <div className="next">{subscription.nextPayment}</div>
      </div>

      <div className="subscription-actions">
        <button onClick={() => setShowEdit(true)}>Edit</button>
        {/* other actions */}
      </div>

      {showEdit && (
        <EditSubscriptionModal
          subscription={subscription}
          onClose={() => setShowEdit(false)}
          onUpdated={onUpdated}
          onDeleted={onDeleted}
        />
      )}
    </div>
  );
}
