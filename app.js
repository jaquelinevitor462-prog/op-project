const header = document.querySelector("[data-header]");
const progress = document.querySelector(".progress");
const revealItems = document.querySelectorAll(".reveal");
const themeToggle = document.querySelector("[data-theme-toggle]");
const canvas = document.querySelector("[data-particles]");
const ctx = canvas.getContext("2d");
let particles = [];
let pointer = { x: 0, y: 0, active: false };

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

function updateScrollState() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? window.scrollY / max : 0;
  progress.style.width = `${ratio * 100}%`;
  header.classList.toggle("scrolled", window.scrollY > 34);

  document.querySelectorAll("[data-dial]").forEach((dial, index) => {
    dial.style.setProperty("--spin", `${window.scrollY * 0.16 + index * 54}deg`);
  });
}

window.addEventListener("scroll", updateScrollState, { passive: true });
updateScrollState();

function animateCounters() {
  document.querySelectorAll("[data-count]").forEach((node) => {
    const target = Number(node.dataset.count);
    const started = performance.now();
    const duration = 1200;

    function tick(now) {
      const progressValue = Math.min((now - started) / duration, 1);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      node.textContent = Math.round(target * eased);

      if (progressValue < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  });
}

animateCounters();

function updateClock() {
  const clock = document.querySelector("[data-clock]");
  if (!clock) return;
  clock.textContent = new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date());
}

updateClock();
setInterval(updateClock, 30000);

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("op-theme", document.body.classList.contains("dark") ? "dark" : "light");
});

if (localStorage.getItem("op-theme") === "dark") {
  document.body.classList.add("dark");
}

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    document.querySelectorAll("[data-filter]").forEach((item) => {
      item.classList.toggle("active", item === button);
    });

    document.querySelectorAll("[data-category]").forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.round(rect.width * ratio);
  canvas.height = Math.round(rect.height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  particles = Array.from({ length: Math.min(90, Math.round(rect.width / 16)) }, () => ({
    x: Math.random() * rect.width,
    y: Math.random() * rect.height,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    r: Math.random() * 1.8 + 0.6
  }));
}

function drawParticles() {
  const rect = canvas.getBoundingClientRect();
  ctx.clearRect(0, 0, rect.width, rect.height);

  particles.forEach((point, index) => {
    point.x += point.vx;
    point.y += point.vy;

    if (point.x < 0 || point.x > rect.width) point.vx *= -1;
    if (point.y < 0 || point.y > rect.height) point.vy *= -1;

    const mouseDistance = pointer.active ? Math.hypot(point.x - pointer.x, point.y - pointer.y) : 999;
    if (mouseDistance < 140) {
      point.x += (point.x - pointer.x) * 0.006;
      point.y += (point.y - pointer.y) * 0.006;
    }

    ctx.beginPath();
    ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(246, 200, 95, 0.72)";
    ctx.fill();

    for (let next = index + 1; next < particles.length; next += 1) {
      const other = particles[next];
      const distance = Math.hypot(point.x - other.x, point.y - other.y);

      if (distance < 110) {
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(other.x, other.y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.13 * (1 - distance / 110)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(drawParticles);
}

canvas.addEventListener("pointermove", (event) => {
  const rect = canvas.getBoundingClientRect();
  pointer = {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
    active: true
  };
});

canvas.addEventListener("pointerleave", () => {
  pointer.active = false;
});

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawParticles();
