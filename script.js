// Cấu hình thông tin sự kiện (Minh có thể sửa nhanh tại đây)
const EVENT_CONFIG = {
  hostName: "Nguyễn Duy Minh",
  school: "Trường THPT Chuyên Sơn Tây",
  address: "Số 57 đường Đền Và, P. Trung Hưng, TX. Sơn Tây, Hà Nội",
  targetIsoDate: "2027-01-10T08:30:00+07:00",
  endIsoDate: "2027-01-10T16:30:00+07:00",
};

const STORAGE_KEY = "ky_yeu_duy_minh_2027_wishes";

const DEFAULT_WISHES = [
  {
    name: "Hội bạn thân Chuyên Sơn Tây",
    status: "Chắc chắn tham gia",
    wish: "10/01 tụi mình có mặt từ sớm! Chuẩn bị tinh thần chụp cháy máy nhé Minh ơi!",
  },
  {
    name: "Minh Anh",
    status: "Sẽ cố gắng ghé qua",
    wish: "Chúc Duy Minh có một ngày kỷ yếu thật rực rỡ và lưu giữ được nhiều kỷ niệm đẹp nhất!",
  },
];

// 1. Đếm ngược tới ngày kỷ yếu
function initCountdown() {
  const targetTime = new Date(EVENT_CONFIG.targetIsoDate).getTime();
  const elDays = document.getElementById("cd-days");
  const elHours = document.getElementById("cd-hours");
  const elMins = document.getElementById("cd-mins");
  const elSecs = document.getElementById("cd-secs");

  function update() {
    const now = Date.now();
    const diff = Math.max(0, targetTime - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    elDays.textContent = String(days).padStart(2, "0");
    elHours.textContent = String(hours).padStart(2, "0");
    elMins.textContent = String(mins).padStart(2, "0");
    elSecs.textContent = String(secs).padStart(2, "0");
  }

  update();
  setInterval(update, 1000);
}

// 2. Hiệu ứng xuất hiện khi cuộn trang
function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  targets.forEach((el) => observer.observe(el));
}

// 3. Lật thẻ Polaroid
function initFlipCards() {
  document.querySelectorAll(".flip-card").forEach((card) => {
    const toggle = () => card.classList.toggle("is-flipped");
    card.addEventListener("click", toggle);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });
}

// 4. Toast thông báo
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

// 5. Tải file lịch .ics để bạn bè thêm nhanh vào điện thoại / Google Calendar
function formatIcsUtc(dateObj) {
  return dateObj.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

function initCalendarButton() {
  const btn = document.getElementById("btn-calendar");
  btn.addEventListener("click", () => {
    const start = new Date(EVENT_CONFIG.targetIsoDate);
    const end = new Date(EVENT_CONFIG.endIsoDate);

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Ky Yeu Nguyen Duy Minh//VN",
      "BEGIN:VEVENT",
      `UID:ky-yeu-duy-minh-20270110@chuyensontay`,
      `DTSTAMP:${formatIcsUtc(new Date())}`,
      `DTSTART:${formatIcsUtc(start)}`,
      `DTEND:${formatIcsUtc(end)}`,
      `SUMMARY:Kỷ Yếu ${EVENT_CONFIG.hostName} - THPT Chuyên Sơn Tây`,
      `LOCATION:${EVENT_CONFIG.school}, ${EVENT_CONFIG.address}`,
      `DESCRIPTION:Hẹn gặp bạn tại buổi chụp ảnh kỷ yếu cùng ${EVENT_CONFIG.hostName}!`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ky-yeu-nguyen-duy-minh-10-01-2027.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    showToast("Đã tải lịch hẹn ngày 10/01/2027!");
  });
}

// 6. Nút sao chép lời mời
function initShareButton() {
  const btn = document.getElementById("btn-share");
  btn.addEventListener("click", async () => {
    const inviteText =
      `Mời bạn đến chụp ảnh kỷ yếu cùng Nguyễn Duy Minh!\n` +
      `Thời gian: Chủ Nhật, 10/01/2027 (từ 08:30)\n` +
      `Địa điểm: Trường THPT Chuyên Sơn Tây (57 Đền Và, Sơn Tây, Hà Nội)\n` +
      `Xem thiệp & xác nhận tại: ${window.location.href}`;

    try {
      await navigator.clipboard.writeText(inviteText);
      showToast("Đã sao chép lời mời vào clipboard!");
    } catch {
      showToast("Hãy copy đường dẫn trên trình duyệt để gửi bạn bè nhé!");
    }
  });
}

// 7. Pháo giấy chúc mừng khi RSVP
function launchConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#d97724", "#172a45", "#f3b562", "#3b6e75", "#e86f52"];
  const pieces = Array.from({ length: 75 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 6,
    vx: (Math.random() - 0.5) * 3.2,
    vy: 2.5 + Math.random() * 4,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.16,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;

    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      if (p.y < canvas.height + 20) active = true;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    frame += 1;
    if (active && frame < 180) {
      requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  requestAnimationFrame(draw);
}

// 8. Quản lý RSVP & Lưu bút
function loadWishes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
  return [...DEFAULT_WISHES];
}

function saveWishes(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Bỏ qua lỗi lưu trữ
  }
}

function renderWishes(list) {
  const ul = document.getElementById("wish-list");
  const countEl = document.getElementById("rsvp-count");
  ul.innerHTML = "";
  countEl.textContent = list.length;

  list.forEach((item) => {
    const li = document.createElement("li");
    li.className = "wish-item";

    const top = document.createElement("div");
    top.className = "wish-top";

    const author = document.createElement("span");
    author.className = "wish-author";
    author.textContent = item.name;

    const status = document.createElement("span");
    status.className = "wish-status";
    status.textContent = item.status;

    const text = document.createElement("p");
    text.className = "wish-text";
    text.textContent = item.wish || "Hẹn gặp nhau ngày 10/01/2027 tại Chuyên Sơn Tây nhé!";

    top.append(author, status);
    li.append(top, text);
    ul.appendChild(li);
  });
}

function initRsvpForm() {
  const form = document.getElementById("rsvp-form");
  const feedback = document.getElementById("form-feedback");
  let wishes = loadWishes();
  renderWishes(wishes);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("guest-name");
    const wishInput = document.getElementById("guest-wish");
    const statusInput = form.querySelector('input[name="status"]:checked');

    const name = nameInput.value.trim();
    if (!name) {
      feedback.textContent = "Bạn nhập tên giúp Minh trước khi gửi nhé!";
      nameInput.focus();
      return;
    }

    const entry = {
      name,
      status: statusInput ? statusInput.value : "Chắc chắn tham gia",
      wish: wishInput.value.trim(),
    };

    wishes = [entry, ...wishes];
    saveWishes(wishes);
    renderWishes(wishes);

    form.reset();
    feedback.textContent = `Cảm ơn ${name}! Minh đã ghi nhận xác nhận của bạn rồi nhé 💛`;
    launchConfetti();
    showToast("Đã gửi xác nhận tham dự!");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initCountdown();
  initScrollReveal();
  initFlipCards();
  initCalendarButton();
  initShareButton();
  initRsvpForm();
});
