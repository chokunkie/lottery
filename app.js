document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let tickets = []; // Array of { group: "1", number: "123" }
    
    const groupNames = {
        "1": "ครองแครงพินาศ",
        "2": "บ้านท้ายบ้าบิ่น",
        "3": "บ้านครองแครงกะทิสด",
        "4": "บ้านขนมเปียกปูน",
        "5": "บ้านบัวลอยไข่หวาน",
        "6": "บ้านโรตีท้ายบังบ่าว",
        "7": "บ้านsugar",
        "8": "บ้านมาการอง อุอิ",
        "9": "บ้านครองแครง",
        "10": "บ้านลอดช่อง"
    };
    
    // --- DOM Elements ---
    const spinBtn = document.getElementById('spin-btn');
    const resultDisplay = document.getElementById('result-display');
    const winningNumberEl = document.getElementById('winning-number');
    
    const groupSelect = document.getElementById('group-select');
    const ticketInput = document.getElementById('ticket-input');
    const btnAddTicket = document.getElementById('btn-add-ticket');
    const btnResetTickets = document.getElementById('btn-reset-tickets');
    const ticketListEl = document.getElementById('ticket-list');
    const ticketCountEl = document.getElementById('ticket-count');
    
    const winnersCard = document.getElementById('winners-card');
    const winnersListEl = document.getElementById('winners-list');
    
    const timerDisplay = document.getElementById('timer-display');
    const btnTimerStart = document.getElementById('btn-timer-start');
    const btnTimerReset = document.getElementById('btn-timer-reset');

    // --- Timer Logic ---
    let timerInterval = null;
    let timeLeft = 15 * 60; // 15 minutes in seconds
    let isTimerRunning = false;

    function updateTimerDisplay() {
        const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
        const s = (timeLeft % 60).toString().padStart(2, '0');
        timerDisplay.textContent = `${m}:${s}`;
        
        if (timeLeft <= 60) {
            timerDisplay.style.color = 'var(--danger-red)';
        } else {
            timerDisplay.style.color = 'var(--primary-blue)';
        }
    }

    btnTimerStart.addEventListener('click', () => {
        if (isTimerRunning) {
            clearInterval(timerInterval);
            btnTimerStart.innerHTML = 'เริ่มต่อ';
            isTimerRunning = false;
        } else {
            if (timeLeft === 0) return;
            isTimerRunning = true;
            btnTimerStart.innerHTML = 'พัก';
            timerInterval = setInterval(() => {
                timeLeft--;
                updateTimerDisplay();
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    isTimerRunning = false;
                    btnTimerStart.innerHTML = 'หมดเวลา!';
                    // Auto spin if exactly 1 ticket
                    if (tickets.length === 1) {
                        alert('หมดเวลา! มีผู้ซื้อโพยแค่คนเดียว ได้รับรางวัลไปเลย!');
                        spinBtn.click();
                    }
                }
            }, 1000);
        }
    });

    btnTimerReset.addEventListener('click', () => {
        clearInterval(timerInterval);
        isTimerRunning = false;
        timeLeft = 15 * 60;
        updateTimerDisplay();
        btnTimerStart.innerHTML = 'เริ่ม/พัก';
    });


    // --- Ticket Logic ---
    btnAddTicket.addEventListener('click', () => {
        const group = groupSelect.value;
        const number = ticketInput.value.trim();

        if (!group) {
            alert('กรุณาเลือกกลุ่มก่อนครับ');
            return;
        }
        if (!/^\d{3}$/.test(number)) {
            alert('กรุณากรอกตัวเลข 3 หลักให้ถูกต้องครับ (เช่น 045)');
            return;
        }

        // Add ticket
        tickets.push({ group, number });
        
        // Render
        renderTickets();
        
        // Clear input
        ticketInput.value = '';
        ticketInput.focus();
    });

    function renderTickets() {
        ticketCountEl.textContent = tickets.length;
        if (tickets.length === 0) {
            ticketListEl.innerHTML = '<p class="empty-msg">ยังไม่มีการแทงหวยในรอบนี้</p>';
            return;
        }

        ticketListEl.innerHTML = '';
        // Show newest top
        [...tickets].reverse().forEach(t => {
            const div = document.createElement('div');
            div.className = 'ticket-item';
            const groupName = groupNames[t.group] || t.group;
            const displayGroup = isNaN(t.group) ? t.group : `กลุ่ม ${t.group} - ${groupName}`;
            div.innerHTML = `
                <span class="t-group">${displayGroup}</span>
                <span class="t-num">${t.number}</span>
            `;
            ticketListEl.appendChild(div);
        });
    }

    // Allow Enter key to add ticket
    ticketInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            btnAddTicket.click();
        }
    });

    btnResetTickets.addEventListener('click', () => {
        if (tickets.length === 0 && resultDisplay.classList.contains('hidden')) return;
        
        if (confirm('คุณต้องการล้างข้อมูลเพื่อเริ่มรอบใหม่ใช่ไหม?')) {
            tickets = [];
            renderTickets();
            
            // Clear result display and winners card
            resultDisplay.classList.add('hidden');
            winnersCard.classList.add('hidden');
            
            // Reset slot machine view
            slots.forEach(slot => {
                slot.style.transition = 'none';
                slot.style.transform = `translateY(0px)`;
            });
            
            winningNumberEl.textContent = '---';
            spinBtn.textContent = 'สุ่มรางวัล!';
            spinBtn.disabled = false;
        }
    });


    // --- Slot Machine & Calculation Logic ---
    const slots = [
        document.querySelector('#slot-1 .numbers'),
        document.querySelector('#slot-2 .numbers'),
        document.querySelector('#slot-3 .numbers')
    ];

    const slotHeight = 80; // Match css

    function generateSlotStrip() {
        let strip = '';
        for (let i = 0; i < 40; i++) {
            strip += `${i % 10}<br>`;
        }
        return strip;
    }

    slots.forEach(slot => {
        slot.innerHTML = generateSlotStrip();
    });

    spinBtn.addEventListener('click', () => {
        // Validation check
        if (tickets.length === 0) {
            alert('ยังไม่มีใครซื้อโพยเลยครับ');
            return;
        }

        spinBtn.disabled = true;
        spinBtn.textContent = 'กำลังปั่น...';
        resultDisplay.classList.add('hidden');
        winnersCard.classList.add('hidden');

        // Pick one winning ticket
        const winningTicket = tickets[Math.floor(Math.random() * tickets.length)];
        const winningNumberStr = winningTicket.number;
        const digits = winningNumberStr.split('').map(Number);

        slots.forEach(slot => {
            slot.style.transition = 'none';
            slot.style.transform = `translateY(0px)`;
        });
        slots[0].offsetHeight; // force reflow

        slots.forEach((slot, index) => {
            const targetPos = 30 + digits[index];
            const scrollDistance = -(targetPos * slotHeight);

            setTimeout(() => {
                slot.style.transition = `transform ${2 + index * 0.5}s cubic-bezier(0.25, 1, 0.5, 1)`;
                slot.style.transform = `translateY(${scrollDistance}px)`;
            }, 50);
        });

        const maxAnimationTime = (2 + 2 * 0.5) * 1000 + 50;
        
        setTimeout(() => {
            winningNumberEl.textContent = winningNumberStr;
            resultDisplay.classList.remove('hidden');
            
            spinBtn.disabled = false;
            spinBtn.textContent = 'สุ่มรอบต่อไป!';

            // Calculate winners
            calculateAndShowWinners(winningTicket);
            
            // Auto stop timer if running
            if (isTimerRunning) {
                btnTimerStart.click(); // pauses it
            }

        }, maxAnimationTime + 200);
    });

    function calculateAndShowWinners(winningTicket) {
        let results = [{
            group: winningTicket.group,
            number: winningTicket.number,
            reward: 20,
            reason: 'ผู้โชคดีรอบนี้!'
        }];

        // Render winners
        winnersListEl.innerHTML = '';
        
        results.forEach(res => {
            const div = document.createElement('div');
            div.className = 'winner-item';
            const groupName = groupNames[res.group] || res.group;
            const displayGroup = isNaN(res.group) ? res.group : `กลุ่ม ${res.group} - ${groupName}`;
            div.innerHTML = `
                <div class="winner-header">
                    <span>${displayGroup} (เลข ${res.number})</span>
                    <span class="reward-text">+${res.reward} แต้ม</span>
                </div>
                <div class="winner-reason">${res.reason}</div>
            `;
            winnersListEl.appendChild(div);
        });
        
        winnersCard.classList.remove('hidden');
    }

    // --- Card Game Logic ---
    const cardsGrid = document.getElementById('cards-grid');
    const btnResetCards = document.getElementById('btn-reset-cards');
    let cardValues = [];
    let hasFlipped = false;

    function initCards() {
        if (!cardsGrid) return;
        cardsGrid.innerHTML = '';
        hasFlipped = false;
        // 10 cards: one 20, one 10, one 5, seven 0s
        cardValues = [20, 10, 5, 0, 0, 0, 0, 0, 0, 0];
        // shuffle
        cardValues.sort(() => Math.random() - 0.5);

        for (let i = 0; i < 10; i++) {
            const card = document.createElement('div');
            card.className = 'flip-card';
            card.innerHTML = `
                <div class="flip-card-inner">
                    <div class="flip-card-front">?</div>
                    <div class="flip-card-back val-${cardValues[i]}">
                        ${cardValues[i] > 0 ? '+' + cardValues[i] : '0'}
                    </div>
                </div>
            `;
            card.addEventListener('click', () => {
                if (hasFlipped) return;
                hasFlipped = true;
                card.classList.add('flipped');
                setTimeout(() => {
                    if (cardValues[i] > 0) {
                        alert(`ยินดีด้วย! คุณเปิดได้ +${cardValues[i]} แต้ม`);
                    } else {
                        alert('เสียใจด้วย คุณเปิดไม่ได้แต้ม');
                    }
                    // reveal others
                    const allCards = cardsGrid.querySelectorAll('.flip-card');
                    allCards.forEach(c => c.classList.add('flipped'));
                }, 800);
            });
            cardsGrid.appendChild(card);
        }
    }

    if (cardsGrid) {
        initCards();
        btnResetCards.addEventListener('click', initCards);
    }
});
