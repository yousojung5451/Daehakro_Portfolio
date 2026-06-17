const revealItems = document.querySelectorAll(".reveal");
const navLinks = document.querySelectorAll('.nav a[href^="#"]');
const mobilePreviewLink = document.querySelector(".mobile-preview-link");

if (mobilePreviewLink) {
  mobilePreviewLink.addEventListener("click", (event) => {
    event.preventDefault();
    window.open(
      mobilePreviewLink.href,
      "pf",
      "toolbar=no,location=no,status=no,menubar=no,resizable=no,scrollbars=yes,width=400,height=600,left=800,top=150"
    );
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    const target = targetId ? document.querySelector(targetId) : null;

    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const heroScrollFrame = document.querySelector(".phone-scroll");
const heroScrollImage = heroScrollFrame?.querySelector("img");

if (heroScrollFrame && heroScrollImage) {
  let heroScrollTimer;

  const updateHeroScrollDistance = () => {
    const distance = Math.max(0, heroScrollImage.scrollHeight - heroScrollFrame.clientHeight);
    heroScrollImage.style.setProperty("--hero-scroll-distance", `${distance}px`);
  };

  const startHeroScroll = () => {
    updateHeroScrollDistance();
    window.clearInterval(heroScrollTimer);
    heroScrollImage.style.transform = "translateY(0)";

    window.setTimeout(() => {
      updateHeroScrollDistance();
      const distance = heroScrollImage.style.getPropertyValue("--hero-scroll-distance") || "0px";
      heroScrollImage.style.transform = `translateY(calc(-1 * ${distance}))`;
    }, 1200);

    heroScrollTimer = window.setInterval(() => {
      updateHeroScrollDistance();
      const distance = heroScrollImage.style.getPropertyValue("--hero-scroll-distance") || "0px";
      const isAtTop = heroScrollImage.style.transform === "translateY(0px)" || heroScrollImage.style.transform === "translateY(0)";
      heroScrollImage.style.transform = isAtTop ? `translateY(calc(-1 * ${distance}))` : "translateY(0)";
    }, 15000);
  };

  if (heroScrollImage.complete) {
    startHeroScroll();
  } else {
    heroScrollImage.addEventListener("load", startHeroScroll, { once: true });
  }

  window.addEventListener("resize", updateHeroScrollDistance);
}

const track = document.querySelector(".screen-track");
const prevButton = document.querySelector(".slider-btn.prev");
const nextButton = document.querySelector(".slider-btn.next");

if (track && prevButton && nextButton) {
  let slideTimer;
  let loopPoint = 0;
  const originalCards = Array.from(track.children);

  originalCards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a").forEach((link) => {
      link.setAttribute("tabindex", "-1");
    });
    track.appendChild(clone);
  });

  const updateLoopPoint = () => {
    loopPoint = track.scrollWidth / 2;
  };

  const getMoveAmount = () => {
    const card = track.querySelector(".screen-card");
    if (!card) return 260;

    const styles = window.getComputedStyle(track);
    const gap = Number.parseFloat(styles.columnGap || styles.gap || "0");
    return card.offsetWidth + gap;
  };

  const moveScreens = (direction) => {
    updateLoopPoint();
    const amount = getMoveAmount();

    if (direction < 0 && track.scrollLeft <= 2) {
      track.scrollLeft = loopPoint;
    }

    track.scrollBy({
      left: amount * direction,
      behavior: "smooth",
    });
  };

  const startAutoSlide = () => {
    window.clearInterval(slideTimer);
    slideTimer = window.setInterval(() => moveScreens(1), 4200);
  };

  const restartAutoSlide = () => {
    window.clearInterval(slideTimer);
    startAutoSlide();
  };

  prevButton.addEventListener("click", () => {
    moveScreens(-1);
    restartAutoSlide();
  });

  nextButton.addEventListener("click", () => {
    moveScreens(1);
    restartAutoSlide();
  });

  track.addEventListener("mouseenter", () => window.clearInterval(slideTimer));
  track.addEventListener("mouseleave", startAutoSlide);
  track.addEventListener("focusin", () => window.clearInterval(slideTimer));
  track.addEventListener("focusout", startAutoSlide);
  track.addEventListener("scroll", () => {
    updateLoopPoint();

    if (track.scrollLeft >= loopPoint) {
      track.scrollLeft -= loopPoint;
    }
  });
  window.addEventListener("resize", updateLoopPoint);

  updateLoopPoint();
  startAutoSlide();
}
