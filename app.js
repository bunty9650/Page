/* ==========================================
   Aether Interactive Landing Page Logic
   ========================================== */

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

const safeStorage = {
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      // ignore
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      // ignore
    }
  }
};

function initializeApp() {
  initMockDashboard();
  initFormController();
  initTicketInteraction();
  checkExistingRegistration();
}

/* ==========================================
   1. Mock Workspace Dashboard Interactivity
   ========================================== */
function initMockDashboard() {
  // Tabs switcher
  const tabs = document.querySelectorAll('.mockup-tab');
  const panels = document.querySelectorAll('.mockup-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTab = tab.getAttribute('data-tab');
      
      // Update tabs active state
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Update panels active state
      panels.forEach(panel => {
        panel.classList.remove('active');
        if (panel.id === `panel-${targetTab}`) {
          panel.classList.add('active');
        }
      });
    });
  });

  // Mock Tasks Flow checklist completion calculations
  const checkboxes = document.querySelectorAll('.task-checkbox');
  const progressPercent = document.getElementById('progress-percent');
  const progressBar = document.getElementById('tasks-progress-bar');
  const maxOffset = 314.16; // 2 * PI * r (r=50)

  function updateTaskProgress() {
    const total = checkboxes.length;
    if (total === 0) return;
    
    const checkedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
    const percentage = Math.round((checkedCount / total) * 100);
    
    // Update text
    progressPercent.textContent = `${percentage}%`;
    
    // Update stroke dashoffset
    const offset = maxOffset - (maxOffset * (percentage / 100));
    progressBar.style.strokeDashoffset = offset;
  }

  // Bind checkbox changes
  checkboxes.forEach(cb => {
    cb.addEventListener('change', updateTaskProgress);
  });

  // Initial calculation
  updateTaskProgress();

  // AI Assistant Mock Chat System
  const chatForm = document.getElementById('mock-chat-form');
  const chatInput = document.getElementById('mock-chat-input');
  const messagesBox = document.getElementById('chat-messages-box');
  const suggestions = document.querySelectorAll('.suggestion-chip');

  const botResponses = {
    'launch tasks': 'Here is your launch sequence status: 2 tasks remain. You need to finalize alpha testing and push early access tickets. Shall I mark them as complete for you?',
    'summarize notes': 'Yesterday\'s research notes highlight that user onboarding is currently 42% faster with ambient prompt chips. I have compiled these details into your Dark UI System board.',
    'product copy': 'Here\'s a headline option: "Aether: Your cognitive partner." Subhead: "A quiet assistant that reads your workflow, syncing tasks and designs before you even ask." Added this to your Launch Plan board.',
    'default': 'Processing context... I\'ve analyzed that query. Aether will sync this idea to your workspace boards and task lists. Try asking for "Launch Tasks" or clicking a chip below!'
  };

  function appendMessage(sender, text) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', sender);
    
    const avatarDiv = document.createElement('div');
    avatarDiv.classList.add('message-avatar');
    avatarDiv.textContent = sender === 'assistant' ? 'Æ' : 'U';
    
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content');
    
    const p = document.createElement('p');
    p.textContent = text;
    
    contentDiv.appendChild(p);
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    
    messagesBox.appendChild(messageDiv);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  function handleBotReply(userInput) {
    appendMessage('user', userInput);
    chatInput.value = '';

    // Show typing state indicator
    const typingMessage = document.createElement('div');
    typingMessage.classList.add('message', 'assistant', 'typing');
    typingMessage.innerHTML = `
      <div class="message-avatar">Æ</div>
      <div class="message-content"><p>Thinking...</p></div>
    `;
    messagesBox.appendChild(typingMessage);
    messagesBox.scrollTop = messagesBox.scrollHeight;

    setTimeout(() => {
      // Remove typing indicator
      typingMessage.remove();

      // Find matching response keyword
      const query = userInput.toLowerCase();
      let responseText = botResponses.default;
      
      if (query.includes('task') || query.includes('launch')) {
        responseText = botResponses['launch tasks'];
        // Let's also switch to tasks tab for visual cue!
        setTimeout(() => {
          document.querySelector('[data-tab="tasks"]').click();
        }, 1000);
      } else if (query.includes('note') || query.includes('summarize') || query.includes('research')) {
        responseText = botResponses['summarize notes'];
        setTimeout(() => {
          document.querySelector('[data-tab="canvas"]').click();
        }, 1000);
      } else if (query.includes('copy') || query.includes('announcement') || query.includes('draft')) {
        responseText = botResponses['product copy'];
      }

      appendMessage('assistant', responseText);
    }, 1200);
  }

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!chatInput.value.trim()) return;
    handleBotReply(chatInput.value.trim());
  });

  suggestions.forEach(chip => {
    chip.addEventListener('click', () => {
      const prompt = chip.getAttribute('data-prompt');
      handleBotReply(prompt);
    });
  });
}

