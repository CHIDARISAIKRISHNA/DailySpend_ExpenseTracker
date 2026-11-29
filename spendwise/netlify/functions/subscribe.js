
import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const subscription = await req.json();

    if (!subscription?.endpoint || !subscription?.keys) {
      return new Response("Invalid subscription", { status: 400 });
    }

    const store = getStore("dailyspend-push-subscriptions");

    // Unique key for each subscription
    const key = Buffer.from(subscription.endpoint).toString("base64url");

    await store.set(key, JSON.stringify(subscription));

    return new Response(
      JSON.stringify({ success: true }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  } catch (error) {
    console.error("Subscription error:", error);

    return new Response("Subscription failed", { status: 500 });
  }
};
