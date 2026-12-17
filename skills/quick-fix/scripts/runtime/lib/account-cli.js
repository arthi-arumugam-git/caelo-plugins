// caelo login, logout, account, guard and prompts. Each returns an exit code: 0 done, 2 could not be done.
import { setTimeout as wait } from "node:timers/promises";
import { callApi } from "./account-api.js";
import { ACCOUNT_ORIGIN } from "./account-release.js";
import { clearSession, loadSession, prepareStore, saveSession, setPrompts } from "./account-store.js";
import { inCi, offersEnabled } from "./after-scan.js";
import { VERSION } from "./version.js";

const ACCOUNT_PAGE = ACCOUNT_ORIGIN + "/account";
const INCLUDED = {
  free: ["Unlimited local scans with full results and fix guidance", "JSON output and the MCP server for your editor"],
  // Same list as the published Guard plan.
  guard: [
    "Up to 5 GitHub repositories, scanned in your own CI",
    "Automatic scans on default-branch pushes and pull requests",
    "New problems only, posted to the pull request",
    "Slack and HTTPS alerts (redacted counts only, no secrets)",
    "Copy-paste fix prompts for Claude Code, Cursor and Codex",
    "Optional pull request gate on new critical findings",
  ],
};
const STILL_FREE = "Local scans keep working without an account.";
const day = (seconds) => (Number.isSafeInteger(seconds) && seconds > 0 && seconds < 8e12 ? new Date(seconds * 1000).toISOString().slice(0, 10) : "unknown date");
const list = (items) => items.map((item) => "  - " + item).join("\n");

function expired() {
  clearSession();
  console.log(`Your sign-in has ended, so this computer is on the Free plan. Sign in again with caelo login. ${STILL_FREE}`);
  return 2;
}

function planNote(guard) {
  if (guard.state === "active") return guard.renews ? `Paid until ${day(guard.paidUntil)}, then renews monthly.` : `Paid until ${day(guard.paidUntil)}. It is not set to renew.`;
  return {
    unconfirmed: "The payment provider could not confirm your Guard subscription just now, so paid services are off. Your subscription itself was not changed. Try again shortly.",
    refunded: "Your Guard payment was refunded, so Guard is off.",
    unpaid: `Your Guard subscription has no confirmed payment for the current period. Check it at ${ACCOUNT_PAGE}`,
    ended: "Your Guard subscription has ended.",
  }[guard.state] ?? null;
}

async function showAccount(session, { offered = false } = {}) {
  let account;
  try { account = await callApi("account", {}, session.token); }
  catch (error) {
    if (error.status === 401) return expired();
    console.log(`Signed in as ${session.username}\nPlan: could not be checked, so paid services are off for now. ${error.message}\n${STILL_FREE}`);
    return 2;
  }
  // Anything but a clear "guard" answer is the free plan.
  const guard = account.guard ?? {};
  const tier = account.tier === "guard" && guard.state === "active" ? "guard" : "free";
  const offerGuard = tier === "free" && guard.available === true && ["none", "ended"].includes(guard.state);
  if (offerGuard !== session.offerGuard) {
    try { saveSession({ ...session, offerGuard }); } catch { /* Only affects whether a note is shown. */ }
  }
  console.log(`Signed in as ${session.username}\nPlan: ${tier === "guard" ? "Caelo Guard (US$249/month)" : "Free"}`);
  const note = planNote(guard);
  if (note) console.log(note);
  console.log(`Includes:\n${list(tier === "guard" ? [...INCLUDED.free, ...INCLUDED.guard] : INCLUDED.free)}`);
  const orders = Array.isArray(account.quickFixes?.orders) ? account.quickFixes.orders : [];
  const words = { paid: "paid", refunded: "refunded" };
  console.log(orders.length
    ? `Quick Fix purchases:\n${list(orders.map((o) => `${day(o.createdAt)}  ${/^order_\w+$/.test(o.orderId) ? o.orderId : "order"}  ${words[o.status] ?? "payment not confirmed"}`))}`
    : "Quick Fix purchases: none");
  if (account.quickFixes?.more) console.log(`Older orders: ${ACCOUNT_ORIGIN}/fix`);
  if (tier === "guard") console.log("Open Guard: caelo guard");
  else if (offerGuard && !offered && offersEnabled()) console.log("Caelo Guard (US$249/month) scans up to 5 GitHub repositories in your own CI on default-branch pushes and pull requests. See: caelo guard");
  return 0;
}