/* ==========================================
   2. Interactive Multi-Step Form Controller
   ========================================== */
function initFormController() {
  const step1 = document.getElementById('form-step-1');
  const step2 = document.getElementById('form-step-2');
  const form = document.getElementById('waitlist-form');
  
  const btnNext = document.getElementById('btn-goto-step2');
  const btnBack = document.getElementById('btn-back-step1');
  const btnSubmit = document.getElementById('btn-submit-form');
  const spinner = document.getElementById('form-spinner');
  
  const userNameInput = document.getElementById('user-name');
  const userEmailInput = document.getElementById('user-email');
  const userPhoneInput = document.getElementById('user-phone');
  const userLocationInput = document.getElementById('user-location');
  
  const stepIndicators = document.querySelectorAll('.step-indicator');
  const line12 = document.getElementById('line-1-2');
  const line23 = document.getElementById('line-2-3');

  // Quick signup form on Hero
  const quickForm = document.getElementById('hero-quick-signup-form');
  const quickEmailInput = document.getElementById('hero-quick-email');

  if (quickForm) {
    quickForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = quickEmailInput.value.trim();
      if (email) {
        userEmailInput.value = email;
        // Smooth scroll to form section
        document.getElementById('waitlist-section').scrollIntoView({ behavior: 'smooth' });
        // Pulse the form to attract attention
        const wrapper = document.querySelector('.form-wrapper');
        wrapper.style.borderColor = 'var(--color-secondary)';
        setTimeout(() => {
          wrapper.style.borderColor = 'var(--border-color)';
        }, 1500);
      }
    });
  }

  // Validate Step 1 inputs
  function validateStep1() {
    let isValid = true;
    
    // Name validation
    const nameVal = userNameInput.value.trim();
    const nameGroup = userNameInput.closest('.input-group');
    if (nameVal.length < 2) {
      nameGroup.classList.add('invalid');
      isValid = false;
    } else {
      nameGroup.classList.remove('invalid');
    }

    // Email validation
    const emailVal = userEmailInput.value.trim();
    const emailGroup = userEmailInput.closest('.input-group');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailVal)) {
      emailGroup.classList.add('invalid');
      isValid = false;
    } else {
      emailGroup.classList.remove('invalid');
    }

    return isValid;
  }

  // Validate Step 2 inputs
  function validateStep2() {
    let isValid = true;
    
    // Phone validation
    const phoneVal = userPhoneInput.value.trim();
    const phoneGroup = userPhoneInput.closest('.input-group');
    const phonePattern = /^[\d\s()+-]{7,20}$/;
    if (!phonePattern.test(phoneVal)) {
      phoneGroup.classList.add('invalid');
      isValid = false;
    } else {
      phoneGroup.classList.remove('invalid');
    }

    // Location validation
    const locationVal = userLocationInput.value.trim();
    const locationGroup = userLocationInput.closest('.input-group');
    if (locationVal.length < 2) {
      locationGroup.classList.add('invalid');
      isValid = false;
    } else {
      locationGroup.classList.remove('invalid');
    }

    return isValid;
  }

  // Step transitions
  btnNext.addEventListener('click', () => {
    if (validateStep1()) {
      step1.classList.remove('active');
      step2.classList.add('active');
      
      // Update Stepper
      stepIndicators[0].classList.remove('active');
      stepIndicators[0].classList.add('completed');
      stepIndicators[1].classList.add('active');
      line12.classList.add('active');
    }
  });

  btnBack.addEventListener('click', () => {
    step2.classList.remove('active');
    step1.classList.add('active');
    
    // Update Stepper
    stepIndicators[1].classList.remove('active');
    stepIndicators[0].classList.remove('completed');
    stepIndicators[0].classList.add('active');
    line12.classList.remove('active');
  });

  // Main Form Submit Handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!validateStep2()) {
      return;
    }

    // Show spinner & disable submit
    btnSubmit.disabled = true;
    btnSubmit.querySelector('span').textContent = 'Generating Ticket...';
    spinner.style.display = 'block';

    const name = userNameInput.value.trim();
    const email = userEmailInput.value.trim();
    const phone = userPhoneInput.value.trim();
    const location = userLocationInput.value.trim();

    // Simulate server side signup delay
    setTimeout(() => {
      // Generate Queue and Referral values
      const randomId = Math.floor(10000 + Math.random() * 90000);
      const queuePos = `#AETH-${randomId}`;
      const refLink = `https://page-nine-mocha.vercel.app/?utm_source=aether&ref=aeth-${randomId}`;
      
      const userData = {
        name,
        email,
        phone,
        location,
        queuePos,
        refLink,
        date: new Date().toISOString().split('T')[0]
      };

      // Save to local storage
      safeStorage.setItem('aether_waitlist_user', JSON.stringify(userData));
      
      // Complete stepper visualization
      stepIndicators[1].classList.remove('active');
      stepIndicators[1].classList.add('completed');
      stepIndicators[2].classList.add('active');
      line23.classList.add('active');

      renderTicket(userData);
      triggerConfetti();
    }, 1800);
  });

  // Reset form back to step 1 (allows testing repeatedly)
  const btnReset = document.getElementById('btn-reset-form');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      safeStorage.removeItem('aether_waitlist_user');
      form.reset();
      
      // Reset forms container
      document.getElementById('ticket-result-container').classList.remove('active');
      form.style.display = 'block';
      step1.classList.add('active');
      step2.classList.remove('active');

      // Reset Stepper UI
      stepIndicators.forEach(ind => {
        ind.classList.remove('active', 'completed');
      });
      stepIndicators[0].classList.add('active');
      line12.classList.remove('active');
      line23.classList.remove('active');
      
      // Reset button states
      btnSubmit.disabled = false;
      btnSubmit.querySelector('span').textContent = 'Generate Access Ticket';
      spinner.style.display = 'none';
    });
  }
}

