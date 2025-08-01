const questions = [
  {
    encoded: "Q2h1bmcgdMO0aSBraOG7h3UgZOG7kWMgbmhhIHZp4buHdC4=",
    decoded: "Chúng tôi khiêu dũng để được nha viện."
  },
  {
    encoded: "QW4gY2hpbmggbmjDoG4gY2jDrSBs4buXaSBraG9uZyBnaWFjLg==",
    decoded: "An chính nhân cháy lùi không giặc."
  },
  {
    encoded: "Q2jGsMahbmcgdOG6pWkgY2jhur90IGtow7RuZyBnaWFuZyBk4bupLg==",
    decoded: "Chẳng ai chết chống giặc điên."
  },
  {
    encoded: "VHLhuqduZyBnaWF0IHZpIHRow6FpIGtp4buHdCBnaWF0Lg==",
    decoded: "Trừng giặt vì thái kiệt giặt."
  },
  {
    encoded: "RGnhu4FuIGPhuqd1IGNo4buRbmcga2jDoXQgdHJvbmcgbG9uZyBk4bqjLg==",
    decoded: "Dân cứu chống khát trong lòng địa."
  },
  {
    encoded: "VGjDoG5nIGzDqiBuaMOzIHPhu6kgdGjhu6cgY2jhuqF1Lg==",
    decoded: "Tháng lạ nhớ suy thờ cháu."
  },
  {
    encoded: "T2FuIG5o4buBbiBsw6puZyB0aOG7kWMgbmfhu41pIGtow6FuZy4=",
    decoded: "Oan nhân lặng thét ngày kháng."
  }
];

let currentQuestion = null;

function loadRandomQuestion() {
  const randomIndex = Math.floor(Math.random() * questions.length);
  currentQuestion = questions[randomIndex];

  const encodedElement = document.getElementById("encoded");
  const message = document.getElementById("message");
  const userInput = document.getElementById("user-input");

  encodedElement.textContent = currentQuestion.encoded;
  userInput.value = "";
  message.classList.add("hidden");
  message.innerText = "";
  message.style.color = "#00ffcc";
}

function checkAnswer() {
  const userInput = document.getElementById("user-input").value.trim();
  const message = document.getElementById("message");

  if (normalize(userInput) === normalize(currentQuestion.decoded)) {
    message.classList.remove("hidden");
    message.style.color = "#00ffcc";
    message.innerHTML = `
      🎉 Chính xác!<br>
      <em>Những ký ức nhỏ bé đang sống lại qua từng dòng giải mã...</em>
    `;
  } else {
    message.classList.remove("hidden");
    message.style.color = "tomato";
    message.innerText = "❌ Sai rồi, thử lại nhé!";
  }
}

function normalize(text) {
  return text
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

// Gọi hàm khởi tạo khi load trang
window.onload = loadRandomQuestion;
