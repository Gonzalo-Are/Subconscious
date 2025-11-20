export async function fetchSubscriptionById(id: string) {
    const res = await fetch(`https://your-api.com/subscriptions/${id}`);
  
    if (!res.ok) {
      throw new Error(`Failed to fetch subscription ${id}`);
    }
  
    return res.json();
  }
  