export async function login(options) {
  if (inCi()) {
    console.error("caelo login needs a person to approve it, so it does not run in CI. Scans need no account.");
    return 2;
  }
  let start;
  try {
    prepareStore();
    start = await callApi("device", { platform: { win32: "windows", darwin: "macos", linux: "linux" }[process.platform] ?? "other", version: VERSION.split("-")[0] });
  } catch (error) {
    console.error(`Could not start sign-in. ${error.message} ${STILL_FREE}`);
    return 2;
  }
  if (!/^[B-Z]{4}-[B-Z]{4}$/.test(start.userCode) || typeof start.deviceCode !== "string") {
    console.error("Could not start sign-in. caelo.sh sent an unexpected answer.");
    return 2;
  }
  console.log(`\nOpen ${ACCOUNT_PAGE} in your browser, sign in or create an account, and enter this code:\n\n  ${start.userCode}\n\nOnly enter it on caelo.sh. Waiting for your approval (Ctrl+C to stop)...`);
  const deadline = Date.now() + Math.min(Number(start.expiresIn) || 600, 900) * 1000;
  let interval = Math.min(Math.max(Number(start.interval) || 5, 1), 30);
  while (Date.now() < deadline) {
    await wait(interval * 1000);
    let result;
    try { result = await callApi("token", { deviceCode: start.deviceCode }); }
    catch (error) {
      if (error.code === "slow_down") interval += 5;
      // A dropped connection or a busy server is worth another try until the code expires.
      if (["slow_down", "authorization_pending"].includes(error.code) || error.status === 0 || error.status >= 500 || error.status === 429) continue;
      console.error(error.code === "access_denied" ? "The sign-in was declined on caelo.sh." : "The code expired. Run caelo login for a new one.");
      return 2;
    }
    const previous = loadSession();
    const session = { token: result.token, username: result.username, expiresAt: result.expiresAt, offerGuard: false };
    let saved = null;
    try { saveSession(session); saved = loadSession(); } catch { /* reported below */ }
    if (saved?.token !== session.token) {
      await callApi("logout", {}, session.token).catch(() => {});
      console.error("The sign-in could not be saved privately on this computer, so it was cancelled.");
      return 2;
    }
    if (previous) await callApi("logout", {}, previous.token).catch(() => {});
    console.log("");
    await showAccount(saved, options);
    return 0;
  }
  console.error("The code expired. Run caelo login for a new one.");
  return 2;
}

async function logout() {
  const session = loadSession();
  clearSession();
  if (!session) {
    console.log("Not signed in.");
    return 0;
  }
  try { await callApi("logout", {}, session.token); }
  catch (error) {
    console.log(`Signed out on this computer, but caelo.sh did not confirm it. ${error.message} To end the sign-in there too, choose Sign out all terminals at ${ACCOUNT_PAGE}. It ends by itself on ${day(session.expiresAt)}.`);
    return 2;
  }
  console.log("Signed out.");
  return 0;
}

async function guard() {
  const about = `Caelo Guard, US$249/month:\n${list(INCLUDED.guard)}`;
  const session = loadSession();
  if (!session) {
    console.log(`${about}\nSign in first with caelo login.`);
    return 2;
  }
  let access;
  try { access = await callApi("guard", {}, session.token); }
  catch (error) {
    if (error.status === 401) return expired();
    if (error.status === 402) console.log(`${about}\nOpening it needs an active Caelo Guard subscription. You can subscribe, and cancel, at ${ACCOUNT_PAGE}`);
    else console.log(`Caelo Guard could not be opened. ${error.message} ${STILL_FREE}`);
    return 2;
  }
  if (!/^https:\/\/[\x21-\x7e]{1,4000}$/.test(access.url)) {
    console.log("Caelo Guard could not be opened. caelo.sh sent an unexpected answer.");
    return 2;
  }
  console.log(`Guard is paid until ${day(access.paidUntil)}. Open this private link within 10 minutes, and do not share it:\n${access.url}`);
  return 0;
}

export async function runAccount([command, value]) {
  if (command === "login") return login();
  if (command === "logout") return logout();
  if (command === "guard") return guard();
  if (command === "prompts") {
    try { setPrompts(value === "on"); }
    catch (error) {
      console.error(`${error.message} You can set CAELO_NO_PROMPTS=1 instead.`);
      return 2;
    }
    console.log(value === "on" ? "Sign-in and paid offers are on." : "Sign-in and paid offers are off.");
    return 0;
  }
  const session = loadSession();
  if (session) return showAccount(session);
  console.log(`Not signed in. Plan: Free\nIncludes:\n${list(INCLUDED.free)}\nSign in with caelo login to see purchases and paid plans.`);
  return 0;
}
