document.addEventListener('DOMContentLoaded', function() {
    
    // ===============================================
    // 1. Existing Image Slider Logic (Untouched)
    // ===============================================
    const slider = document.querySelector('.image-slider .slider');
    const imageAfter = document.querySelector('.image-slider .image-after');

    if (slider && imageAfter) {
        slider.addEventListener('input', (e) => {
            imageAfter.style.clipPath = `polygon(${e.target.value}% 0, 100% 0, 100% 100%, ${e.target.value}% 100%)`;
        });
    }

    // ===============================================
    // 1b. Owner Section: scroll reveal + 3D tilt
    // ===============================================
    const ownerSection = document.getElementById('owner');
    const ownerPhoto = document.querySelector('.owner-photo');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (ownerSection && 'IntersectionObserver' in window && !reduceMotion) {
        ownerSection.classList.add('reveal-ready');
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                ownerSection.classList.add('in-view');
                observer.disconnect();
                // Once the entrance has played, drop the reveal classes so
                // hover effects (button lift) run without the stagger delays.
                setTimeout(() => ownerSection.classList.remove('reveal-ready', 'in-view'), 1800);
            });
        }, { threshold: 0.25 });
        revealObserver.observe(ownerSection);
    }

    if (ownerPhoto && !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const maxTilt = 10; // degrees
        ownerPhoto.addEventListener('mousemove', (e) => {
            const rect = ownerPhoto.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            ownerPhoto.style.setProperty('--rx', `${(x * maxTilt * 2).toFixed(2)}deg`);
            ownerPhoto.style.setProperty('--ry', `${(-y * maxTilt * 2).toFixed(2)}deg`);
        });
        ownerPhoto.addEventListener('mouseleave', () => {
            ownerPhoto.style.setProperty('--rx', '0deg');
            ownerPhoto.style.setProperty('--ry', '0deg');
        });
    }

    // ===============================================
    // 2. New & Improved Chatbot Logic
    // ===============================================
    const chatBubble = document.getElementById('chat-bubble');
    const chatWindow = document.getElementById('chat-window');
    const closeBtn = document.getElementById('chat-close-btn');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');

    // --- Toggle Chat Window ---
    chatBubble.addEventListener('click', () => {
        chatWindow.classList.toggle('hidden');
        if (!chatWindow.classList.contains('hidden')) {
            addWelcomeMessage();
        }
    });

    closeBtn.addEventListener('click', () => {
        chatWindow.classList.add('hidden');
    });

    // --- Handle Form Submission ---
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const userMessage = chatInput.value.trim();
        if (userMessage === '') return;

        addMessage(userMessage, 'user');
        chatInput.value = '';

        setTimeout(() => {
            const botResponse = getBotResponse(userMessage);
            addMessage(botResponse, 'bot');
        }, 1000);
    });

    // --- Add a message to the chat window ---
    function addMessage(message, sender) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', sender);
        messageElement.innerHTML = message;
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // --- Add the initial welcome message ---
    let welcomeMessageSent = false;
    function addWelcomeMessage() {
        if (!welcomeMessageSent) {
            const welcomeText = "Hello! Welcome to Shree Durga Carwash. Ask me anything about our services, prices, hours, or location. For a list of commands, type 'help'.";
            addMessage(welcomeText, 'bot');
            welcomeMessageSent = true;
        }
    }

    // ===============================================
    // 3. AUTOMATIC COPYRIGHT YEAR (MOVED HERE)
    // ===============================================
    // Find the span and set its text to the current year
    document.getElementById('current-year').textContent = new Date().getFullYear();

    // =================================================================
    // --- CHATBOT BRAIN: EXPANDED KEYWORD MATCHING (THE NEW PART) ---
    // =================================================================
    function getBotResponse(input) {
        const text = input.toLowerCase().trim();

        // -- Group 1: Specific Service Questions --
        // (Silence coating and A/C are checked before the generic "coating"/underbody rule.)
        if (text.includes('silence') || text.includes('noise') || text.includes('sound')) {
            return "Our <b>Silence Coating</b> is a sound-deadening layer applied to the underbody and wheel arches. It cuts road and tyre noise for a noticeably quieter ride.";
        }
        if (/\ba\/?c\b/.test(text) || text.includes('air con') || text.includes('aircon') || text.includes('cooling') || text.includes('smell')) {
            return "Our <b>A/C Cleaning Foam</b> service clears dust, germs and bad smells from the A/C vents and cooling coil, so the air comes out fresh and cool.";
        }
        if (text.includes('interior') || text.includes('inside') || text.includes('seat') || text.includes('carpet') || text.includes('cabin')) {
            return "Our <b>Interior Cleaning Foam</b> deep-cleans seats, carpets, roof lining and the dashboard, lifting dirt and stains and leaving the cabin fresh.";
        }
        if (text.includes('polish') || text.includes('wax') || text.includes('shine') || text.includes('swirl') || text.includes('scratch')) {
            return "Our <b>Body Polish</b> removes dullness and light swirl marks and brings back a deep, glossy shine to your car's paint.";
        }
        if (text.includes('underbody') || text.includes('under body') || text.includes('coating') || text.includes('rust')) {
            return "Our <b>Underbody Coating</b> applies a durable, protective layer to your car's chassis. It's highly recommended to prevent rust and corrosion from moisture and road grime, extending the life of your vehicle.";
        }

        // -- Group 2: General Service & Price Questions --
        if (text.includes('service') || text.includes('options') || text.includes('package')) {
            return "We offer these services: <br><b>• Interior Cleaning Foam</b><br><b>• Body Polish</b><br><b>• Underbody Coating</b><br><b>• Silence Coating</b><br><b>• A/C Cleaning Foam</b><br><br>You can ask me for details on any of these!";
        }
        if (text.includes('price') || text.includes('cost') || text.includes('how much') || text.includes('rates')) {
            return "Our prices are very competitive! For a precise quote based on your vehicle and the services you need (like Body Polish or Underbody Coating), it's best to call us at <a href='tel:+917349711886'>+91 7349711886</a> or visit us directly.";
        }

        // -- Group 3: Operational Questions --
        if (text.includes('hour') || text.includes('open') || text.includes('time') || text.includes('sunday')) {
            return "Our opening hours are: <br>• <b>Monday - Saturday:</b> 8:00 AM - 7:00 PM <br>• <b>Sunday:</b> 8:00 AM - 2:00 PM <br><br>Yes, we are open on Sundays!";
        }
        if (text.includes('how long') || text.includes('duration') || text.includes('wait')) {
            return "A standard wash typically takes about 20-30 minutes. For more detailed services like Underbody Coating, it may take longer. We always work efficiently to get you back on the road as soon as possible!";
        }
        if (text.includes('appointment') || text.includes('book') || text.includes('schedule')) {
            return "No appointment is necessary! We operate on a first-come, first-served basis. Just drive in during our business hours.";
        }
        if (text.includes('payment') || text.includes('pay') || text.includes('card') || text.includes('upi') || text.includes('gpay')) {
            return "We accept multiple payment methods for your convenience, including: <br><b>• Cash</b><br><b>• UPI</b> (Google Pay, PhonePe, etc.)<br><b>• Credit/Debit Cards</b>";
        }

        // -- Group 4: Location & Contact --
        if (text.includes('location') || text.includes('where') || text.includes('address') || text.includes('directions')) {
            return "You can find us at: <br><b>Near Kadambar Katte, Hosangadi, Manjeshwar, Kasaragod.</b><br>There is a map on the bottom of our website to help you with directions!";
        }
        if (text.includes('contact') || text.includes('phone') || text.includes('number')) {
            return "You can reach us at: <br>• <a href='tel:+917349711886'>+91 7349711886</a><br>• <a href='tel:+918792890048'>+91 8792890048</a>";
        }
        if (text.includes('owner') || text.includes('proprietor') || text.includes('shivaraj')) {
            return "The proprietor of Shree Durga Carwash is <b>Shivaraj Shetty</b>. He ensures top-quality service for every customer.";
        }

        // -- Group 5: Conversational & Help --
        if (text.includes('hello') || text.includes('hi') || text.includes('hey')) {
            return "Hello there! How can I help you today?";
        }
        if (text.includes('thanks') || text.includes('thank you') || text.includes('ok')) {
            return "You're welcome! Is there anything else I can assist with?";
        }
        if (text.includes('bye') || text.includes('goodbye')) {
            return "Thank you for visiting! Have a great day.";
        }
        if (text.includes('help') || text.includes('command')) {
            return "You can ask me about: <br>• 'services', 'polish', 'silence coating' or 'A/C cleaning'<br>• 'price' or 'cost'<br>• 'hours' or 'timings'<br>• 'location' or 'address'<br>• 'payment methods'<br>• 'how long does a wash take?'";
        }

        // --- Fallback for unknown questions ---
        return "I'm sorry, I don't have information on that. You can try asking about 'services', 'hours', or 'location'. For any other questions, please give us a call at <a href='tel:+917349711886'>+91 7349711886</a>.";
    }
});

