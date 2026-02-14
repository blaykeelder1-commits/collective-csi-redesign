// ===== Collective CSI - Main JS =====

document.addEventListener('DOMContentLoaded', () => {
  // --- Navbar scroll effect ---
  const navbar = document.querySelector('.navbar');
  const backToTop = document.querySelector('.back-to-top');

  const handleScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 600);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });

  // --- Back to top ---
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Mobile nav toggle ---
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // --- Active nav link on scroll ---
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -60% 0px' });

  sections.forEach(s => sectionObserver.observe(s));


  // --- Gallery carousel + tabs ---
  const tabs = document.querySelectorAll('.gallery-tab');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const galleryTrack = document.querySelector('.gallery-track');
  const arrowLeft = document.querySelector('.gallery-arrow-left');
  const arrowRight = document.querySelector('.gallery-arrow-right');

  // Filter tabs
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;

      galleryItems.forEach(item => {
        if (filter === 'all' || item.dataset.category === filter) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
      galleryTrack.scrollTo({ left: 0 });
    });
  });

  // Arrow scroll buttons
  const scrollAmount = 360;
  arrowLeft.addEventListener('click', () => {
    galleryTrack.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  });
  arrowRight.addEventListener('click', () => {
    galleryTrack.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  });

  // Drag to scroll
  let isDragging = false;
  let wasDragged = false;
  let startX, scrollLeft;

  galleryTrack.addEventListener('mousedown', (e) => {
    isDragging = true;
    wasDragged = false;
    startX = e.pageX - galleryTrack.offsetLeft;
    scrollLeft = galleryTrack.scrollLeft;
    galleryTrack.style.scrollBehavior = 'auto';
  });

  galleryTrack.addEventListener('mouseleave', () => { isDragging = false; });
  galleryTrack.addEventListener('mouseup', () => { isDragging = false; galleryTrack.style.scrollBehavior = 'smooth'; });

  galleryTrack.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    wasDragged = true;
    const x = e.pageX - galleryTrack.offsetLeft;
    const walk = (x - startX) * 1.5;
    galleryTrack.scrollLeft = scrollLeft - walk;
  });

  // --- Lightbox ---
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = lightbox.querySelector('img');
  const lightboxClose = lightbox.querySelector('.lightbox-close');
  const lightboxPrev = lightbox.querySelector('.lightbox-prev');
  const lightboxNext = lightbox.querySelector('.lightbox-next');
  let currentLightboxIndex = 0;

  function getVisibleItems() {
    return Array.from(galleryItems).filter(item => item.style.display !== 'none');
  }

  function openLightbox(index) {
    const visibleItems = getVisibleItems();
    currentLightboxIndex = index;
    const img = visibleItems[index].querySelector('img');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function navigateLightbox(dir) {
    const visibleItems = getVisibleItems();
    currentLightboxIndex = (currentLightboxIndex + dir + visibleItems.length) % visibleItems.length;
    const img = visibleItems[currentLightboxIndex].querySelector('img');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
  }

  galleryItems.forEach(item => {
    item.addEventListener('click', (e) => {
      // Don't open lightbox if user was dragging
      if (wasDragged) { wasDragged = false; return; }
      const visible = getVisibleItems();
      const idx = visible.indexOf(item);
      openLightbox(idx >= 0 ? idx : 0);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
  lightboxNext.addEventListener('click', () => navigateLightbox(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

  // --- Stats counter animation ---
  const statNumbers = document.querySelectorAll('.stat-number');
  let statsCounted = false;

  function animateCounters() {
    statNumbers.forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 2000;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  const statsSection = document.querySelector('.stats-grid');
  if (statsSection) {
    const statsObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !statsCounted) {
        statsCounted = true;
        animateCounters();
      }
    }, { threshold: 0.3 });
    statsObserver.observe(statsSection);
  }

  // --- FAQ Accordion ---
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isActive = item.classList.contains('active');

      // Close all others
      document.querySelectorAll('.faq-item').forEach(el => el.classList.remove('active'));

      // Toggle current
      if (!isActive) item.classList.add('active');
    });
  });

  // --- Contact form (demo handler) ---
  const contactForm = document.querySelector('.contact-form form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('.btn');
      const originalText = btn.textContent;
      btn.textContent = 'Message Sent!';
      btn.style.background = '#2ecc71';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        contactForm.reset();
      }, 3000);
    });
  }

  // --- Chat Widget ---
  const chatWidget = document.querySelector('.chat-widget');
  const chatToggle = document.querySelector('.chat-toggle');
  const chatBody = document.querySelector('.chat-body');
  const chatForm = document.querySelector('.chat-form');
  const chatInput = document.querySelector('.chat-input');
  const quickBtns = document.querySelectorAll('.chat-quick-btn');

  // Bot response map — instant answers to common questions
  const botResponses = {
    "I'm interested in buying a tiny home": "That's great to hear! Our standard builds are 12' x 36' with 1 bed/1 bath, a covered porch, full kitchen with appliances, and mini split A/C. Build time is approximately 6 weeks and we also do custom layouts. Would you like to schedule a call to discuss your build and get a quote?",
    "I'd like to learn about renting": "We'd love to have you! Our rental units are ~400 sq ft, fully furnished with kitchen appliances and mini split A/C. All bills paid — electric, water, and trash included. Pets are welcome too. Want me to check current availability and rates for you?",
    "Tell me about investment opportunities": "We build turn-key tiny home communities — 6+ units with full infrastructure including driveways, septic, and tenant placement. It's a strong cash-flow opportunity in the affordable housing market. We handle everything from construction to finding renters. Can we set up a call to discuss your investment goals?",
    "I have a question": "Of course! Feel free to type your question below and I'll do my best to help. You can also call Brandon directly at (903) 316-8617 or email collectivecsi@gmail.com for a faster response.",
    "How much does a tiny home cost?": "Pricing depends on your build — standard or custom layout, finishes, and features. Every home is fully built and delivered move-in ready. We can also connect you with financing contacts. Want to schedule a call to get a personalized quote?",
    "Do you deliver?": "Yes! We handle delivery and full setup. Your tiny home arrives completely move-in ready — kitchen appliances installed, A/C running, porch attached. Just bring your stuff and you're home.",
    "Can I see a home in person?": "Absolutely! We'd love to show you our builds. Give Brandon a call at (903) 316-8617 or send us a message through the contact form to schedule a visit. We're located in East Texas.",
    "What's included in the rent?": "Everything! Your rent covers the unit plus all utilities — electricity, water, and trash. The homes come with a full kitchen (stove, fridge), mini split A/C and heat, a full bathroom, and a covered porch. Pets are welcome. Contact us for current rates."
  };

  // Find closest matching response
  function getBotResponse(msg) {
    const lower = msg.toLowerCase();
    // Check for keyword matches
    if (lower.includes('buy') || lower.includes('purchase') || lower.includes('order')) {
      return botResponses["I'm interested in buying a tiny home"];
    }
    if (lower.includes('rent') || lower.includes('lease') || lower.includes('move in')) {
      return botResponses["I'd like to learn about renting"];
    }
    if (lower.includes('invest') || lower.includes('development') || lower.includes('return')) {
      return botResponses["Tell me about investment opportunities"];
    }
    if (lower.includes('cost') || lower.includes('price') || lower.includes('how much') || lower.includes('afford')) {
      return botResponses["How much does a tiny home cost?"];
    }
    if (lower.includes('deliver') || lower.includes('ship') || lower.includes('transport')) {
      return botResponses["Do you deliver?"];
    }
    if (lower.includes('visit') || lower.includes('see') || lower.includes('tour') || lower.includes('person')) {
      return botResponses["Can I see a home in person?"];
    }
    if (lower.includes('included') || lower.includes('utilities') || lower.includes('bills')) {
      return botResponses["What's included in the rent?"];
    }
    // Default
    return "Thanks for reaching out! For the fastest response, give Brandon a call at (903) 316-8617 or fill out our contact form. We typically respond within an hour during business hours.";
  }

  function addMessage(text, type) {
    const msg = document.createElement('div');
    msg.className = `chat-message ${type}`;
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    if (type === 'bot') {
      bubble.innerHTML = text; // Bot responses are our own trusted strings
    } else {
      bubble.textContent = text; // User input — escape HTML
    }
    msg.appendChild(bubble);
    if (type === 'bot') {
      const time = document.createElement('span');
      time.className = 'chat-time';
      time.textContent = 'Brandon Berry, Owner';
      msg.appendChild(time);
    }
    chatBody.appendChild(msg);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function showTypingThenReply(text) {
    // Show typing indicator
    const typing = document.createElement('div');
    typing.className = 'chat-message bot';
    typing.innerHTML = '<div class="chat-typing"><span></span><span></span><span></span></div>';
    chatBody.appendChild(typing);
    chatBody.scrollTop = chatBody.scrollHeight;

    // Replace with response after delay
    setTimeout(() => {
      chatBody.removeChild(typing);
      addMessage(text, 'bot');
    }, 1200);
  }

  if (chatToggle) {
    chatToggle.addEventListener('click', () => {
      chatWidget.classList.toggle('active');
    });
  }

  // Quick reply buttons
  quickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const msg = btn.dataset.msg;
      addMessage(msg, 'user');
      // Hide quick replies after first use
      document.querySelector('.chat-quick-replies').style.display = 'none';
      const response = botResponses[msg] || getBotResponse(msg);
      showTypingThenReply(response);
    });
  });

  // Free text input
  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = chatInput.value.trim();
      if (!msg) return;
      addMessage(msg, 'user');
      chatInput.value = '';
      document.querySelector('.chat-quick-replies').style.display = 'none';
      const response = getBotResponse(msg);
      showTypingThenReply(response);
    });
  }
});
