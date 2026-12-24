// ==========================================================================
// D DENTAL CARE, A Multispeciality Dental Clinic - Interactive Logic
// ==========================================================================

// Easy-to-update clinic hours configuration (24-hour format, IST)
const CLINIC_CONFIG = {
  openHour: 9,
  openMinute: 0,
  closeHour: 20,
  closeMinute: 30,
  phoneE164: '+917099932030',
  whatsappNumber: '917099932030',
  clinicName: 'D DENTAL CARE, A Multispeciality Dental Clinic',
};

document.addEventListener('DOMContentLoaded', () => {
  initOperatingStatus();
  initMobileMenu();
  initServiceTabs();
  initBookingForm();
  initScrollReveal();
});

/**
 * Updates the live "Open Now · Closes 8:30 PM" status indicator based on IST time.
 */
function initOperatingStatus() {
  const statusEls = document.querySelectorAll('[data-clinic-status]');
  if (!statusEls.length) return;

  // Compute current time in Asia/Kolkata (IST, UTC+5:30)
  const now = new Date();
  const istParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(now);

  const hour = Number(istParts.find((p) => p.type === 'hour')?.value ?? now.getHours());
  const minute = Number(istParts.find((p) => p.type === 'minute')?.value ?? now.getMinutes());
  const currentMins = hour * 60 + minute;
  const openMins = CLINIC_CONFIG.openHour * 60 + CLINIC_CONFIG.openMinute;
  const closeMins = CLINIC_CONFIG.closeHour * 60 + CLINIC_CONFIG.closeMinute;

  const isOpen = currentMins >= openMins && currentMins < closeMins;

  statusEls.forEach((el) => {
    const dot = el.querySelector('.status-dot');
    const text = el.querySelector('.status-text');
    if (isOpen) {
      if (dot) dot.classList.remove('closed');
      if (text) text.textContent = 'Open Now · Closes 8:30 PM';
    } else {
      if (dot) dot.classList.add('closed');
      if (text) text.textContent = 'Closed Now · Opens 9:00 AM';
    }
  });
}

/**
 * Mobile hamburger menu toggle & auto-close on link click.
 */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!toggleBtn || !mobileMenu) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/**
 * Filterable Services Tabs (All + 5 Categories covering all 25 services).
 */
function initServiceTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const serviceCards = document.querySelectorAll('.service-card');
  if (!tabBtns.length || !serviceCards.length) return;

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.category;

      tabBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      serviceCards.forEach((card) => {
        if (category === 'all' || card.dataset.category === category) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/**
 * Appointment Request Form submission + WhatsApp handoff.
 */
function initBookingForm() {
  const form = document.getElementById('appointmentForm');
  const confirmation = document.getElementById('bookingConfirmation');
  const whatsappSendBtn = document.getElementById('sendViaWhatsappBtn');
  const resetBtn = document.getElementById('bookAnotherBtn');
  const dateInput = document.getElementById('preferredDate');

  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  if (!form || !confirmation) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('patientName').value.trim();
    const phone = document.getElementById('patientPhone').value.trim();
    const date = document.getElementById('preferredDate').value;
    const slot = document.getElementById('timeSlot').value;
    const service = document.getElementById('serviceNeeded').value;
    const notes = document.getElementById('patientNotes').value.trim();

    const summaryEl = document.getElementById('confirmSummary');
    if (summaryEl) {
      summaryEl.textContent = `Thank you, ${name}. We have received your request for ${service} on ${date || 'your preferred date'} (${slot}). Our front desk will call you at ${phone} shortly.`;
    }

    const messageLines = [
      `Hello D Dental Care, I would like to request an appointment:`,
      `• Patient Name: ${name}`,
      `• Phone: ${phone}`,
      `• Service: ${service}`,
      `• Preferred Date: ${date || 'Flexible'}`,
      `• Time Slot: ${slot}`,
    ];
    if (notes) {
      messageLines.push(`• Note/Symptoms: ${notes}`);
    }

    if (whatsappSendBtn) {
      const encoded = encodeURIComponent(messageLines.join('\n'));
      whatsappSendBtn.href = `https://wa.me/${CLINIC_CONFIG.whatsappNumber}?text=${encoded}`;
    }

    form.style.display = 'none';
    confirmation.classList.add('visible');
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      confirmation.classList.remove('visible');
      form.style.display = 'block';
    });
  }
}

/**
 * Subtle scroll-reveal animations using IntersectionObserver.
 */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}
