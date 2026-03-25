let inkLayer;
let paperLayer;
let droplets = [];

const baseBrush = 18;
const eraseSize = 52;
const maxDroplets = 900;

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  noCursor();

  inkLayer = createGraphics(width, height);
  inkLayer.pixelDensity(1);
  inkLayer.clear();

  paperLayer = createGraphics(width, height);
  paperLayer.pixelDensity(1);
  buildPaperTexture(paperLayer);

  document.oncontextmenu = () => false;
}

function draw() {
  image(paperLayer, 0, 0);
  updateDroplets();
  image(inkLayer, 0, 0);
  drawCursorHint();
}

function mouseDragged() {
  if (mouseButton === LEFT) {
    drawInkStroke(pmouseX, pmouseY, mouseX, mouseY);
  } else if (mouseButton === RIGHT) {
    eraseStroke(mouseX, mouseY);
  }
}

function mousePressed() {
  if (mouseButton === LEFT) {
    drawInkStamp(mouseX, mouseY, baseBrush * 0.95);
  } else if (mouseButton === RIGHT) {
    eraseStroke(mouseX, mouseY);
    return false;
  }
}

function keyPressed() {
  if (key === "c" || key === "C") {
    inkLayer.clear();
    droplets = [];
  }

  if (key === "s" || key === "S") {
    saveCanvas("ink-painting", "png");
  }
}

function drawInkStroke(x1, y1, x2, y2) {
  const d = dist(x1, y1, x2, y2);
  const steps = max(2, floor(d / 2));
  const speed = constrain(d, 0.5, 28);
  const pressure = map(speed, 0.5, 28, 1.25, 0.65);
  const size = baseBrush * pressure;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = lerp(x1, x2, t) + randomGaussian() * 0.22;
    const y = lerp(y1, y2, t) + randomGaussian() * 0.22;
    drawInkStamp(x, y, size * random(0.9, 1.12));

    if (random() < 0.22) {
      droplets.push({
        x: x + random(-2, 2),
        y: y + random(-2, 2),
        r: random(size * 0.08, size * 0.22),
        alpha: random(18, 44),
        grow: random(0.03, 0.12),
        life: random(22, 56)
      });
    }
  }
}

function drawInkStamp(x, y, size) {
  const c = color(12, 12, 10);
  for (let i = 0; i < 5; i++) {
    const rr = size * random(0.55, 1.05);
    const ox = randomGaussian() * size * 0.11;
    const oy = randomGaussian() * size * 0.11;
    c.setAlpha(random(14, 38));
    inkLayer.noStroke();
    inkLayer.fill(c);
    inkLayer.ellipse(x + ox, y + oy, rr * random(0.9, 1.16), rr * random(0.8, 1.2));
  }

  if (random() < 0.35) {
    inkLayer.noStroke();
    inkLayer.fill(6, 6, 6, random(40, 75));
    inkLayer.ellipse(
      x + randomGaussian() * size * 0.08,
      y + randomGaussian() * size * 0.08,
      size * random(0.3, 0.58),
      size * random(0.3, 0.58)
    );
  }
}

function updateDroplets() {
  if (droplets.length > maxDroplets) {
    droplets.splice(0, droplets.length - maxDroplets);
  }

  for (let i = droplets.length - 1; i >= 0; i--) {
    const d = droplets[i];
    d.r += d.grow;
    d.alpha *= 0.985;
    d.life -= 1;

    inkLayer.noStroke();
    inkLayer.fill(12, 11, 10, d.alpha);
    inkLayer.ellipse(
      d.x + randomGaussian() * 0.25,
      d.y + randomGaussian() * 0.25,
      d.r * random(0.95, 1.06),
      d.r * random(0.92, 1.08)
    );

    if (d.life <= 0 || d.alpha < 1.3) {
      droplets.splice(i, 1);
    }
  }
}

function eraseStroke(x, y) {
  inkLayer.erase();
  inkLayer.noStroke();
  inkLayer.ellipse(x, y, eraseSize, eraseSize);
  inkLayer.noErase();
}

function drawCursorHint() {
  push();
  noFill();
  strokeWeight(1.2);

  if (mouseIsPressed && mouseButton === RIGHT) {
    stroke(30, 60, 200, 200);
    circle(mouseX, mouseY, eraseSize);
  } else {
    stroke(20, 20, 20, 130);
    circle(mouseX, mouseY, baseBrush);
  }

  pop();
}

function buildPaperTexture(pg) {
  pg.background(244, 238, 224);
  pg.noStroke();

  for (let i = 0; i < 42000; i++) {
    const x = random(pg.width);
    const y = random(pg.height);
    const alpha = random(4, 12);
    pg.fill(90, 78, 48, alpha);
    pg.rect(x, y, 1, 1);
  }

  for (let i = 0; i < 1600; i++) {
    const x = random(pg.width);
    const y = random(pg.height);
    const len = random(6, 30);
    const ang = random(TWO_PI);
    pg.stroke(130, 116, 88, random(8, 20));
    pg.strokeWeight(random(0.3, 0.8));
    pg.line(x, y, x + cos(ang) * len, y + sin(ang) * len);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);

  const oldInk = inkLayer.get();
  inkLayer = createGraphics(width, height);
  inkLayer.pixelDensity(1);
  inkLayer.clear();
  inkLayer.image(oldInk, 0, 0);

  paperLayer = createGraphics(width, height);
  paperLayer.pixelDensity(1);
  buildPaperTexture(paperLayer);
}
