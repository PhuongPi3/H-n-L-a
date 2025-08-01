// Game State Management
let currentStage = 'intro';
let wireConnections = [];
let selectedWireNode = null;
let playerPosition = { x: 10, y: 10 };
let gameCompleted = false;
let completedChallenges = {
  puzzle1: false,
  puzzle2: false,
  puzzle3: false
};

// Map Assembly Game State
let mapPieces = [];
let correctOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8];

// Video sequence for story progression
const videoSequence = [
  { src: 'assets/g1.mp4', stage: 'intro' },
  { src: 'assets/g2.mp4', stage: 'story1' },
  { src: 'assets/g3.mp4', stage: 'story2' },
  { src: 'assets/g4.mp4', stage: 'success' }
];

let currentVideoIndex = 0;

// DOM Elements
const video = document.getElementById("intro-video");
const skipBtn = document.getElementById("skip-btn");
const introContainer = document.getElementById("intro-container");
const gameContainer = document.getElementById("game-container");

// Stage Elements
const videoSequenceStage = document.getElementById("video-sequence-stage");
const wirePuzzleStage = document.getElementById("wire-puzzle-stage");
const successVideoStage = document.getElementById("success-video-stage");
const gameSpaceStage = document.getElementById("game-space-stage");
const mapAssemblyStage = document.getElementById("map-assembly-stage");
const victoryStage = document.getElementById("victory-stage");

// Video Elements
const storyVideo = document.getElementById("story-video");
const successVideo = document.getElementById("success-video");
const nextVideoBtn = document.getElementById("next-video-btn");
const enterGameSpaceBtn = document.getElementById("enter-game-space-btn");

// Wire Puzzle Elements
const wireNodes = document.querySelectorAll('.wire-node');
const wireConnectionsContainer = document.querySelector('.wire-connections');
const checkWiresBtn = document.getElementById("check-wires");
const resetWiresBtn = document.getElementById("reset-wires");

// Map Assembly Elements
const targetGrid = document.getElementById("target-grid");
const piecePool = document.getElementById("piece-pool");
const resetMapBtn = document.getElementById("reset-map");
const backToGameSpaceMapBtn = document.getElementById("back-to-game-space-map");
const mapMessage = document.getElementById("map-message");

// Victory Elements
const restartGameBtn = document.getElementById("restart-game");

// Initialize game
function initGame() {
  setupEventListeners();
  setupWirePuzzle();
  setupMapAssembly();
  setupPuzzleTracking();
}

// Setup all event listeners
function setupEventListeners() {
  // Intro video events
  video.addEventListener("ended", () => {
    startVideoSequence();
  });

  skipBtn.addEventListener("click", () => {
    video.pause();
    startVideoSequence();
  });

  // Video sequence events
  nextVideoBtn.addEventListener("click", () => {
    playNextVideo();
  });

  storyVideo.addEventListener("ended", () => {
    // Auto-advance to next video or wire puzzle
    if (currentVideoIndex < 2) {
      playNextVideo();
    } else {
      startWirePuzzle();
    }
  });

  // Success video events
  successVideo.addEventListener("ended", () => {
    // Video ended, show enter game space button
  });

  enterGameSpaceBtn.addEventListener("click", () => {
    enterGameSpace();
  });

  // Wire puzzle events
  checkWiresBtn.addEventListener("click", checkWireConnections);
  resetWiresBtn.addEventListener("click", resetWirePuzzle);

  // Map assembly events
  resetMapBtn.addEventListener("click", resetMapAssembly);
  backToGameSpaceMapBtn.addEventListener("click", returnToGameSpace);

  // Victory events
  restartGameBtn.addEventListener("click", restartGame);
}

// Start video sequence after intro
function startVideoSequence() {
  introContainer.style.display = "none";
  gameContainer.classList.remove("hidden");
  currentStage = 'video-sequence';
  currentVideoIndex = 1; // Start with g2.mp4
  playNextVideo();
}

// Play next video in sequence
function playNextVideo() {
  if (currentVideoIndex < 3) {
    storyVideo.src = videoSequence[currentVideoIndex].src;
    storyVideo.load();
    storyVideo.play();
    currentVideoIndex++;
  } else {
    // All story videos played, start wire puzzle
    startWirePuzzle();
  }
}

// Wire Connection Puzzle
function setupWirePuzzle() {
  wireNodes.forEach(node => {
    node.addEventListener('click', () => {
      handleWireNodeClick(node);
    });
  });
}

function handleWireNodeClick(node) {
  if (selectedWireNode === null) {
    selectedWireNode = node;
    node.classList.add('selected');
  } else if (selectedWireNode === node) {
    selectedWireNode.classList.remove('selected');
    selectedWireNode = null;
  } else {
    // Create connection
    const connection = {
      from: selectedWireNode.dataset.word,
      to: node.dataset.word,
      fromElement: selectedWireNode,
      toElement: node
    };
    
    wireConnections.push(connection);
    drawConnection(connection);
    
    selectedWireNode.classList.remove('selected');
    selectedWireNode = null;
  }
}

