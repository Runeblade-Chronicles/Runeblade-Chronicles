let player = {
    name: "", hp: 100, maxHp: 100, atk: 15, def: 5, lvl: 1, gold: 50, xp: 0, potions: 1,
    inventory: []
};

let currentEnemy = null;
const log = document.getElementById('log-window');

function updateUI() {
    document.getElementById('p-name').innerText = player.name;
    document.getElementById('p-hp').innerText = player.hp;
    document.getElementById('p-max-hp').innerText = player.maxHp;
    document.getElementById('p-lvl').innerText = player.lvl;
    document.getElementById('p-gold').innerText = player.gold;
    document.getElementById('p-xp').innerText = player.xp;
    document.getElementById('p-pots').innerText = player.potions;
    document.getElementById('p-loot').innerText = player.inventory.length > 0 ? player.inventory.join(", ") : "None";
    
    if (currentEnemy) {
        const percent = (currentEnemy.hp / currentEnemy.maxHp) * 100;
        document.getElementById('e-hp-bar').style.width = percent + "%";
        document.getElementById('e-hp-text').innerText = `${currentEnemy.hp}/${currentEnemy.maxHp}`;
    }
}

function postLog(msg, isCrit = false) {
    const p = document.createElement('p');
    p.innerText = `> ${msg}`;
    if (isCrit) p.className = "crit-text";
    log.prepend(p);
}

function triggerShake() {
    const container = document.getElementById('game-container');
    container.classList.add('shake', 'flash');
    setTimeout(() => container.classList.remove('shake', 'flash'), 200);
}

function startGame() {
    const nameInput = document.getElementById('name-input');
    if (nameInput.value.trim() === "") return alert("Enter a name!");
    player.name = nameInput.value;
    document.getElementById('start-controls').classList.add('hidden');
    document.getElementById('action-controls').classList.remove('hidden');
    updateUI();
    postLog(`Welcome, ${player.name}. The journey begins.`);
}

function explore() {
    let chance = Math.random();
    if (chance > 0.45) {
        startCombat();
    } else if (chance > 0.1) {
        let goldFound = Math.floor(Math.random() * 20) + 5;
        player.gold += goldFound;
        postLog(`You found a hidden stash! +${goldFound} Gold.`);
        updateUI();
    } else {
        player.hp = Math.min(player.maxHp, player.hp + 20);
        postLog(`You found a healing spring. +20 HP.`);
        updateUI();
    }
}

function startCombat() {
    const enemies = [
        {name: "Glimmer Wasp", hp: 40, atk: 12, def: 2, xp: 45, icon: "🐝", loot: "Stinger"},
        {name: "Stone Golem", hp: 100, atk: 8, def: 15, xp: 80, icon: "🗿", loot: "Core"},
        {name: "Shadow Wraith", hp: 60, atk: 20, def: 5, xp: 65, icon: "👻", loot: "Ectoplasm"}
    ];
    let template = enemies[Math.floor(Math.random() * enemies.length)];
    let scale = player.lvl * 5;
    currentEnemy = {...template, hp: template.hp + scale, maxHp: template.hp + scale};
    
    document.getElementById('enemy-sprite').innerText = currentEnemy.icon;
    document.getElementById('e-name').innerText = currentEnemy.name;
    
    document.getElementById('action-controls').classList.add('hidden');
    document.getElementById('combat-zone').classList.remove('hidden');
    document.getElementById('battle-controls').classList.remove('hidden');
    updateUI();
    postLog(`A wild ${currentEnemy.name} appeared!`);
}

function handleCombat(action) {
    if (action === 'attack') {
        let roll = Math.random();
        if (roll < 0.1) {
            postLog(`You missed the ${currentEnemy.name}!`);
        } else {
            let isCrit = roll > 0.85;
            let dmg = Math.max(5, player.atk - currentEnemy.def + Math.floor(Math.random() * 5));
            if (isCrit) {
                dmg = Math.floor(dmg * 1.8);
                postLog(`CRITICAL STRIKE! Dealt ${dmg} damage!`, true);
            } else {
                postLog(`You dealt ${dmg} damage.`);
            }
            currentEnemy.hp -= dmg;
        }
    } else if (action === 'heal') {
        if (player.potions > 0) {
            player.hp = Math.min(player.maxHp, player.hp + 50);
            player.potions--;
            postLog("Used Potion. +50 HP.");
        } else { return postLog("No potions left!"); }
    } else if (action === 'run') {
        if (Math.random() > 0.4) {
            postLog("You escaped safely.");
            return endCombat();
        } else { postLog("Couldn't escape!"); }
    }

    if (currentEnemy.hp > 0) {
        let eDmg = Math.max(1, currentEnemy.atk - player.def);
        player.hp -= eDmg;
        postLog(`${currentEnemy.name} attacks for ${eDmg}.`);
        triggerShake();
    }

    updateUI();

    if (player.hp <= 0) {
        alert("GAME OVER. Try again!");
        location.reload();
    } else if (currentEnemy.hp <= 0) {
        postLog(`${currentEnemy.name} slain! +${currentEnemy.xp} XP`);
        player.gold += 25;
        player.inventory.push(currentEnemy.loot);
        checkLevelUp(currentEnemy.xp);
        endCombat();
    }
}

function checkLevelUp(xpGained) {
    player.xp += xpGained;
    if (player.xp >= player.lvl * 100) {
        player.lvl++;
        player.maxHp += 25;
        player.hp = player.maxHp;
        player.atk += 7;
        player.def += 3;
        player.xp = 0;
        postLog("--- LEVEL UP! You feel immense power! ---", true);
    }
}

function endCombat() {
    document.getElementById('combat-zone').classList.add('hidden');
    document.getElementById('battle-controls').classList.add('hidden');
    document.getElementById('action-controls').classList.remove('hidden');
    currentEnemy = null;
    updateUI();
}

function visitShop() {
    if (player.gold >= 30) {
        player.gold -= 30;
        player.potions++;
        postLog("Merchant: 'Good luck out there!' (+1 Potion)");
        updateUI();
    } else { postLog("Merchant: 'You're too poor for my wares.'"); }
}