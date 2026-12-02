// Ramen Rush — keyboard + mouse input. Arrows / A D steer the bowl, Space or
// click starts, R restarts instantly, M mutes, P pauses. Mouse position steers
// the bowl directly; the bowl follows the pointer's x.
export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.mouseX = null;
    this.pressedStart = false;
    this.pressedRestart = false;
    this.pressedMute = false;
    this.pressedPause = false;
    this.canvas = canvas;
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.left = true;
      if (event.code === 'ArrowRight' || event.code === 'KeyD') this.right = true;
      if (event.code === 'Space' || event.code === 'Enter') this.pressedStart = true;
      if (event.code === 'KeyR') this.pressedRestart = true;
      if (event.code === 'KeyM') this.pressedMute = true;
      if (event.code === 'KeyP') this.pressedPause = true;
      if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'Space') event.preventDefault();
    });
    window.addEventListener('keyup', (event) => {
      if (event.code === 'ArrowLeft' || event.code === 'KeyA') this.left = false;
      if (event.code === 'ArrowRight' || event.code === 'KeyD') this.right = false;
    });
    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.pressedStart = true;
    });
  }

  /** -1, 0 or 1: the direction the bowl should move this frame. */
  steer(bowlCenterX) {
    if (this.mouseX !== null) {
      const diff = this.mouseX - bowlCenterX;
      if (Math.abs(diff) < 6) return 0;
      return diff > 0 ? 1 : -1;
    }
    if (this.left && !this.right) return -1;
    if (this.right && !this.left) return 1;
    return 0;
  }

  consumeStart() {
    const value = this.pressedStart;
    this.pressedStart = false;
    return value;
  }

  consumeRestart() {
    const value = this.pressedRestart;
    this.pressedRestart = false;
    return value;
  }

  consumeMute() {
    const value = this.pressedMute;
    this.pressedMute = false;
    return value;
  }

  consumePause() {
    const value = this.pressedPause;
    this.pressedPause = false;
    return value;
  }
}