function drawConnection(connection) {
  const line = document.createElement('div');
  line.className = 'connection-line';
  
  const fromRect = connection.fromElement.getBoundingClientRect();
  const toRect = connection.toElement.getBoundingClientRect();
  const containerRect = wireConnectionsContainer.getBoundingClientRect();
  
  const fromX = fromRect.left + fromRect.width / 2 - containerRect.left;
  const fromY = fromRect.top + fromRect.height / 2 - containerRect.top;
  const toX = toRect.left + toRect.width / 2 - containerRect.left;
  const toY = toRect.top + toRect.height / 2 - containerRect.top;
  
  const length = Math.sqrt(Math.pow(toX - fromX, 2) + Math.pow(toY - fromY, 2));
  const angle = Math.atan2(toY - fromY, toX - fromX) * 180 / Math.PI;
  
  line.style.width = length + 'px';
  line.style.left = fromX + 'px';
  line.style.top = fromY + 'px';
  line.style.transform = `rotate(${angle}deg)`;
  
  wireConnectionsContainer.appendChild(line);
}

function checkWireConnections() {
  const correctConnections = [
    { from: 'SYSTEM', to: 'FIX' },
    { from: 'ERROR', to: 'REPAIR' },
    { from: 'RECOVERY', to: 'RESTORE' }
  ];
  
  let correctCount = 0;
  
  wireConnections.forEach(connection => {
    const isCorrect = correctConnections.some(correct => 
      (correct.from === connection.from && correct.to === connection.to) ||
      (correct.from === connection.to && correct.to === connection.from)
    );
    
    if (isCorrect) {
      correctCount++;
    }
  });
  
  if (correctCount === correctConnections.length) {
    alert('✅ Wire connections successful! System communication restored.');
    setTimeout(() => {
      showSuccessVideo();
    }, 1000);
  } else {
    alert('❌ Some connections are incorrect. Please try again.');
  }
}

function resetWirePuzzle() {
  wireConnections = [];
  wireConnectionsContainer.innerHTML = '';
  wireNodes.forEach(node => {
    node.classList.remove('selected');
  });
  selectedWireNode = null;
}

function startWirePuzzle() {
  videoSequenceStage.classList.add('hidden');
  wirePuzzleStage.classList.remove('hidden');
  currentStage = 'wire-puzzle';
}

function showSuccessVideo() {
  wirePuzzleStage.classList.add('hidden');
  successVideoStage.classList.remove('hidden');
  currentStage = 'success-video';
  successVideo.play();
}

function enterGameSpace() {
  successVideoStage.classList.add('hidden');
  gameSpaceStage.classList.remove('hidden');
  currentStage = 'game-space';
  updateProgressIndicator();
}

// Game Space Functions
function openMapAssembly() {
  gameSpaceStage.classList.add('hidden');
  mapAssemblyStage.classList.remove('hidden');
  currentStage = 'map-assembly';
  createMapPuzzle();
}

function openPuzzle2() {
  // Open puzzle2.html in new window/tab
  window.open('puzzle/puzzle2.html', '_blank', 'width=800,height=600');
  // Mark as completed after a delay
  setTimeout(() => {
    completedChallenges.puzzle2 = true;
    updateProgressIndicator();
  }, 5000);
}

function openPuzzle3() {
  // Open puzzle3.html in new window/tab
  window.open('puzzle/puzzle3.html', '_blank', 'width=800,height=600');
  // Mark as completed after a delay
  setTimeout(() => {
    completedChallenges.puzzle3 = true;
    updateProgressIndicator();
  }, 5000);
}

function returnToGameSpace() {
  mapAssemblyStage.classList.add('hidden');
  gameSpaceStage.classList.remove('hidden');
  currentStage = 'game-space';
  updateProgressIndicator();
}

function updateProgressIndicator() {
  const puzzle1Progress = document.getElementById('puzzle1-progress');
  const puzzle2Progress = document.getElementById('puzzle2-progress');
  const puzzle3Progress = document.getElementById('puzzle3-progress');
  
  if (completedChallenges.puzzle1) {
    puzzle1Progress.classList.add('completed');
  }
  if (completedChallenges.puzzle2) {
    puzzle2Progress.classList.add('completed');
  }
  if (completedChallenges.puzzle3) {
    puzzle3Progress.classList.add('completed');
  }
  
  // Check if all challenges completed
  if (completedChallenges.puzzle1 && completedChallenges.puzzle2 && completedChallenges.puzzle3) {
    setTimeout(() => {
      showVictory();
    }, 1000);
  }
}

// Map Assembly Game Functions
function setupMapAssembly() {
  // Initialize map assembly game
}

