/* ==========================================================================
   永源能科（Eversource）靜態改版官網 - 共用互動腳本
   1. Hero 輪播（4.5 秒間隔、圓點＋進度條、懸停暫停、觸控滑動、減少動態支援）
   2. CCHP 5 步驟互動切換（沿用原站真實文字）
   3. Lite YouTube 點擊才載入 iframe
   4. 聯絡表單 URL ?type= 自動分流與動態欄位切換
   5. 手機漢堡選單
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- 1. 手機選單 ---------- */
  const mobileToggle = document.querySelector(".mobile-menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileToggle.getAttribute("aria-expanded") === "true";
      mobileToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileNav.hidden = isOpen;
    });
  }

  /* ---------- 2. Hero 輪播 ---------- */
  const hero = document.querySelector(".hero-carousel");
  if (hero) {
    const slides = Array.from(hero.querySelectorAll(".hero-slide"));
    const dots = Array.from(hero.querySelectorAll(".hero-dot"));
    const prevBtn = hero.querySelector(".hero-prev");
    const nextBtn = hero.querySelector(".hero-next");
    const progressBar = document.getElementById("hero-progress-bar");
    const counter = document.getElementById("hero-counter");
    const INTERVAL_MS = 4500;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let index = 0;
    let timer = null;

    const resetProgress = () => {
      if (!progressBar) return;
      progressBar.style.transition = "none";
      progressBar.style.width = "0%";
      if (reduced) return;
      void progressBar.offsetWidth;
      progressBar.style.transition = `width ${INTERVAL_MS}ms linear`;
      progressBar.style.width = "100%";
    };

    const showSlide = (nextIdx) => {
      index = (nextIdx + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === index;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === index);
      });
      if (counter) {
        counter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
      }
      resetProgress();
    };

    const restart = () => {
      window.clearInterval(timer);
      if (reduced) return;
      timer = window.setInterval(() => showSlide(index + 1), INTERVAL_MS);
    };

    prevBtn?.addEventListener("click", () => { showSlide(index - 1); restart(); });
    nextBtn?.addEventListener("click", () => { showSlide(index + 1); restart(); });
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        showSlide(Number(dot.dataset.slideTo));
        restart();
      });
    });

    hero.addEventListener("mouseenter", () => window.clearInterval(timer));
    hero.addEventListener("mouseleave", () => restart());

    let startX = 0;
    hero.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) {
        showSlide(dx > 0 ? index - 1 : index + 1);
        restart();
      }
    }, { passive: true });

    showSlide(0);
    restart();
  }

  /* ---------- 3. CCHP 5 步驟互動切換 ---------- */
  const cchpNodes = document.querySelectorAll(".cchp-node");
  const cchpData = [
    {
      icon: "▱",
      step: "STEP 1",
      title: "1. 生物質燃料投入",
      desc: "收集各類有機廢棄物（如農林剩餘資材、疏伐漂流木、果殼、木業廢料等）。經由破碎、乾燥與篩選，製成規格化生物質固體燃料，落實資源循環第一步。"
    },
    {
      icon: "♨",
      step: "STEP 2",
      title: "2. 高溫氣化反應",
      desc: "將生物質燃料送入高溫氣化爐，在 800°C 至 1100°C 的嚴格缺氧環境下裂解，不經直接燃燒即可高效轉化為高熱值可燃氣體。"
    },
    {
      icon: "≋",
      step: "STEP 3",
      title: "3. 合成氣冷凝淨化",
      desc: "粗合成氣進入冷卻島與多級淨化器，冷凝回收合成水、去除微細粉塵與焦油，確保後端發電機組長效穩定運轉。"
    },
    {
      icon: "Ϟ",
      step: "STEP 4",
      title: "4. 冷熱電聯產 (CCHP)",
      desc: "潔淨合成氣驅動燃氣發電機組產出綠電，同時回收發電廢熱，供應蒸汽、熱水或冰水，使綜合能源效率提升至 80% 以上。"
    },
    {
      icon: "♻",
      step: "STEP 5",
      title: "5. 底灰炭匯再利用",
      desc: "氣化爐產出的高純度生物碳可回田改良土壤，或製成藝術化碳匯魚礁投入海洋，將碳素永久鎖定於大洋中。"
    }
  ];

  if (cchpNodes.length) {
    const iconEl = document.getElementById("cchp-detail-icon");
    const stepEl = document.getElementById("cchp-detail-step");
    const titleEl = document.getElementById("cchp-detail-title");
    const descEl = document.getElementById("cchp-detail-desc");

    cchpNodes.forEach((node) => {
      node.addEventListener("click", () => {
        const idx = Number(node.dataset.stepIndex);
        const item = cchpData[idx];
        if (!item) return;
        cchpNodes.forEach((n) => {
          n.classList.toggle("is-active", n === node);
          n.setAttribute("aria-selected", String(n === node));
        });
        iconEl.textContent = item.icon;
        stepEl.textContent = item.step;
        titleEl.textContent = item.title;
        descEl.textContent = item.desc;
        const card = node.closest(".container")?.querySelector(".cchp-detail-card");
        if (card) {
          card.classList.remove("is-switching");
          void card.offsetWidth;
          card.classList.add("is-switching");
        }
      });
    });
  }

  /* ---------- 3b. Header 捲動陰影與區塊進場動畫 ---------- */
  const siteHeader = document.querySelector(".site-header");
  if (siteHeader) {
    const syncHeader = () => siteHeader.classList.toggle("is-scrolled", window.scrollY > 18);
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  const revealEls = document.querySelectorAll(".reveal");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (revealEls.length) {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealPassed = () => {
        revealEls.forEach((el) => {
          if (el.classList.contains("is-visible")) return;
          if (el.getBoundingClientRect().top < window.innerHeight + 60) {
            el.classList.add("is-visible");
          }
        });
      };
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
          revealPassed();
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach((el) => observer.observe(el));
      window.addEventListener("scroll", revealPassed, { passive: true });
      revealPassed();
    }
  }

  /* ---------- 4. Lite YouTube 點擊才載入 iframe ---------- */
  document.querySelectorAll(".yt-lite").forEach((box) => {
    box.addEventListener("click", () => {
      const videoId = box.dataset.ytId;
      const title = box.dataset.ytTitle || "YouTube 影片";
      if (!videoId || box.querySelector("iframe")) return;
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
      iframe.title = title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      box.appendChild(iframe);
    });
  });

  /* ---------- 5. 聯絡表單 URL ?type= 分流 ---------- */
  const typeSelect = document.getElementById("inquiry-type");
  const groupFood = document.getElementById("group-food-waste");
  const groupEquip = document.getElementById("group-equipment");
  const typeHint = document.getElementById("type-hint");
  const form = document.getElementById("inquiry-form");
  const successBox = document.getElementById("form-success");

  const applyBranch = (val) => {
    if (!typeSelect) return;
    typeSelect.value = val;
    if (val === "food-waste") {
      groupFood.hidden = false;
      groupEquip.hidden = true;
      typeHint.textContent = "目前為「廚餘處理合作」模式：請補充物料地點、種類與預估量。";
    } else if (val === "equipment") {
      groupFood.hidden = true;
      groupEquip.hidden = false;
      typeHint.textContent = "目前為「設備或整廠建置」模式：優先填寫預計建置地點與規模。";
    } else {
      groupFood.hidden = true;
      groupEquip.hidden = true;
      typeHint.textContent = "目前為「其他合作洽詢」模式：請於備註欄簡述您的合作需求。";
    }
  };

  if (typeSelect) {
    const params = new URLSearchParams(window.location.search);
    const initialType = params.get("type");
    if (initialType === "food-waste" || initialType === "equipment" || initialType === "other") {
      applyBranch(initialType);
    } else {
      applyBranch(typeSelect.value);
    }

    typeSelect.addEventListener("change", (e) => {
      applyBranch(e.target.value);
      if (successBox) successBox.hidden = true;
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (successBox) {
        successBox.hidden = false;
        successBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }
});
