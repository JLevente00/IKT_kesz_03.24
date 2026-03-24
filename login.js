// API URL
const API_URL = 'http://localhost:3000';

// Felhasználók tárolása
let felhasznalok = [];
let aktivFelhasznalok = [];

// API segédfüggvények
async function apiGet(endpoint) {
    try {
        const response = await fetch(`${API_URL}/${endpoint}`);
        return await response.json();
    } catch (error) {
        console.error('API hiba:', error);
        return [];
    }
}

async function apiPost(endpoint, data) {
    try {
        const response = await fetch(`${API_URL}/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (error) {
        console.error('API hiba:', error);
        return null;
    }
}

// Felhasználók betöltése a szerverről
async function betoltFelhasznalok() {
    felhasznalok = await apiGet('felhasznalok');
}

// Aktív felhasználók betöltése
async function betoltAktivFelhasznalok() {
    aktivFelhasznalok = await apiGet('aktivFelhasznalok');
    frissitAktivFelhasznaloKijelzot();
}

// Regisztráció
async function regisztracio() {
    const nev = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const jelszo = document.getElementById('regPassword').value;
    const jelszoConfirm = document.getElementById('regPasswordConfirm').value;
    
    // Ellenőrzések
    if (!nev || !email || !jelszo || !jelszoConfirm) {
        alert('Minden mezőt ki kell tölteni!');
        return;
    }
    
    if (!email.includes('@')) {
        alert('Az email címnek tartalmaznia kell a @ karaktert!');
        return;
    }
    
    if (jelszo.length < 8) {
        alert('A jelszónak legalább 8 karakter hosszúnak kell lennie!');
        return;
    }
    
    if (jelszo !== jelszoConfirm) {
        alert('A jelszavak nem egyeznek!');
        return;
    }
    
    // Ellenőrizzük, hogy létezik-e már az email
    const letezik = felhasznalok.some(f => f.email === email);
    if (letezik) {
        alert('Ezzel az email címmel már regisztráltak!');
        return;
    }
    
    // Új felhasználó létrehozása
    const ujFelhasznalo = {
        id: Date.now(),
        nev: nev,
        email: email,
        jelszo: jelszo
    };
    
    // Mentés a szerverre
    const result = await apiPost('felhasznalok', ujFelhasznalo);
    
    if (result) {
        felhasznalok.push(ujFelhasznalo);
        alert('Sikeres regisztráció! Most már bejelentkezhetsz.');
        
        // Űrlap ürítése
        document.getElementById('regName').value = '';
        document.getElementById('regEmail').value = '';
        document.getElementById('regPassword').value = '';
        document.getElementById('regPasswordConfirm').value = '';
        
        // Panel bezárása
        const panel = document.getElementById('registerPanel');
        const arrow = document.getElementById('registerArrow');
        if (panel && arrow) {
            panel.classList.remove('open');
            arrow.style.transform = 'rotate(0deg)';
        }
    } else {
        alert('Hiba történt a regisztráció során!');
    }
}

// Bejelentkezés
async function bejelentkezes() {
    const email = document.getElementById('loginEmail').value.trim();
    const jelszo = document.getElementById('loginPassword').value;
    
    if (!email || !jelszo) {
        alert('Minden mezőt ki kell tölteni!');
        return;
    }
    
    // Felhasználó keresése
    const felhasznalo = felhasznalok.find(f => f.email === email && f.jelszo === jelszo);
    
    if (felhasznalo) {
        // Hozzáadás az aktív felhasználókhoz
        const marAktiv = aktivFelhasznalok.some(f => f.email === email);
        if (!marAktiv) {
            const aktivUser = {
                id: Date.now(),
                nev: felhasznalo.nev,
                email: felhasznalo.email,
                bejelentkezesIdo: new Date().toISOString()
            };
            await apiPost('aktivFelhasznalok', aktivUser);
            aktivFelhasznalok.push(aktivUser);
            frissitAktivFelhasznaloKijelzot();
        }
        
        // Felhasználó mentése sessionStorage-be
        sessionStorage.setItem('aktualisFelhasznalo', JSON.stringify(felhasznalo));
        
        // Átirányítás a játék oldalára
        window.location.href = 'jatek.html';
    } else {
        alert('Hibás email cím vagy jelszó!');
    }
}

// Kijelentkezés
function kijelentkezes() {
    sessionStorage.removeItem('aktualisFelhasznalo');
    window.location.href = 'index.html';
}

// Vendégként belépés
function vendegBelépés() {
    const vendegNev = 'Vendég_' + Math.floor(Math.random() * 1000);
    
    const vendeg = {
        id: 'vendeg_' + Date.now(),
        nev: vendegNev,
        email: 'vendeg_' + Date.now() + '@vendeg.hu',
        jelszo: 'vendeg',
        vendeg: true
    };
    
    sessionStorage.setItem('aktualisFelhasznalo', JSON.stringify(vendeg));
    window.location.href = 'jatek.html';
}

// Aktív felhasználók kijelzőjének frissítése
function frissitAktivFelhasznaloKijelzot() {
    const szamElem = document.getElementById('aktivFelhasznaloSzam');
    const avatarokElem = document.getElementById('aktivFelhasznaloAvaterek');
    
    if (szamElem) {
        szamElem.textContent = aktivFelhasznalok.length;
    }
    
    if (avatarokElem) {
        avatarokElem.innerHTML = '';
        
        if (aktivFelhasznalok.length > 0) {
            const megjelenitendo = aktivFelhasznalok.slice(-5);
            
            megjelenitendo.forEach((user, index) => {
                const avatar = document.createElement('div');
                avatar.className = 'user-avatar border-2 border-white';
                avatar.style.backgroundColor = '#667eea';
                avatar.style.zIndex = 10 - index;
                avatar.textContent = user.nev.charAt(0).toUpperCase();
                avatar.title = user.nev;
                avatarokElem.appendChild(avatar);
            });
            
            if (aktivFelhasznalok.length > 5) {
                const plusz = document.createElement('div');
                plusz.className = 'user-avatar border-2 border-white bg-gray-600';
                plusz.style.zIndex = 5;
                plusz.textContent = '+' + (aktivFelhasznalok.length - 5);
                plusz.title = 'További ' + (aktivFelhasznalok.length - 5) + ' felhasználó';
                avatarokElem.appendChild(plusz);
            }
        } else {
            const ures = document.createElement('div');
            ures.className = 'text-xs text-gray-400';
            ures.textContent = '0';
            avatarokElem.appendChild(ures);
        }
    }
}

// Regisztrációs panel lenyitása/zárása
function toggleRegister() {
    const panel = document.getElementById('registerPanel');
    const arrow = document.getElementById('registerArrow');
    
    if (panel && arrow) {
        panel.classList.toggle('open');
        
        if (panel.classList.contains('open')) {
            arrow.style.transform = 'rotate(180deg)';
        } else {
            arrow.style.transform = 'rotate(0deg)';
        }
    }
}

// Oldal betöltésekor
window.onload = async function() {
    // Adatok betöltése
    await betoltFelhasznalok();
    await betoltAktivFelhasznalok();
    
    // Ha már be van jelentkezve, átirányítjuk a játékba
    const aktualisFelhasznalo = sessionStorage.getItem('aktualisFelhasznalo');
    if (aktualisFelhasznalo) {
        window.location.href = 'jatek.html';
    }
};