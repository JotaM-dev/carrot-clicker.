// game.js
const Game = {
    // State
    money: 0,
    totalProduced: 0,
    cps: 0,
    essence: 0, // Prestige currency
    
    buildingsData: [...GAME_DATA.buildings],
    upgradesData: [...GAME_DATA.upgrades],
    achsData: [...GAME_DATA.achievements],
    
    buildingsOwned: {}, // id: count
    upgradesOwned: {},  // id: true
    achievementsOwned: {}, // id: true

    startTime: Date.now(),
    lastSaveTime: Date.now(),
    lastLoopTime: Date.now(),

    // DOM Elements
    elCount: document.getElementById('carrot-count'),
    elCps: document.getElementById('cps-count'),
    elGiantCarrot: document.getElementById('giant-carrot'),
    elBuildingsList: document.getElementById('buildings-list'),
    elUpgradesList: document.getElementById('upgrades-list'),
    elAchievementsList: document.getElementById('achievements-list'),
    elAchievementsCount: document.getElementById('achievements-count'),
    elNewsText: document.getElementById('news-text'),
    
    // Audio Context (created on first interaction to comply with browsers)
    audioCtx: null,

    init() {
        this.load();
        
        // Initialize counts to 0 if not present
        this.buildingsData.forEach(b => { if(!this.buildingsOwned[b.id]) this.buildingsOwned[b.id] = 0; });
        
        this.recalculateCps();
        this.renderAll();
        
        this.bindEvents();
        
        // Start game loop
        this.lastLoopTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
        
        // Intervals
        setInterval(() => this.save(), 10000); // Auto save 10s
        setInterval(() => this.updateNews(), 15000); // News 15s

        // Show essence info if prestige exists
        if(this.essence > 0) {
            document.getElementById('prestige-info').classList.remove('hidden');
            document.getElementById('essence-count').textContent = this.essence;
            document.getElementById('essence-bonus').textContent = this.essence * 5;
        }
    },

    bindEvents() {
        // Giant Carrot Click
        this.elGiantCarrot.addEventListener('click', (e) => this.clickCarrot(e));
        
        // Buttons
        document.getElementById('btn-save').addEventListener('click', () => { this.save(); this.showToast('Jogo Salvo!'); });
        document.getElementById('btn-wipe').addEventListener('click', () => this.hardReset());
        document.getElementById('btn-prestige').addEventListener('click', () => this.prestige());

        // Purchase Buildings (event delegation)
        this.elBuildingsList.addEventListener('click', (e) => {
            const btn = e.target.closest('.building-btn');
            if(btn && !btn.classList.contains('locked') && btn.classList.contains('affordable')) {
                this.buyBuilding(btn.dataset.id);
            }
        });

        // Purchase Upgrades
        this.elUpgradesList.addEventListener('click', (e) => {
            const item = e.target.closest('.upgrade-item');
            if(item && !item.classList.contains('bought') && !item.classList.contains('locked') && item.classList.contains('affordable-true')) {
                this.buyUpgrade(item.dataset.id);
            }
        });
    },

    initAudio() {
        if(!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if(this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    },

    playSound(type) {
        if(!this.audioCtx) return;
        const osc = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);

        if(type === 'click') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, this.audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(600, this.audioCtx.currentTime + 0.05);
            gainNode.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.05);
            osc.start();
            osc.stop(this.audioCtx.currentTime + 0.05);
        } else if(type === 'buy') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(300, this.audioCtx.currentTime);
            osc.frequency.setValueAtTime(600, this.audioCtx.currentTime + 0.1);
            gainNode.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 0.2);
            osc.start();
            osc.stop(this.audioCtx.currentTime + 0.2);
        }
    },

    clickCarrot(e) {
        this.initAudio();
        this.playSound('click');

        // Calculate click power
        let clickPower = 1;
        // Apply click upgrades
        this.upgradesData.filter(u => u.type === 'click' && this.upgradesOwned[u.id]).forEach(u => {
            clickPower *= u.multiplier;
        });

        // Apply essence bonus (per prestige) - each essence = +5% overall
        const prestigeMult = 1 + (this.essence * 0.05);
        clickPower *= prestigeMult;

        this.addMoney(clickPower);
        
        // Spawn particle
        this.spawnParticle(e, clickPower);
        
        // Update DOM fast
        this.updateUIFast();

        // Check Achievs
        this.checkAchievements('clicks', 1);
    },

    spawnParticle(e, amount) {
        const rect = this.elGiantCarrot.getBoundingClientRect();
        let x, y;
        
        if (e && e.clientX !== 0) {
            x = e.clientX;
            y = e.clientY;
        } else {
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
        }

        // Randomize slightly
        x += (Math.random() - 0.5) * 40;
        y += (Math.random() - 0.5) * 40;

        const p = document.createElement('div');
        p.className = 'click-particle';
        p.textContent = `+${this.formatNumber(amount)}`;
        p.style.left = `${x}px`;
        p.style.top = `${y}px`;
        document.body.appendChild(p);

        setTimeout(() => p.remove(), 1000);
    },

    addMoney(amount) {
        this.money += amount;
        this.totalProduced += amount;
    },

    buyBuilding(id) {
        const b = this.buildingsData.find(x => x.id === id);
        const cost = this.getBuildingCost(b);
        if(this.money >= cost) {
            this.money -= cost;
            this.buildingsOwned[id]++;
            this.recalculateCps();
            this.initAudio();
            this.playSound('buy');
            this.renderBuildings();
            this.updateUIFast();
            this.checkAchievements('building', 1, id);
        }
    },

    buyUpgrade(id) {
        const u = this.upgradesData.find(x => x.id === id);
        if(this.money >= u.cost && !this.upgradesOwned[id]) {
            this.money -= u.cost;
            this.upgradesOwned[id] = true;
            this.recalculateCps();
            this.initAudio();
            this.playSound('buy');
            this.renderUpgrades();
            this.updateUIFast();
        }
    },

    getBuildingCost(b) {
        const count = this.buildingsOwned[b.id];
        // Cost formula: Base * 1.15^count
        return b.baseCost * Math.pow(1.15, count);
    },

    getBuildingCps(b) {
        let cps = b.baseCps;
        // Apply upgrades targeted at this building
        this.upgradesData.filter(u => u.type === 'building' && u.target === b.id && this.upgradesOwned[u.id]).forEach(u => {
            cps *= u.multiplier;
        });
        return cps;
    },

    recalculateCps() {
        let baseCps = 0;
        
        this.buildingsData.forEach(b => {
            baseCps += this.getBuildingCps(b) * this.buildingsOwned[b.id];
        });

        // Apply global upgrades
        this.upgradesData.filter(u => u.type === 'global' && this.upgradesOwned[u.id]).forEach(u => {
            baseCps *= u.multiplier;
        });

        // Apply prestige bonus
        const prestigeMult = 1 + (this.essence * 0.05);
        this.cps = baseCps * prestigeMult;
        
        this.elCps.textContent = this.formatNumber(this.cps, 1);
    },

    loop(timestamp) {
        const dt = (timestamp - this.lastLoopTime) / 1000; // in seconds
        this.lastLoopTime = timestamp;

        if(this.cps > 0 && dt > 0 && dt < 2) { // Cap dt in case tab is inactive
            this.addMoney(this.cps * dt);
        }

        this.updateUIFast(); // Updates number
        
        // Every roughly 10 frames check states
        if(Math.random() < 0.1) {
            this.updateUIStates();
            this.checkAchievements('produced', this.totalProduced);
        }

        requestAnimationFrame((t) => this.loop(t));
    },

    updateUIFast() {
        this.elCount.textContent = Math.floor(this.money).toLocaleString('pt-BR');
    },

    updateUIStates() {
        // Update affordability for buildings
        const btns = this.elBuildingsList.querySelectorAll('.building-btn');
        btns.forEach(btn => {
            const id = btn.dataset.id;
            const b = this.buildingsData.find(x => x.id === id);
            const cost = this.getBuildingCost(b);
            
            // Check if to reveal it (unlock mechanics: show if money earned is at least 70% of cost)
            if(btn.classList.contains('locked')) {
                if(this.totalProduced >= b.baseCost * 0.7) {
                    btn.classList.remove('locked');
                    btn.querySelector('.b-name').textContent = b.name;
                    btn.querySelector('.b-icon').textContent = b.icon;
                }
            }
            
            if(this.money >= cost) {
                btn.classList.add('affordable');
            } else {
                btn.classList.remove('affordable');
            }
        });

        // Update affordability for upgrades
        const upItems = this.elUpgradesList.querySelectorAll('.upgrade-item:not(.bought)');
        upItems.forEach(item => {
            const cost = parseFloat(item.dataset.cost);
            const isAffordable = this.money >= cost;
            if(!item.classList.contains('locked')) {
                item.classList.remove('affordable-true', 'affordable-false');
                item.classList.add(`affordable-${isAffordable}`);
            }
        });
    },

    renderAll() {
        this.renderBuildings();
        this.renderUpgrades();
        this.renderAchievements();
        this.updateNews();
    },

    renderBuildings() {
        this.elBuildingsList.innerHTML = '';
        this.buildingsData.forEach(b => {
            const count = this.buildingsOwned[b.id];
            const cost = this.getBuildingCost(b);
            // Hide if completely out of reach and haven't bought any yet
            const isDiscovered = count > 0 || this.totalProduced >= b.baseCost * 0.7;
            
            const btn = document.createElement('button');
            btn.className = `building-btn ${this.money >= cost ? 'affordable' : ''} ${!isDiscovered ? 'locked' : ''}`;
            btn.dataset.id = b.id;
            
            const displayName = isDiscovered ? b.name : '??????';
            const displayIcon = isDiscovered ? b.icon : '❓';
            
            btn.innerHTML = `
                <div class="b-icon">${displayIcon}</div>
                <div class="b-info">
                    <div class="b-name">${displayName}</div>
                    <div class="b-cost">💰 ${this.formatNumber(cost)}</div>
                </div>
                <div class="b-count">${count}</div>
            `;
            this.elBuildingsList.appendChild(btn);
        });
    },

    renderUpgrades() {
        this.elUpgradesList.innerHTML = '';
        this.upgradesData.forEach(u => {
            // Already bought
            if(this.upgradesOwned[u.id]) {
                const item = document.createElement('div');
                item.className = 'upgrade-item bought';
                item.dataset.tooltip = `${u.name}\n${u.desc}\n(Comprado)`;
                item.innerHTML = u.icon;
                this.elUpgradesList.appendChild(item);
                return;
            }

            // Check if requirements are met to reveal
            let revealed = false;
            if(u.reqType === 'clicks') {
                revealed = true; // Always reveal click upgrades for simplicity or base it on stats if added
            } else if(u.reqType === 'building') {
                revealed = this.buildingsOwned[u.reqTarget] >= (u.reqAmount * 0.5);
            } else if(u.reqType === 'bank' || u.reqType === 'money') {
                revealed = this.totalProduced >= (u.reqAmount * 0.5);
            }

            if(revealed) {
                const isAffordable = this.money >= u.cost;
                const item = document.createElement('div');
                item.className = `upgrade-item affordable-${isAffordable}`;
                item.dataset.id = u.id;
                item.dataset.cost = u.cost;
                item.dataset.tooltip = `${u.name}\n${u.desc}\nCusto: ${this.formatNumber(u.cost)}`;
                item.innerHTML = u.icon;
                this.elUpgradesList.appendChild(item);
            } else {
                // Placeholder dot just to show there are upgrades
                const placeholder = document.createElement('div');
                placeholder.className = 'upgrade-item locked';
                placeholder.dataset.tooltip = 'Requisito não atingido.';
                placeholder.innerHTML = '🔒';
                this.elUpgradesList.appendChild(placeholder);
            }
        });
    },

    renderAchievements() {
        this.elAchievementsList.innerHTML = '';
        let unlockedCount = 0;
        this.achsData.forEach(a => {
            const item = document.createElement('div');
            const isUnlocked = this.achievementsOwned[a.id];
            item.className = `achievement-item ${isUnlocked ? 'unlocked' : 'locked'}`;
            item.dataset.tooltip = `${a.name}\n${isUnlocked ? a.desc : 'Requisito não atingido'}`;
            item.innerHTML = isUnlocked ? a.icon : '❓';
            this.elAchievementsList.appendChild(item);
            if(isUnlocked) unlockedCount++;
        });
        this.elAchievementsCount.textContent = unlockedCount;
    },

    checkAchievements(type, amount, target = null) {
        let changed = false;
        this.achsData.filter(a => a.reqType === type && !this.achievementsOwned[a.id]).forEach(a => {
            let pass = false;
            if (type === 'clicks' && false) { } // We're not tracking total clicks securely here, just let it pass if we add stats later, skip for now
            if (type === 'produced') pass = this.totalProduced >= a.reqAmount;
            if (type === 'building' && a.reqTarget === target) pass = this.buildingsOwned[target] >= a.reqAmount;

            if(pass) {
                this.achievementsOwned[a.id] = true;
                this.showToast(`🏆 Conquista: ${a.name}`);
                changed = true;
            }
        });
        
        if(changed) this.renderAchievements();
    },

    updateNews() {
        const newsList = GAME_DATA.news;
        const randomNews = newsList[Math.floor(Math.random() * newsList.length)];
        this.elNewsText.style.opacity = 0;
        setTimeout(() => {
            this.elNewsText.textContent = `"${randomNews}"`;
            this.elNewsText.style.transition = 'opacity 0.5s';
            this.elNewsText.style.opacity = 1;
        }, 500);
    },

    showToast(msg) {
        // Simple visual feedback instead of alert
        const toast = document.createElement('div');
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%)';
        toast.style.background = 'var(--clr-primary)';
        toast.style.color = '#fff';
        toast.style.padding = '10px 20px';
        toast.style.borderRadius = '20px';
        toast.style.boxShadow = 'var(--shadow-soft)';
        toast.style.zIndex = '9999';
        toast.style.fontFamily = 'var(--font-ui)';
        toast.style.fontWeight = 'bold';
        toast.textContent = msg;
        
        // Append inside body
        document.body.appendChild(toast);
        
        // Remove after animation
        toast.animate([
            { opacity: 0, transform: 'translate(-50%, 20px)' },
            { opacity: 1, transform: 'translate(-50%, 0)', offset: 0.1 },
            { opacity: 1, transform: 'translate(-50%, 0)', offset: 0.9 },
            { opacity: 0, transform: 'translate(-50%, -20px)' }
        ], { duration: 3000, easing: 'ease-in-out' }).onfinish = () => toast.remove();
    },

    formatNumber(num, fixed = 0) {
        if(num < 1000) return num.toFixed(fixed).replace(/\.0$/, '');
        if(num < 1000000) return (num/1000).toFixed(2) + ' Mil';
        if(num < 1000000000) return (num/1000000).toFixed(2) + ' Mi';
        if(num < 1000000000000) return (num/1000000000).toFixed(2) + ' Bi';
        return (num/1000000000000).toFixed(2) + ' Tri';
    },

    // Save & Load
    save() {
        const data = {
            money: this.money,
            totalProduced: this.totalProduced,
            essence: this.essence,
            buildingsOwned: this.buildingsOwned,
            upgradesOwned: this.upgradesOwned,
            achievementsOwned: this.achievementsOwned,
            timestamp: Date.now()
        };
        localStorage.setItem('carrotClickerSave', JSON.stringify(data));
    },

    load() {
        const saved = localStorage.getItem('carrotClickerSave');
        if(saved) {
            try {
                const data = JSON.parse(saved);
                this.money = data.money || 0;
                this.totalProduced = data.totalProduced || 0;
                this.essence = data.essence || 0;
                this.buildingsOwned = data.buildingsOwned || {};
                this.upgradesOwned = data.upgradesOwned || {};
                this.achievementsOwned = data.achievementsOwned || {};
                
                // Offline progress calculation
                if(data.timestamp) {
                    const elapsedSecs = (Date.now() - data.timestamp) / 1000;
                    this.recalculateCps(); // needed before applying offline
                    if(this.cps > 0 && elapsedSecs > 60) {
                        const earned = this.cps * elapsedSecs;
                        this.addMoney(earned);
                        setTimeout(() => this.showToast(`Você ganhou ${this.formatNumber(earned)} cenouras enquanto estava fora!`), 1000);
                    }
                }
            } catch(e) { console.error('Error loading save'); }
        }
    },

    hardReset() {
        if(confirm('Tem certeza que quer apagar TODO O SEU PROGRESSO? Isso não pode ser desfeito!')) {
            localStorage.removeItem('carrotClickerSave');
            location.reload();
        }
    },

    prestige() {
        const essenceGained = Math.floor(Math.sqrt(this.totalProduced / 1000000));
        if(essenceGained <= 0) {
            alert('Você precisa de produzir mais cenouras totais (pelo menos 1 Milhão) para ganhar Essência de Cenoura!');
            return;
        }

        if(confirm(`Você vai resetar suas cenouras, construções e upgrades para ganhar ${essenceGained} Essência de Cenoura! Deseja continuar?`)) {
            this.essence += essenceGained;
            // Reset everything else
            this.money = 0;
            this.totalProduced = 0;
            this.buildingsOwned = {};
            this.upgradesOwned = {};
            this.save();
            location.reload();
        }
    }
};

window.onload = () => Game.init();
