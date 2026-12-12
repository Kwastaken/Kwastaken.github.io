//Version 1.1
const canvas = document.getElementById("game");
canvas.width = 300;
canvas.height = 480;
const canvas2 = document.getElementById("score");
canvas2.width = 100;
canvas2.height = 480;
import { draw, cvs, clearCanvas } from "./canvas.js";
cvs(canvas);
//flags
let isNewPiece = true;
let isTimeout = false;
let isGameOver = true;
let highscore = localStorage.getItem("highscore") ?? 0;
class Piece {
  constructor(matrix) {
    this._x = 4;
    this._y = -2;
    this.width = matrix[0].length;
    this.height = matrix.length;
    this.maxX = 10 - matrix[0].length;
    this.minX = 0;
    this.maxY = 16 - matrix.length;
    this.matrix = matrix;
  }
}
const pieceTypes = {
  smallL: [
    [1, 0],
    [1, 1],
  ],
  bigL: [
    [1, 0],
    [1, 0],
    [1, 1],
  ],
  bigrevL: [
    [0, 1],
    [0, 1],
    [1, 1],
  ],
  smallT: [
    [0, 1, 0],
    [1, 1, 1],
  ],
  s: [
    [0, 1, 1],
    [1, 1, 0],
  ],
  z: [
    [1, 1, 0],
    [0, 1, 1],
  ],
  ibeam: [[1], [1], [1], [1]],
  square: [
    [1, 1],
    [1, 1],
  ],

  _next: null,
  get next() {
    const curr = this._next ?? this.select();
    this._next = this.select();
    return curr;
  },
  select() {
    const num = Math.floor(Math.random() * 8);
    switch (num) {
      case 0:
        return this.smallL;
      case 1:
        return this.bigL;
      case 2:
        return this.bigrevL;
      case 3:
        return this.smallT;
      case 4:
        return this.s;
      case 5:
        return this.z;
      case 6:
        return this.ibeam;
      case 7:
        return this.square;
      default:
        console.log("selection fall through");
        break;
    }
  },
};
const currentPiece = {
  _x: 0,
  _y: -2,
  width: 3,
  height: 2,
  maxX: 10 - 3,
  minX: 0,
  maxY: 16 - 2,
  matrix: [
    [0, 0, 1],
    [1, 1, 1],
  ],
  set x(x) {
    this._x += this._x == this.minX && x < 0 ? 0 : this._x == this.maxX && x > 0 ? 0 : x;
  },
  set y(y) {
    this._y += this._y == 0 && y < 0 ? 0 : this._y == this.maxY + 1 && y > 0 ? 0 : y;
  },
  get x() {
    return this._x;
  },
  get y() {
    return this._y;
  },
  rotate() {
    this.height = this.matrix[0].length;
    this.width = this.matrix.length;
    let rotated = Array.from({ length: this.height }, () => Array(this.width));
    for (let i = 0; i < this.width; i++) {
      for (let j = 0; j < this.height; j++) {
        rotated[j][this.width - 1 - i] = this.matrix[i][j];
      }
    }
    this.matrix = rotated;
    this.maxX = 10 - this.width;
    this._x = this._x < 0 ? 0 : this._x > this.maxX ? this.maxX : this._x;
    this.maxY = 16 - this.height;
    this._y = this._y > this.maxY ? this.maxY : this._y;
  },
  drop() {
    //console.clear();
    let counter = 1;
    while (counter < 17 - this.y - this.height) {
      for (let j = 0; j < this.width; j++) {
        const i = layer.currentPiece.matrix.findLastIndex((e) => e[j] == 1);
        if (layer[this.y + i + counter]?.[this.x + j] == 1) {
          this._y += counter - 1;
          return;
        }
      }
      counter++;
    }
    this._y = this.maxY;
  },
  min() {
    let counter = 1;
    while (counter < 10) {
      for (let i = 0; i < this.height; i++) {
        const j = layer.currentPiece.matrix[i].indexOf(1);
        if (layer[layer.currentPiece.y + i]?.[layer.currentPiece.x + j - counter] == 1) {
          this.minX = this.x - counter + 1;
          return;
        }
      }
      counter++;
    }
  },
  max() {
    let counter = 1;
    while (counter < 10) {
      for (let i = 0; i < this.height; i++) {
        const j = layer.currentPiece.matrix[i].lastIndexOf(1);
        if (layer[layer.currentPiece.y + i]?.[layer.currentPiece.x + j + counter] == 1) {
          this.maxX = this.x + counter - 1;
          return;
        }
      }
      counter++;
    }
  },
  checkMove(dir) {
    switch (dir) {
      case "up":
        this.clearFromLayer();
        for (let i = 0; i < this.height; i++) {
          for (let j = 0; j < this.width; j++) {
            if (this.matrix[i][j] == 1 && layer[this.y + i]?.[this.x + j] == 1) {
              this.map(this, layer.currentPiece);
              this.sendToLayer();
              return false;
            }
          }
        }
        break;
      case "down":
        for (let j = 0; j < this.width; j++) {
          const i = layer.currentPiece.matrix.findLastIndex((e) => e[j] == 1);
          if (layer[layer.currentPiece.y + i + 1]?.[layer.currentPiece.x + j] == 1 || this.maxY + 1 <= this.y) {
            this._y = layer.currentPiece.y;
            isNewPiece = true;
            return false;
          }
        }
        break;
    }
    //if (this.maxY + 1 <= this.y) isNewPiece = true;
    return true;
  },
  sendToLayer() {
    for (let i = 0; i < this.height; i++) {
      for (let j = 0; j < this.width; j++) {
        if (this.matrix[i][j] == 1 && layer[this.y + i]) layer[this.y + i][this.x + j] = 1;
      }
    }
    this.map(layer.currentPiece);
  },
  clearFromLayer() {
    for (let i = 0; i < layer.currentPiece.height; i++) {
      for (let j = 0; j < layer.currentPiece.width; j++) {
        if (layer.currentPiece.matrix[i][j] == 1 && layer[layer.currentPiece.y + i]) {
          layer[layer.currentPiece.y + i][layer.currentPiece.x + j] = 0;
        }
      }
    }
  },
  map(obj, source = this) {
    const keys = ["_x", "_y", "matrix", "width", "height"];
    Object.assign(obj, Object.fromEntries(keys.map((key) => [key, source[key]])));
  },
};
const layer = {
  currentPiece: {
    _x: 0,
    _y: -2,
    width: 3,
    height: 2,
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    set x(x) {
      this._x = x;
    },
    set y(y) {
      this._y = y;
    },
    get x() {
      return this._x;
    },
    get y() {
      return this._y;
    },
  },
  highest: 0,
  draw() {
    for (let i = 16 - 1; i >= 0; i--) {
      if (!layer[i].includes(1)) continue;
      for (let j = layer[i].indexOf(1); j < 10; j++) {
        if (layer[i][j] == 1) draw("rect", "both", "full", [j * 30, i * 30, 30, 30], { width: 1, color: ["#3c3686", "#d4d056"] });
      }
    }
  },
  delete(all) {
    if (all) {
      for (let i = 15; i >= 0; i--) {
        layer[i] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
      return;
    }
    let counter = 0;
    for (let i = 15; i >= 0; i--) {
      if (i - counter >= 0) {
        while (!layer[i - counter].includes(0) && counter < 100) {
          counter++;
          if (i - counter < 0) break;
        }
      }
      layer[i] = layer[i - counter] ?? [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    }
    score.calculate(counter < 4 ? "clear" : "tetris", counter);
    if (this[0].includes(1)) gameOver();
  },
};
const score = {
  value: 0,
  calculate(type, input) {
    let multi = 1;
    switch (type) {
      case "tetris":
        this.value += input * 300 * multi;
        break;
      case "clear":
        this.value += (input / 2) * (input + 1) * 100 * multi;
        break;
      case "drop":
        this.value += 10 * multi;
        break;
    }
  },
};
function scoreCanvas() {
  cvs(canvas2);
  clearCanvas();
  draw("text", "wait", "full", ["Next Shape", canvas2.width / 2, 20], { color: ["transparent", "#c50a0a"], font: "18px Arial", yAlign: "top" });
  draw("text", "wait", "full", ["Score", canvas2.width / 2, canvas2.height / 2 - 30], { color: ["transparent", "#b90909"], font: "24px Arial", yAlign: "top" });
  draw("text", "wait", "full", [score.value, canvas2.width / 2, canvas2.height / 2 + 10], { color: ["transparent", "#890c0c"], font: "24px Arial" });
  draw("text", "wait", "full", ["Highscore", canvas2.width / 2, canvas2.height / 2 + 80], {
    color: ["transparent", "#b90909"],
    font: "20px Arial",
    yAlign: "top",
  });
  draw("text", "wait", "full", [highscore, canvas2.width / 2, canvas2.height / 2 + 120], { color: ["transparent", "#890c0c"], font: "24px Arial" });
  for (let i = 0; i < pieceTypes._next.length; i++) {
    for (let j = 0; j < pieceTypes._next[0].length; j++) {
      if (pieceTypes._next[i][j] == 1)
        draw("rect", "both", "full", [canvas2.width / 2 + j * 30, i * 30, 30, 30], { width: 1, color: ["#3c3686", "#d4d056"] }, [
          (30 * pieceTypes._next[0].length) / 2,
          -70,
        ]);
    }
  }
  cvs(canvas);
  score.calculate("drop");
}
function game(dir) {
  if (isNewPiece) {
    if (isGameOver) return;
    layer.delete();
    if (isGameOver) return;
    Object.assign(currentPiece, new Piece(pieceTypes.next));
    currentPiece.map(layer.currentPiece);
    scoreCanvas();
    isNewPiece = false;
  }
  if (!currentPiece.checkMove(dir)) return;
  clearCanvas();
  currentPiece.clearFromLayer();
  currentPiece.sendToLayer();
  layer.draw();
}
function gameStart() {
  document.getElementById("game-over").classList.add("invisible");
  isGameOver = false;
  isNewPiece = true;
  score.value = 0;
  layer.delete(true);
  document.body.classList.add("no-touch");
  update();
}
function gameOver() {
  highscore = highscore < score.value ? score.value : highscore;
  localStorage.setItem("highscore", highscore);
  isGameOver = true;
  document.getElementById("game-over").classList.remove("invisible");
  document.querySelector("#game-over p").innerText = score.value;
  pieceTypes._next = null;
  document.body.classList.remove("no-touch");
}
function update() {
  if (!isTimeout && !isGameOver) {
    isTimeout = true;
    currentPiece.y = 1;
    game("down");
    currentPiece.max();
    currentPiece.min();
    setTimeout(() => {
      requestAnimationFrame(update);
      isTimeout = false;
    }, 500);
  }
}

document.addEventListener("keydown", (e) => {
  if (isGameOver) return;
  let dir;
  switch (e.key) {
    case "ArrowUp" || "w" || "":
      currentPiece.rotate();
      dir = "up";
      break;
    case "ArrowLeft" || "a":
      currentPiece.x = -1;
      break;
    case "ArrowDown" || "s":
      currentPiece.drop();
      dir = "down";
      break;
    case "ArrowRight" || "d":
      currentPiece.x = 1;
      break;
    default:
      console.log(e.key);
      break;
  }
  game(dir);
  currentPiece.max();
  currentPiece.min();
});

document.addEventListener("click", (e) => {
  if (isGameOver) return;
  currentPiece.rotate();
  let dir = "up";
  game(dir);
});

document.getElementById("restart").addEventListener("click", () => {
  gameStart();
});
//Hard Vertical Swipe & Slow Horizontal Swipe Detection
let startX;
let startY;
let starttime = 0;
let movestartX = 0;
let movestartY = 0;
document.addEventListener("touchstart", (e) => {
  if (isGameOver) return;
  startX = movestartX = e.changedTouches[0].clientX;
  startY = movestartY = e.changedTouches[0].clientY;
  starttime = e.timeStamp;
});
document.addEventListener("touchmove", (e) => {
  if (isGameOver) return;
  const moveDiffX = e.changedTouches[0].clientX - movestartX;
  const moveDiffY = e.changedTouches[0].clientY - movestartY;

  if (Math.abs(moveDiffX) > 30 && Math.abs(moveDiffY) < Math.abs(moveDiffX)) {
    currentPiece.x = moveDiffX > 0 ? 1 : -1;
    game();
    movestartX = e.changedTouches[0].clientX;
    movestartY = e.changedTouches[0].clientY;
  }
});
document.addEventListener("touchend", (e) => {
  if (isGameOver) return;
  const diffX = e.changedTouches[0].clientX - startX;
  const diffY = e.changedTouches[0].clientY - startY;
  if (diffY > 50 && Math.abs(diffY) > Math.abs(diffX) && e.timeStamp - starttime < 300) {
    currentPiece.drop();
    game("down");
    currentPiece.max();
    currentPiece.min();
  }
});
//On startup
(() => {
  document.getElementById("game-container").addEventListener(
    "click",
    () => {
      setTimeout(() => {
        document.getElementById("click-to-start").classList.add("invisible");
        gameStart();
      }, 250);
    },
    { once: true },
  );
  for (let i = 0; i < 16; i++) {
    layer[i] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  }
  pieceTypes.next;
  scoreCanvas();
})();
