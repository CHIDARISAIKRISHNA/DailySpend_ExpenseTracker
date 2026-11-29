import { getStore } from "@netlify/blobs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const webpush = require("web-push");

webpush.setVapidDetails(
  "mailto:YOUR_EMAIL@gmail.com",
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

export const config = {
  schedule: "30 16 * * *"
};

export default async () => {
  try {
    const store = getStore("dailyspend-push-subscriptions");
    const result = await store.list();

    const subscriptions = result.blobs || [];

    console.log(`Sending reminders to ${subscriptions.length} devices`);

    const notificationPayload = JSON.stringify({
      title: "DailySpend 🔔",
      body: "Don't forget to add today's expenses! Keep your spending on track.",
      url: "/"
    });

    const sendPromises = subscriptions.map(async (blob) => {
      try {
        const subscription = await store.get(blob.key, {
          type: "json"
        });

        if (!subscription) return;

        await webpush.sendNotification(
          subscription,
          notificationPayload
        );

        console.log("Notification sent successfully:", blob.key);

      } catch (error) {
        console.error("Push failed:", error);

        if (error.statusCode === 404 || error.statusCode === 410) {
          await store.delete(blob.key);
          console.log("Removed expired subscription:", blob.key);
        }
      }
    });

    await Promise.all(sendPromises);

    return new Response("Daily reminders sent", {
      status: 200
    });

  } catch (error) {
    console.error("Daily reminder function error:", error);

    return new Response("Reminder sending failed", {
      status: 500
    });
  }
};