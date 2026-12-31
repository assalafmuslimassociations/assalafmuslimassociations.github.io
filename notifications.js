// Add to your website. Call enableNotifications() from a button tap.
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getMessaging, getToken } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging.js";

const firebaseConfig = {
  apiKey: "AIzaSyB9B2KET49yc4s4S6JhIRy8TcGZIKG8rdM",
  authDomain: "assalaf-45d49.firebaseapp.com",
  projectId: "assalaf-45d49",
  storageBucket: "assalaf-45d49.firebasestorage.app",
  messagingSenderId: "512164967258",
  appId: "1:512164967258:web:6545bc466dfc21c1937963",
};
const VAPID_KEY = "BCdbKcjpNpTMX-xdubhNQDsROgNhfGDE9faeNNqTh6lHEBQkf5W3Ic48YiCXwWm0AIK5w4rUmYFEpnAfLgyBlrU";
const WORKER_URL = "https://billowing-disk-01cb.sembusimuhamad4.workers.dev";

const app = () => getApps()[0] || initializeApp(firebaseConfig);

export async function enableNotifications() {
  const user = getAuth(app()).currentUser;
  if (!user) return alert("Please sign in first");
  if (await Notification.requestPermission() !== "granted") return;
  const registration = await navigator.serviceWorker.register(
    "/firebase-messaging-sw.js",
    { scope: "/firebase-cloud-messaging-push-scope" });
  const sw = registration.installing || registration.waiting;
  if (sw) await new Promise(r => sw.addEventListener("statechange",
    () => sw.state === "activated" && r()));
  const token = await getToken(getMessaging(app()),
    { vapidKey: VAPID_KEY, serviceWorkerRegistration: registration });
  console.log("TOKEN:", token);
  const res = await fetch(WORKER_URL + "/subscribe", {
    method: "POST",
    body: JSON.stringify({ token, idToken: await user.getIdToken() }),
  });
  alert(res.ok ? "Notifications are on" : "Something went wrong: " + await res.text());
  return res.ok;
}
