const correctOrder = [0,1,2,3,4,5,6,7,8];
const piecePool = document.getElementById("piece-pool");
const targetGrid = document.getElementById("target-grid");

function createPuzzle() {
  const pieces = [];

  for (let i = 1; i < 10; i++) {
    const div = document.createElement("div");
    div.className = "piece";
    div.style.backgroundImage = `url('../assets/anh-${i}.jpg')`;
    div.setAttribute("data-id", i - 1); // id từ 0–8 để khớp slot
    div.setAttribute("draggable", true);

    // ✅ Khởi tạo xoay ngẫu nhiên ban đầu
    let initialRotation = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
    div.setAttribute("data-rotation", initialRotation);
    div.style.transform = `rotate(${initialRotation}deg)`;

    // ✅ Khi click: xoay thêm 90°
    div.addEventListener("click", () => {
      let current = parseInt(div.dataset.rotation);
      let newRotation = (current + 90) % 360;
      div.dataset.rotation = newRotation;
      div.style.transform = `rotate(${newRotation}deg)`;
    });

    // ✅ Kéo
    div.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", e.target.dataset.id);
    });

    pieces.push(div);
  }

  // Xáo trộn và thêm vào pool
  pieces.sort(() => Math.random() - 0.5);
  pieces.forEach(piece => piecePool.appendChild(piece));

  // Tạo 9 slot để thả vào
  for (let i = 0; i < 9; i++) {
    const slot = document.createElement("div");
    slot.className = "piece-slot";
    slot.style.width = "100px";
    slot.style.height = "100px";
    slot.style.border = "1px dashed #666";
    slot.dataset.index = i;

    slot.addEventListener("dragover", (e) => e.preventDefault());

    slot.addEventListener("drop", (e) => {
      e.preventDefault();
      const draggedId = e.dataTransfer.getData("text/plain");
      const piece = document.querySelector(`.piece[data-id='${draggedId}']`);
      if (!piece) return;

      // Nếu slot đang trống thì thêm vào
      if (!slot.firstChild) {
        slot.appendChild(piece);
        checkWin();
      }
    });

    targetGrid.appendChild(slot);
  }

  // Cho phép kéo từ slot quay lại pool
  piecePool.addEventListener("dragover", (e) => e.preventDefault());
  piecePool.addEventListener("drop", (e) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData("text/plain");
    const piece = document.querySelector(`.piece[data-id='${draggedId}']`);
    if (!piece) return;
    piecePool.appendChild(piece);
  });
}

function checkWin() {
  const slots = targetGrid.querySelectorAll(".piece-slot");
  let correct = 0;
  slots.forEach((slot, i) => {
    const piece = slot.firstChild;
    if (!piece) return;
    const id = parseInt(piece.dataset.id);
    const rot = parseInt(piece.dataset.rotation);
    if (id === i && rot % 360 === 0) {
      correct++;
    }
  });

  if (correct === 9) {
    document.getElementById("message").classList.remove("hidden");
    document.getElementById("message").innerHTML = `
      ✅ Bạn đã khôi phục bản đồ địa đạo!
      <br><em>Địa đạo Phú Thọ Hòa có cấu trúc chữ Z, với nhiều ngõ ngách tránh địch, từng là nơi nuôi dấu cán bộ kháng chiến suốt nhiều năm.</em>
    `;
  }
}

createPuzzle();
