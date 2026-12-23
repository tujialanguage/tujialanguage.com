(() => {
  function showState(button, playing) {
    button.setAttribute("aria-pressed", String(playing));
    const icon = playing ? "Ⅱ" : "▶";
    if (button.textContent !== icon) button.textContent = icon;
  }

  function putInGutter(button, number) {
    const gutter = document.createElement("div");
    gutter.className = "play-gutter";
    number.before(gutter);
    gutter.append(button, number);
  }

  // Both collections keep their own audio sources. Only one can play at a time.
  let playing = null;
  function activate(audio) {
    if (playing && playing !== audio) playing.pause();
    playing = audio;
  }
  document.querySelectorAll("main audio").forEach(audio => {
    audio.addEventListener("play", () => { if (!audio.paused) activate(audio); });
  });

  // A full track can contain two readings. Both buttons seek the original
  // player, so the timings and the transcript always refer to the same file.
  const tracks = document.querySelectorAll(".longshan-line .line-audio");
  tracks.forEach(track => {
    const row = track.closest(".longshan-line");
    const buttons = row.querySelectorAll(".phrase-play");
    if (!buttons.length) {
      // Short entries have a single recording, sometimes below a long cultural note.
      const number = row.querySelector(".text-number");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "track-play";
      button.setAttribute("aria-label", "Play line " + number.textContent);
      putInGutter(button, number);
      const sync = () => {
        showState(button, !track.paused);
        row.classList.toggle("is-current", !track.paused);
      };
      button.addEventListener("click", () => {
        if (track.paused) track.play().catch(sync);
        else track.pause();
      });
      track.addEventListener("play", sync);
      track.addEventListener("pause", sync);
      sync();
      return;
    }
    const forms = Array.from(buttons, button => button.closest(".spoken-form"));
    let clip = null;
    let startingClip = false;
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
      buttons.forEach((button, index) => {
        const current = !track.paused && time >= Number(button.dataset.start) &&
          time < Number(button.dataset.end);
        forms[index].classList.toggle("is-current", current);
        showState(button, current);
      });
    };
    buttons.forEach((button, index) => {
      const number = button.closest(".story-sentence")?.querySelector(".story-sentence-number");
      if (number) {
        putInGutter(button, number);
      } else if (button.parentElement.matches(".line-value")) {
        // Two readings share a track, but each has its own play control.
        const form = forms[index];
        const entryNumber = row.querySelector(".text-number");
        const id = document.createElement("span");
        id.textContent = entryNumber.textContent + String.fromCharCode(97 + index);
        form.classList.add("alternate-reading");
        form.prepend(id);
        putInGutter(button, id);
      }
      button.hidden = false;
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-pressed") === "true") {
          track.pause();
          return;
        }
        clip = button;
        startingClip = true;
        track.currentTime = Number(button.dataset.start);
        if (!track.seeking) startingClip = false;
        track.play().catch(() => {
          if (clip === button && track.paused) clip = null;
          update();
        });
        update();
      });
    });
    track.addEventListener("pause", () => {
      if (track.paused) {
        clip = null;
        startingClip = false;
      }
      update();
    });
    track.addEventListener("seeking", () => {
      // Only a manual seek should cancel the clip, regardless of playback rate.
      if (!startingClip) clip = null;
      update();
    });
    track.addEventListener("timeupdate", update);
    track.addEventListener("seeked", () => {
      if (!track.seeking) startingClip = false;
      update();
    });
    track.addEventListener("ratechange", update);
    track.addEventListener("play", update);
  });

  // Collection 01 has separate files for each line. Load only the requested one.
  const player = new Audio();
  let activeButton;
  function syncLine() {
    if (!activeButton) return;
    showState(activeButton, !player.paused);
    activeButton.closest(".text-line").classList.toggle("is-current", !player.paused);
  }
  player.addEventListener("play", syncLine);
  player.addEventListener("pause", syncLine);
  document.querySelectorAll(".line-play").forEach(button => {
    const number = document.createElement("span");
    number.textContent = button.lastChild.textContent.trim();
    button.after(number);
    putInGutter(button, number);
    showState(button, false);
    button.addEventListener("click", () => {
      if (activeButton === button && !player.paused) {
        player.pause();
        return;
      }
      player.pause();
      syncLine();
      activate(player);
      activeButton = button;
      player.src = button.dataset.audio;
      player.play().catch(syncLine);
    });
  });
})();
