const $ = (id) => document.getElementById(id);
let wallet = null, paymentMode = "send", isVoicePayment = false, recognition = null, showAll = false;

async function api(url, options = {}) {
  const response = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}
const money = (n) => "₹" + Number(n).toLocaleString("en-IN", {minimumFractionDigits:2, maximumFractionDigits:2});
function render() {
  $("balance").textContent = money(wallet.balance);
  $("sideName").textContent = wallet.profile.name;
  $("greetingName").textContent = wallet.profile.name.split(" ")[0];
  const txs = wallet.transactions;
  const visible = showAll ? txs : txs.slice(0, 5);
  $("transactionList").innerHTML = visible.map(t => {
    const incoming = t.amount > 0;
    const icon = t.category === "Voice payment" ? "♬" : incoming ? "＋" : "↗";
    const date = new Date(t.date).toLocaleDateString("en-IN", {day:"2-digit",month:"short"});
    return `<div class="transaction"><div class="tx-main"><div class="tx-icon">${icon}</div><div><b>${escapeHtml(t.title)}</b><small>${escapeHtml(t.category)}</small></div></div><div class="tx-date">${date}</div><div class="tx-amount ${incoming ? "positive" : ""}">${incoming ? "+" : "−"}${money(Math.abs(t.amount))}</div></div>`;
  }).join("") || '<p class="subheading">No transactions yet.</p>';
  $("received").textContent = money(txs.filter(t => t.amount > 0).reduce((s,t)=>s+t.amount,0));
  $("sent").textContent = money(Math.abs(txs.filter(t => t.amount < 0).reduce((s,t)=>s+t.amount,0)));
  $("viewAll").textContent = showAll ? "Show less ↑" : "View all →";
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
async function refresh() { wallet = await api("/api/wallet"); render(); }
function openModal(mode) {
  paymentMode = mode; isVoicePayment = mode === "voice";
  $("modalTitle").textContent = mode === "topup" ? "Add money" : mode === "voice" ? "Voice payment" : "Send money";
  $("modalDesc").textContent = mode === "topup" ? "Add funds to your demo wallet." : mode === "voice" ? "Speak your payment, review the details and confirm." : "Transfer money securely to another person.";
  $("modalSymbol").textContent = mode === "topup" ? "＋" : mode === "voice" ? "♬" : "↗";
  $("recipient").parentElement.style.display = mode === "topup" ? "none" : "block";
  $("pin").parentElement.style.display = "block";
  $("voiceInline").style.display = mode === "voice" ? "flex" : "none";
  $("transcript").textContent = "";
  $("recipient").value = ""; $("amount").value = ""; $("pin").value = ""; $("formError").textContent = "";
  $("paymentForm").style.display = "block"; $("successState").style.display = "none";
  $("modalBackdrop").classList.add("show");
}
function closeModal() { stopListening(); $("modalBackdrop").classList.remove("show"); }
function toast(message) { $("toast").textContent = message; $("toast").classList.add("show"); setTimeout(()=>$("toast").classList.remove("show"),2600); }
async function startListening() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) { $("voiceStatus").textContent = "Voice recognition is not supported here. Try Chrome on desktop or Android."; return; }
  if (!recognition) {
    recognition = new SpeechRecognition(); recognition.lang = "en-IN"; recognition.interimResults = false; recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const phrase = event.results[0][0].transcript;
      $("transcript").textContent = 'Heard: "' + phrase + '"';
      parseVoice(phrase);
      $("voiceStatus").textContent = "Please review the recipient and amount below.";
      $("micButton").textContent = "Listen again";
    };
    recognition.onerror = (event) => { $("voiceStatus").textContent = event.error === "not-allowed" ? "Microphone permission was blocked. Allow it in browser settings." : "Could not hear that clearly. Please try again."; $("micButton").textContent = "Try again"; };
    recognition.onend = () => { $("micButton").disabled = false; };
  }
  try { $("micButton").disabled = true; $("micButton").textContent = "Listening…"; $("voiceStatus").textContent = "Listening. Say: Pay 250 to Priya"; recognition.start(); }
  catch { $("micButton").disabled = false; $("micButton").textContent = "Try again"; }
}
function stopListening() { if (recognition) { try { recognition.stop(); } catch {} } }
function parseVoice(phrase) {
  const text = phrase.toLowerCase().replace(/,/g, "");
  const amountMatch = text.match(/(?:rupees?\s*)?(\d+(?:\.\d{1,2})?)/);
  let recipient = text.replace(/\b(pay|send|transfer|rupees?|rs|to|please|the|amount)\b/g, " ").replace(/\d+(?:\.\d{1,2})?/g, " ").replace(/\s+/g, " ").trim();
  if (amountMatch) $("amount").value = amountMatch[1];
  if (recipient) $("recipient").value = recipient.replace(/\b\w/g, c => c.toUpperCase());
}
$("addMoney").onclick = () => openModal("topup");
$("sendMoney").onclick = () => openModal("send");
$("voiceAction").onclick = $("startVoice").onclick = () => openModal("voice");
$("closeModal").onclick = closeModal;
$("modalBackdrop").addEventListener("click", e => { if (e.target === $("modalBackdrop")) closeModal(); });
$("micButton").onclick = startListening;
$("viewAll").onclick = () => { showAll = !showAll; render(); };
$("copyId").onclick = async () => { try { await navigator.clipboard.writeText(wallet.profile.walletId); toast("Wallet ID copied."); } catch { toast("Wallet ID: " + wallet.profile.walletId); } };
$("helpBtn").onclick = () => toast("Demo support: hello@novawallet.example");
$("doneButton").onclick = closeModal;

$("paymentForm").onsubmit = async (e) => {
  e.preventDefault(); $("formError").textContent = "";
  const amount = Number($("amount").value), pin = $("pin").value;
  try {
    if (paymentMode === "topup") {
      const result = await api("/api/topup", {method:"POST", body:JSON.stringify({amount})});
      await refresh(); $("paymentForm").style.display = "none"; $("successState").style.display = "block";
      $("successText").textContent = `${money(amount)} has been added. New balance: ${money(result.balance)}.`; $("modalTitle").textContent = "Wallet updated"; return;
    }
    const recipient = $("recipient").value.trim();
    if (!recipient || !amount || !pin) { $("formError").textContent = "Please complete all fields."; return; }
    if (!confirm(`Confirm demo payment of ${money(amount)} to ${recipient}?`)) return;
    const result = await api("/api/pay", {method:"POST", body:JSON.stringify({recipient, amount, pin, voice:isVoicePayment})});
    await refresh(); $("paymentForm").style.display = "none"; $("successState").style.display = "block";
    $("successText").textContent = `${money(amount)} sent to ${recipient}. Remaining balance: ${money(result.balance)}.`; $("modalTitle").textContent = "Payment complete";
  } catch (error) { $("formError").textContent = error.message; }
};
refresh().catch(() => toast("Could not connect to the wallet server. Run npm start and refresh."));
