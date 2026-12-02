// Keyboard and mouse input for Thistlebrook Garden.
// Mouse position drives the tool in hand; keys 1-4 pick tools, arrows or
// WASD move the bed cursor, Space works the selected bed, N ends the day,
// H toggles help, P pauses, R restarts after the year ends.

export function makeInput(canvas, view) {
  const input = {
    mouseX: view.width / 2,
    mouseY: view.height / 2,
    mouseDown: false,
    clicked: false,
    keys: new Set(),
    pressed: new Set(),
  };

  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * view.width,
      y: ((event.clientY - rect.top) / rect.height) * view.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toView(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toView(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.mouseDown = true;
    input.clicked = true;
  });
  window.addEventListener('pointerup', () => {
    input.mouseDown = false;
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (!input.keys.has(key)) input.pressed.add(key);
    input.keys.add(key);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });

  input.wasPressed = function wasPressed(key) {
    return input.pressed.has(key);
  };
  input.takeClick = function takeClick() {
    const was = input.clicked;
    input.clicked = false;
    return was;
  };
  input.endFrame = function endFrame() {
    input.pressed.clear();
    input.clicked = false;
  };
  return input;
}

export function cursorMoveFromKeys(input) {
  let dx = 0;
  let dy = 0;
  if (input.wasPressed('arrowleft') || input.wasPressed('a')) dx -= 1;
  if (input.wasPressed('arrowright') || input.wasPressed('d')) dx += 1;
  if (input.wasPressed('arrowup') || input.wasPressed('w')) dy -= 1;
  if (input.wasPressed('arrowdown') || input.wasPressed('s')) dy += 1;
  return { dx, dy };
}
