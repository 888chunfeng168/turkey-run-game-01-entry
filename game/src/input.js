// Keyboard + mouse + touch input, one small state object.
// Jump: Space / ArrowUp / W / left click / tap.
// Slide: ArrowDown / S (hold). Dash: Shift / X / right click.
// Enter: start / restart. M: mute. P: pause.

export function createInput(canvas) {
  const input = {
    jumpQueued: false,
    jumpHeld: false,
    slideHeld: false,
    dashQueued: false,
    confirmQueued: false,
    pauseQueued: false,
    muteQueued: false,
    pointerX: 0,
    pointerY: 0,
    pointerDown: false,
  };

  const jumpKeys = new Set(['Space', 'ArrowUp', 'KeyW']);
  const slideKeys = new Set(['ArrowDown', 'KeyS']);
  const dashKeys = new Set(['ShiftLeft', 'ShiftRight', 'KeyX']);

  function onKeyDown(event) {
    if (event.repeat) {
      if (slideKeys.has(event.code)) input.slideHeld = true;
      return;
    }
    if (jumpKeys.has(event.code)) { input.jumpQueued = true; input.jumpHeld = true; event.preventDefault(); }
    else if (slideKeys.has(event.code)) { input.slideHeld = true; event.preventDefault(); }
    else if (dashKeys.has(event.code)) { input.dashQueued = true; event.preventDefault(); }
    else if (event.code === 'Enter' || event.code === 'NumpadEnter') { input.confirmQueued = true; }
    else if (event.code === 'KeyM') { input.muteQueued = true; }
    else if (event.code === 'KeyP') { input.pauseQueued = true; }
  }

  function onKeyUp(event) {
    if (jumpKeys.has(event.code)) input.jumpHeld = false;
    else if (slideKeys.has(event.code)) input.slideHeld = false;
  }

  function pointerPos(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function onPointerDown(event) {
    const p = pointerPos(event);
    input.pointerX = p.x; input.pointerY = p.y; input.pointerDown = true;
    if (event.button === 2) { input.dashQueued = true; return; }
    input.jumpQueued = true; input.jumpHeld = true;
    event.preventDefault();
  }

  function onPointerUp(event) {
    input.pointerDown = false; input.jumpHeld = false;
  }

  function onContextMenu(event) { event.preventDefault(); }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', onContextMenu);

  // The main loop consumes the one-shot queues each frame.
  input.consume = function consume() {
    const q = {
      jump: input.jumpQueued,
      dash: input.dashQueued,
      confirm: input.confirmQueued,
      pause: input.pauseQueued,
      mute: input.muteQueued,
      slide: input.slideHeld,
      pointerDown: input.pointerDown,
      pointerX: input.pointerX,
      pointerY: input.pointerY,
    };
    input.jumpQueued = false;
    input.dashQueued = false;
    input.confirmQueued = false;
    input.pauseQueued = false;
    input.muteQueued = false;
    return q;
  };

  return input;
}
