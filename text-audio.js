(() => {
  // A full track can contain two readings. Both buttons seek the original
  // player, so the timings and the transcript always refer to the same file.
  const tracks = document.querySelectorAll(".longshan-line .line-audio");
  tracks.forEach(track => {
    track.addEventListener("play", () => {
      tracks.forEach(other => { if (other !== track && !other.paused) other.pause(); });
    });
    const buttons = track.closest(".longshan-line").querySelectorAll(".phrase-play");
    if (!buttons.length) return;
    let clip = null;
    let timer;
    const update = () => {
      clearTimeout(timer);
      const time = track.currentTime;
      if (clip && !track.paused && !track.seeking) {
        const remaining = Number(clip.dataset.end) - time;
        if (remaining <= 0.01) {
          clip = null;
          track.pause();
        } else {
          timer = setTimeout(update, Math.max(20, remaining * 1000 / track.playbackRate));
        }
      }
      buttons.forEach(button => {
        const current = !track.paused && time >= Number(button.dataset.start) &&
          time < Number(button.dataset.end);
        button.closest(".spoken-form").classList.toggle("is-current", current);
        button.setAttribute("aria-pressed", String(current));
        const icon = current ? "Ⅱ" : "▶";
        if (button.textContent !== icon) button.textContent = icon;
      });
    };
    buttons.forEach(button => {
      button.hidden = false;
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-pressed") === "true") {
          track.pause();
          return;
        }
        clip = button;
        track.currentTime = Number(button.dataset.start);
        track.play().catch(update);
        update();
      });
    });
    track.addEventListener("pause", () => { if (track.paused) clip = null; update(); });
    track.addEventListener("seeking", () => {
      // Manual scrubbing returns the native player to full-recording mode.
      if (clip && Math.abs(track.currentTime - Number(clip.dataset.start)) > 0.1) clip = null;
      update();
    });
    track.addEventListener("timeupdate", update);
    track.addEventListener("seeked", update);
    track.addEventListener("ratechange", update);
    track.addEventListener("play", update);
  });

  let player = null;
  let activeButton = null;

  const reset = () => {
    if (activeButton) {
      activeButton.classList.remove("is-playing");
      activeButton.querySelector("span").textContent = "▶";
    }
    activeButton = null;
  };

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".line-play");
    if (!button) return;

    if (button === activeButton && player && !player.paused) {
      player.pause();
      reset();
      return;
    }

    if (player) player.pause();
    reset();
    player = new Audio(button.dataset.audio);
    activeButton = button;
    button.classList.add("is-playing");
    button.querySelector("span").textContent = "Ⅱ";
    player.addEventListener("ended", reset, { once: true });
    player.addEventListener("error", reset, { once: true });
    player.play();
  });
})();