/* ==========================================
   3. Render custom Access Ticket
   ========================================== */
function renderTicket(userData) {
  // Hide form container
  document.getElementById('waitlist-form').style.display = 'none';
  
  // Fill ticket data
  document.getElementById('ticket-holder-name').textContent = userData.name;
  document.getElementById('ticket-holder-email').textContent = userData.email;
  document.getElementById('ticket-holder-phone').textContent = userData.phone;
  document.getElementById('ticket-holder-location').textContent = userData.location;
  
  const dateEl = document.getElementById('ticket-date');
  if (dateEl) {
    dateEl.textContent = `Registered: ${userData.date}`;
  }
  
  document.getElementById('ticket-queue-number').textContent = userData.queuePos;
  
  // Fill referral link box
  document.getElementById('referral-link').value = userData.refLink;

  // Show ticket container
  document.getElementById('ticket-result-container').classList.add('active');
}

/* ==========================================
   4. Holographic ticket interactive motion (3D Tilt)
   ========================================== */
function initTicketInteraction() {
  const cardWrapper = document.getElementById('ticket-interactive-card');
  const card = cardWrapper.querySelector('.ticket-card');
  const shine = cardWrapper.querySelector('.ticket-shine');

  cardWrapper.addEventListener('mousemove', (e) => {
    const rect = cardWrapper.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within element
    const y = e.clientY - rect.top;  // y position within element

    // Calculate rotation limits (-15 to 15 deg)
    const rotateX = -((rect.height / 2 - y) / (rect.height / 2)) * 12;
    const rotateY = ((rect.width / 2 - x) / (rect.width / 2)) * 12;

    // Apply styles to card
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;

    // Calculate shine position
    const shineX = (x / rect.width) * 100;
    const shineY = (y / rect.height) * 100;
    shine.style.backgroundPosition = `${shineX}% ${shineY}%`;
  });

  cardWrapper.addEventListener('mouseleave', () => {
    // Smooth reset
    card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    card.style.transition = 'transform 0.5s ease';
    shine.style.backgroundPosition = '50% 50%';
  });

  cardWrapper.addEventListener('mouseenter', () => {
    // Remove transition for immediate mouse tracking response
    card.style.transition = 'none';
  });

  // Copy referral link logic
  const copyBtn = document.getElementById('btn-copy-ref');
  const copyInput = document.getElementById('referral-link');
  const copyToast = document.getElementById('copy-toast');

  copyBtn.addEventListener('click', () => {
    copyInput.select();
    copyInput.setSelectionRange(0, 99999); // for mobile devices
    
    navigator.clipboard.writeText(copyInput.value)
      .then(() => {
        // Show Toast
        copyToast.style.display = 'block';
        copyBtn.textContent = 'Copied!';
        copyBtn.style.backgroundColor = 'var(--color-secondary)';
        copyBtn.style.color = 'var(--bg-dark)';
        
        setTimeout(() => {
          copyToast.style.display = 'none';
          copyBtn.textContent = 'Copy';
          copyBtn.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
          copyBtn.style.color = 'var(--color-text-primary)';
        }, 2000);
      })
      .catch(err => {
        console.error('Failed to copy text: ', err);
      });
  });

  // Download Ticket as Text/Ticket details certificate
  const downloadBtn = document.getElementById('btn-download-ticket');
  downloadBtn.addEventListener('click', () => {
    const name = document.getElementById('ticket-holder-name').textContent;
    const email = document.getElementById('ticket-holder-email').textContent;
    const phone = document.getElementById('ticket-holder-phone').textContent;
    const location = document.getElementById('ticket-holder-location').textContent;
    const queue = document.getElementById('ticket-queue-number').textContent;
    
    // Create an SVG-based Ticket download
    const svgContent = `
      <svg width="400" height="280" viewBox="0 0 400 280" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="400" height="280" rx="16" fill="#0f0f1d"/>
        <rect width="400" height="280" rx="16" stroke="#7c3aed" stroke-width="2"/>
        <text x="30" y="45" fill="#ffffff" font-family="sans-serif" font-size="18" font-weight="bold">AETHER ACCESS PASS</text>
        <text x="300" y="45" fill="#06b6d4" font-family="sans-serif" font-size="11" font-weight="bold">BETA v1.0</text>
        
        <text x="30" y="95" fill="#94a3b8" font-family="sans-serif" font-size="9" font-weight="bold">HOLDER</text>
        <text x="30" y="115" fill="#ffffff" font-family="sans-serif" font-size="15" font-weight="bold">${name}</text>
        
        <text x="30" y="150" fill="#94a3b8" font-family="sans-serif" font-size="9" font-weight="bold">EMAIL</text>
        <text x="30" y="165" fill="#ffffff" font-family="sans-serif" font-size="12">${email}</text>

        <text x="30" y="195" fill="#94a3b8" font-family="sans-serif" font-size="9" font-weight="bold">PHONE</text>
        <text x="30" y="210" fill="#ffffff" font-family="sans-serif" font-size="12">${phone}</text>

        <text x="220" y="195" fill="#94a3b8" font-family="sans-serif" font-size="9" font-weight="bold">LOCATION</text>
        <text x="220" y="210" fill="#ffffff" font-family="sans-serif" font-size="12">${location}</text>
        
        <text x="30" y="245" fill="#94a3b8" font-family="sans-serif" font-size="9" font-weight="bold">QUEUE POSITION</text>
        <text x="30" y="260" fill="#06b6d4" font-family="sans-serif" font-size="16" font-weight="bold">${queue}</text>
        
        <!-- Ticket cut notch aesthetic simulation -->
        <circle cx="0" cy="140" r="10" fill="#0b0b14"/>
        <circle cx="400" cy="140" r="10" fill="#0b0b14"/>
      </svg>
    `;

    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Aether_Ticket_${name.replace(/\s+/g, '_')}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });
}

