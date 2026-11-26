const guest = new URLSearchParams(window.location.search).get("moi");
const normalizedGuest = guest?.normalize("NFC").replace(/\s+/g, " ").trim();

if (normalizedGuest && normalizedGuest.length <= 100 && /[\p{L}\p{N}]/u.test(normalizedGuest)) {
  const displayName = normalizedGuest.includes(" ")
    ? normalizedGuest
    : normalizedGuest.split("-").filter(Boolean).map((word) =>
      word.toLocaleLowerCase("vi").replace(/^\p{L}/u, (letter) => letter.toLocaleUpperCase("vi"))
    ).join(" ");
  document.querySelector("#guest-name").textContent = displayName;
}

const photos = Array.from(document.querySelectorAll(".photo"));
const lightbox = document.querySelector(".lightbox");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("is-revealed");
      revealObserver.unobserve(target);
    }
  }, { threshold: 0.08 });

  document.querySelectorAll("[data-reveal], .photo").forEach((element) => {
    revealObserver.observe(element);
  });
}

if (typeof lightbox.showModal === "function") {
  const preview = lightbox.querySelector("img");
  const count = lightbox.querySelector(".lightbox-count");
  let current = 0;
  let opener;

  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    preview.src = photos[current].href;
    preview.alt = photos[current].querySelector("img").alt;
    count.textContent = `Ảnh ${current + 1} / ${photos.length}`;
  }

  photos.forEach((photo, index) => {
    photo.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = photo;
      showPhoto(index);
      lightbox.showModal();
    });
  });

  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showPhoto(current - 1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => showPhoto(current + 1));
  lightbox.addEventListener("close", () => opener?.focus());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(current + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
}