function createMapPuzzle() {
  // Clear existing content
  targetGrid.innerHTML = '';
  piecePool.innerHTML = '';
  mapPieces = [];
  
  // Create 9 map pieces using anh-1.jpg through anh-9.jpg
  for (let i = 1; i <= 9; i++) {
    const piece = document.createElement("div");
    piece.className = "piece";
    piece.style.backgroundImage = `url('assets/anh-${i}.jpg')`;
    piece.setAttribute("data-id", i - 1);
    piece.setAttribute("draggable", true);
    
    // Random initial rotation
    let initialRotation = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
    piece.setAttribute("data-rotation", initialRotation);
    piece.style.transform = `rotate(${initialRotation}deg)`;
    
    // Click to rotate
    piece.addEventListener("click", () => {
      let current = parseInt(piece.dataset.rotation);
      let newRotation = (current + 90) % 360;
      piece.dataset.rotation = newRotation;
      piece.style.transform = `rotate(${newRotation}deg)`;
    });
    
    // Drag functionality
    piece.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", e.target.dataset.id);
    });
    
    mapPieces.push(piece);
  }
  
  // Shuffle pieces and add to pool
  mapPieces.sort(() => Math.random() - 0.5);
  mapPieces.forEach(piece => piecePool.appendChild(piece));
  
  // Create 9 target slots
  for (let i = 0; i < 9; i++) {
    const slot = document.createElement("div");
    slot.className = "piece-slot";
    slot.dataset.index = i;
    
    slot.addEventListener("dragover", (e) => e.preventDefault());
    
    slot.addEventListener("drop", (e) => {
      e.preventDefault();
      const draggedId = e.dataTransfer.getData("text/plain");
      const piece = document.querySelector(`.piece[data-id='${draggedId}']`);
      if (!piece) return;
      
      // If slot is empty, add piece
      if (!slot.firstChild) {
        slot.appendChild(piece);
        slot.classList.add('filled');
        checkMapWin();
      }
    });
    
    targetGrid.appendChild(slot);
  }
  
  // Allow dragging back to pool
  piecePool.addEventListener("dragover", (e) => e.preventDefault());
  piecePool.addEventListener("drop", (e) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData("text/plain");
    const piece = document.querySelector(`.piece[data-id='${draggedId}']`);
    if (!piece) return;
    
    // Remove filled class from slot if piece was in a slot
    const slots = targetGrid.querySelectorAll('.piece-slot');
    slots.forEach(slot => {
      if (slot.firstChild === piece) {
        slot.classList.remove('filled');
      }
    });
    
    piecePool.appendChild(piece);
  });
}

function checkMapWin() {
  const slots = targetGrid.querySelectorAll(".piece-slot");
  let correct = 0;
  
  slots.forEach((slot, i) => {
    const piece = slot.firstChild;
    if (!piece) return;
    
    const id = parseInt(piece.dataset.id);
    const rot = parseInt(piece.dataset.rotation);
    
    if (id === i && rot % 360 === 0) {
      correct++;
      piece.classList.add('correct');
      piece.classList.remove('incorrect');
    } else {
      piece.classList.add('incorrect');
      piece.classList.remove('correct');
    }
  });
  
  if (correct === 9) {
    mapMessage.classList.remove('hidden');
    mapMessage.classList.add('success');
    mapMessage.innerHTML = `
      ✅ Bạn đã khôi phục bản đồ địa đạo thành công!
      <br><em>Địa đạo Phú Thọ Hòa có cấu trúc chữ Z, với nhiều ngõ ngách tránh địch, từng là nơi nuôi dấu cán bộ kháng chiến suốt nhiều năm.</em>
    `;
    
    // Mark as completed
    completedChallenges.puzzle1 = true;
    
    // Return to game space after 3 seconds
    setTimeout(() => {
      returnToGameSpace();
    }, 3000);
  }
}

function resetMapAssembly() {
  createMapPuzzle();
  mapMessage.classList.add('hidden');
}

// Setup puzzle tracking
function setupPuzzleTracking() {
  // In a real implementation, you'd track puzzle completion via localStorage or server
  // For now, we'll simulate completion after opening
}

// Victory Screen
function showVictory() {
  gameSpaceStage.classList.add('hidden');
  victoryStage.classList.remove('hidden');
  currentStage = 'victory';
}

// Restart Game
function restartGame() {
  // Reset all game states
  currentStage = 'intro';
  wireConnections = [];
  selectedWireNode = null;
  playerPosition = { x: 10, y: 10 };
  gameCompleted = false;
  completedChallenges = {
    puzzle1: false,
    puzzle2: false,
    puzzle3: false
  };
  
  // Reset video
  currentVideoIndex = 0;
  video.src = videoSequence[0].src;
  
  // Hide all stages
  videoSequenceStage.classList.add('hidden');
  wirePuzzleStage.classList.add('hidden');
  successVideoStage.classList.add('hidden');
  gameSpaceStage.classList.add('hidden');
  mapAssemblyStage.classList.add('hidden');
  victoryStage.classList.add('hidden');
  
  // Reset wire puzzle
  resetWirePuzzle();
  
  // Reset progress indicators
  document.querySelectorAll('.progress-item').forEach(item => {
    item.classList.remove('completed');
  });
  
  // Show intro
  introContainer.style.display = "block";
  gameContainer.classList.add("hidden");
}

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  initGame();
});

// Handle window resize for wire connections
window.addEventListener('resize', () => {
  if (currentStage === 'wire-puzzle') {
    // Redraw connections on resize
    wireConnectionsContainer.innerHTML = '';
    wireConnections.forEach(connection => {
      drawConnection(connection);
    });
  }
});