/* ==========================================
   5. Confetti explosion effect
   ========================================== */
function triggerConfetti() {
  const container = document.getElementById('confetti-holder');
  if (!container) return;
  
  container.innerHTML = '';
  const colors = ['#06b6d4', '#8b5cf6', '#ec4899', '#3b82f6', '#10b981'];
  
  for (let i = 0; i < 70; i++) {
    const piece = document.createElement('div');
    piece.classList.add('confetti-piece');
    
    // Random positions and delays
    piece.style.left = Math.random() * 100 + '%';
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = (Math.random() * 0.5) + 's';
    piece.style.animationDuration = (Math.random() * 1.5 + 2) + 's';
    
    // Random size
    const size = Math.random() * 8 + 6;
    piece.style.width = size + 'px';
    piece.style.height = size + 'px';
    
    container.appendChild(piece);
  }
}

/* ==========================================
   6. Check for pre-existing waitlist data
   ========================================== */
function checkExistingRegistration() {
  const savedData = safeStorage.getItem('aether_waitlist_user');
  if (savedData) {
    try {
      const userData = JSON.parse(savedData);
      
      // If legacy format, discard and restart registration
      if (!userData.phone || !userData.location) {
        safeStorage.removeItem('aether_waitlist_user');
        return;
      }

      // Speed visualizer components to step 3 directly
      const stepIndicators = document.querySelectorAll('.step-indicator');
      const line12 = document.getElementById('line-1-2');
      const line23 = document.getElementById('line-2-3');

      stepIndicators[0].classList.add('completed');
      stepIndicators[1].classList.add('completed');
      stepIndicators[2].classList.add('active');
      line12.classList.add('active');
      line23.classList.add('active');

      renderTicket(userData);
    } catch (e) {
      console.error('Error parsing stored registration details: ', e);
    }
  }
}
