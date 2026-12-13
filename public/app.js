let currentPick = null;
let locationChecked = false;
let productChecked = false;

async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const res = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    alert("ログイン失敗");
    return;
  }
  const data = await res.json();
  localStorage.setItem("token", data.token);
  alert("ログイン成功");
  loadNextPick();
}

function logout() {
  localStorage.removeItem("token");
  alert("ログアウトしました");
  location.reload();
}

async function loadNextPick() {
  const token = localStorage.getItem("token");
  const res = await fetch("/api/picks/next", {
    headers: { Authorization: "Bearer " + token },
  });
  if (!res.ok) {
    card.innerHTML = "<h2>ログインしてください</h2>";
    return;
  }
  currentPick = await res.json();
  const card = document.getElementById("pick-card");
  if (!currentPick) {
    card.innerHTML = "<h2>作業完了</h2>";
    return;
  }
  card.innerHTML = `
  <h2>${currentPick.location}</h2>
  <p>${currentPick.product}</p>
  <p>${currentPick.qty}個</p>
  `;
}

function speakCurrentPick() {
  if (!currentPick) return;
  const text = `
  ${currentPick.location}
  へ移動してください。
  ${currentPick.product}
  を
  ${currentPick.qty}
  個ピッキングしてください。
  `;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  speechSynthesis.speak(utterance);
}

async function completePick() {
  if (!locationChecked || !productChecked) {
    alert("棚と商品を確認してください");
    return;
  }
  if (!currentPick) return;
  const res = await fetch(`/api/picks/${currentPick.id}/complete`, {
    method: "POST",
  });
  console.log(res.status);
  await loadNextPick();
  locationChecked = false;
}

async function checkLocation() {
  const checkDigit = document.getElementById("check-digit").value;
  const res = await fetch("/api/check-location", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: currentPick.id,
      checkDigit,
    }),
  });
  const result = await res.json();
  if (!result.success) {
    alert("棚が違います");
    return;
  }
  locationChecked = true;
  alert("棚確認OK");
}

async function voiceCheckLocation() {
  const recognition = new webkitSpeechRecognition();
  recognition.lang = "ja-JP";
  recognition.start();
  recognition.onresult = async (event) => {
    const spokenText = event.results[0][0].transcript;
    const normalizedText = spokenText.replace(/\D/g, "");
    document.getElementById("voice-result").textContent =
      `認証結果: ${normalizedText}`;
    await verifyCheckDigit(normalizedText);
  };
}

async function verifyCheckDigit(checkDigit) {
  const res = await fetch("/api/check-location", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: currentPick.id,
      checkDigit,
    }),
  });
  const result = await res.json();
  if (!result.success) {
    alert("棚が違います");
    return;
  }
  locationChecked = true;
  alert("棚確認OK");
  speakPickInstruction();
}

function speakPickInstruction() {
  const text = `
  ${currentPick.product}
  を
  ${currentPick.qty}
  個
  ピッキングしてください
  `;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  speechSynthesis.speak(utterance);
}

function checkBarcode() {
  const barcode = document.getElementById("barcode-input").value;
  verifyBarcode(barcode);
}

function verifyBarcode(barcode) {
  if (barcode !== currentPick.barcode) {
    alert("商品が違います");
    return;
  }
  productChecked = true;
  alert("商品確認OK");
}

async function startBarcodeScan() {
  const html5QrCode = new Html5Qrcode("reader");
  const formatsToSupport = [
    Html5QrcodeSupportedFormats.EAN_13,
    Html5QrcodeSupportedFormats.EAN_8,
    Html5QrcodeSupportedFormats.CODE_128,
  ];
  await html5QrCode.start(
    {
      facingMode: "environment",
    },
    {
      fps: 15,
      qrbox: {
        width: 350,
        height: 180,
      },
      formatsToSupport,
    },
    (decodedText) => {
      console.log("読み取り成功:", decodedText);
      document.getElementById("scan-result").textContent =
        `読取結果:${decodedText}`;
      verifyBarcode(decodedText);
      html5QrCode.stop();
    },
    (errorMessage) => {
      // 毎フレーム呼ばれるため通常は何もしない
      // cosole.log(errorMessage);
    },
  );
}

document
  .getElementById("speak-btn")
  .addEventListener("click", speakCurrentPick);
document.getElementById("complete-btn").addEventListener("click", completePick);
document.getElementById("check-btn").addEventListener("click", checkLocation);
document
  .getElementById("voice-check-btn")
  .addEventListener("click", voiceCheckLocation);
document
  .getElementById("barcode-check-btn")
  .addEventListener("click", checkBarcode);
document
  .getElementById("start-scan-btn")
  .addEventListener("click", startBarcodeScan);
document.getElementById("login-btn").addEventListener("click", login);
document.getElementById("logout-btn").addEventListener("click", logout);

const token = localStorage.getItem("token");
if (token) {
  loadNextPick();
}
