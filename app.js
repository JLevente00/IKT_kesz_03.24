// API URL
const API_URL = 'http://localhost:3000';

// Játék állapota
let penz = 5000;
let maxRaktar = 20;
let raktar = [];
let jatekKonfig = {};

// STATISZTIKA - minden felhasználónak saját
let statisztika = {
    bevetel: 0,
    kiadas: 0,
    sikeresEladas: 0,
    sikertelenEladas: 0,
    sikeresVetel: 0,
    sikertelenVetel: 0,
    eladasOsszeg: 0,
    vetelOsszeg: 0,
    partnerek: 0
};

// Kiválasztott termék
let kivalasztottTermekEladas = null;

// Aktuális oldal
let aktivOldal = 'eladas';

// Termékek és partnerek
let termekek = [];
let partnerek = [];

// Aktuális felhasználó
let aktualisFelhasznalo = null;

// Alkuk objektumok
let eladasAlku = {
    aktiv: false,
    partner: null,
    termek: null,
    kezdoAr: 0,
    jelenlegiAr: 0,
    alkukSzama: 0,
    maxAlkuk: 3
};

let vetelAlku = {
    aktiv: false,
    partner: null,
    termek: null,
    kezdoAr: 0,
    jelenlegiAr: 0,
    alkukSzama: 0,
    maxAlkuk: 3
};

// Felhasználói adatok betöltése
function betoltFelhasznaloAdatok() {
    const stored = localStorage.getItem('felhasznaloJatekAdatok');
    const mindenAdat = stored ? JSON.parse(stored) : {};
    
    if (aktualisFelhasznalo && aktualisFelhasznalo.email) {
        const userData = mindenAdat[aktualisFelhasznalo.email];
        if (userData) {
            penz = userData.penz !== undefined ? userData.penz : 5000;
            raktar = userData.raktar || [];
            statisztika = userData.statisztika || {
                bevetel: 0, kiadas: 0, sikeresEladas: 0, sikertelenEladas: 0,
                sikeresVetel: 0, sikertelenVetel: 0, eladasOsszeg: 0,
                vetelOsszeg: 0, partnerek: 0
            };
            console.log('Felhasználói adatok betöltve:', aktualisFelhasznalo.nev);
        }
    }
}

// Felhasználói adatok mentése
function mentFelhasznaloAdatok() {
    if (!aktualisFelhasznalo || !aktualisFelhasznalo.email) return;
    
    const stored = localStorage.getItem('felhasznaloJatekAdatok');
    const mindenAdat = stored ? JSON.parse(stored) : {};
    
    mindenAdat[aktualisFelhasznalo.email] = {
        penz: penz,
        raktar: raktar,
        statisztika: statisztika
    };
    
    localStorage.setItem('felhasznaloJatekAdatok', JSON.stringify(mindenAdat));
    console.log('Felhasználói adatok mentve:', aktualisFelhasznalo.nev);
}

// Eladás oldal polcainak frissítése
function frissitEladasPolcok() {
    for (let i = 0; i < 4; i++) {
        const eladasPolc = document.getElementById('eladasPolc' + i);
        if (eladasPolc) {
            eladasPolc.innerHTML = '';
        }
    }
    
    raktar.forEach((termek, index) => {
        const polcIndex = Math.floor(index / 5);
        if (polcIndex < 4) {
            const eladasPolc = document.getElementById('eladasPolc' + polcIndex);
            if (eladasPolc) {
                const termekDiv = document.createElement('div');
                termekDiv.className = 'raktari-termek';
                termekDiv.id = 'raktar_' + termek.id;
                termekDiv.dataset.termekId = termek.id;
                termekDiv.innerHTML = `${termek.ikon} ${termek.nev} <span class="text-xs">${termek.vetelar}Ft</span>`;
                termekDiv.onclick = () => termekKivalasztasaEladas(termek);
                eladasPolc.appendChild(termekDiv);
            }
        }
    });
}

// Vétel oldal polcainak frissítése
function frissitVetelPolcok() {
    for (let i = 0; i < 4; i++) {
        const vetelPolc = document.getElementById('vetelPolc' + i);
        if (vetelPolc) {
            vetelPolc.innerHTML = '';
        }
    }
    
    raktar.forEach((termek, index) => {
        const polcIndex = Math.floor(index / 5);
        if (polcIndex < 4) {
            const vetelPolc = document.getElementById('vetelPolc' + polcIndex);
            if (vetelPolc) {
                const termekDiv = document.createElement('div');
                termekDiv.className = 'raktari-termek opacity-60';
                termekDiv.innerHTML = `${termek.ikon} ${termek.nev} <span class="text-xs">${termek.vetelar}Ft</span>`;
                vetelPolc.appendChild(termekDiv);
            }
        }
    });
}

// Inventory oldal frissítése
function frissitInventory() {
    for (let i = 0; i < 4; i++) {
        const inventoryPolc = document.getElementById('inventoryPolc' + i);
        if (inventoryPolc) {
            inventoryPolc.innerHTML = '';
        }
    }
    
    raktar.forEach((termek, index) => {
        const polcIndex = Math.floor(index / 5);
        if (polcIndex < 4) {
            const inventoryPolc = document.getElementById('inventoryPolc' + polcIndex);
            if (inventoryPolc) {
                const termekDiv = document.createElement('div');
                termekDiv.className = 'raktari-termek';
                termekDiv.innerHTML = `${termek.ikon} ${termek.nev} <span class="text-xs">${termek.vetelar}Ft</span>`;
                inventoryPolc.appendChild(termekDiv);
            }
        }
    });
    
    const inventoryOsszesen = document.getElementById('inventoryOsszesen');
    if (inventoryOsszesen) {
        inventoryOsszesen.textContent = raktar.length;
    }
}

// Minden oldal frissítése
function frissitMindenOldalt() {
    frissitEladasPolcok();
    frissitVetelPolcok();
    frissitInventory();
}



async function apiGet(endpoint) {
    try {
        const response = await fetch(`${API_URL}/${endpoint}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API hiba a ${endpoint} betöltésekor:`, error);
        mutatUzenet(`Hiba: Nem sikerült betölteni a ${endpoint} adatokat! Ellenőrizd, hogy fut-e a JSON szerver (localhost:3000)`, 'sikertelen');
        return null;
    }
}

// Konfiguráció betöltése JSON szerverről
async function loadConfig() {
    try {
        console.log('Konfiguráció betöltése a JSON szerverről...');
        
        const termekekData = await apiGet('termekek');
        if (termekekData && termekekData.length > 0) {
            termekek = termekekData;
            console.log('Termékek betöltve:', termekek.length);
        } else {
            throw new Error('Termékek nem találhatók');
        }
        
        const partnerekData = await apiGet('kereskedok');
        if (partnerekData && partnerekData.length > 0) {
            partnerek = partnerekData;
            console.log('Kereskedők betöltve:', partnerek.length);
        } else {
            throw new Error('Kereskedők nem találhatók');
        }
        
        const konfigData = await apiGet('jatekKonfig');
        if (konfigData) {
            jatekKonfig = konfigData;
            penz = jatekKonfig.startPenz;
            maxRaktar = jatekKonfig.maxRaktar;
            console.log('Konfiguráció betöltve:', jatekKonfig);
        } else {
            throw new Error('Konfiguráció nem található');
        }
        
        console.log('Minden adat sikeresen betöltve!');
        mutatUzenet('Játék betöltve! Sikeres kapcsolat a JSON szerverrel.', 'sikeres');
        return true;
        
    } catch (error) {
        console.error('Hiba a konfiguráció betöltésekor:', error);
        mutatUzenet('Nem sikerült betölteni a játék adatait! Ellenőrizd, hogy fut-e a JSON szerver a http://localhost:3000 címen!', 'sikertelen');
        return false;
    }
}


// Menü események
document.addEventListener('DOMContentLoaded', function() {
    const sideBtn = document.getElementById('sideBtn');
    const closeNav = document.getElementById('closeNav');
    
    if (sideBtn) {
        sideBtn.addEventListener('click', function() {
            const sidenav = document.getElementById('sidenav');
            if (sidenav) sidenav.classList.toggle('hidden');
        });
    }
    
    if (closeNav) {
        closeNav.addEventListener('click', function() {
            const sidenav = document.getElementById('sidenav');
            if (sidenav) sidenav.classList.add('hidden');
        });
    }
});

function valtOldal(oldal) {
    aktivOldal = oldal;
    
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('aktiv');
    });
    
    let cim = '';
    switch(oldal) {
        case 'eladas':
            const menuEladas = document.getElementById('menuEladas');
            if (menuEladas) menuEladas.classList.add('aktiv');
            cim = 'Eladás';
            break;
        case 'vetel':
            const menuVetel = document.getElementById('menuVetel');
            if (menuVetel) menuVetel.classList.add('aktiv');
            cim = 'Vétel';
            break;
        case 'statisztika':
            const menuStat = document.getElementById('menuStatisztika');
            if (menuStat) menuStat.classList.add('aktiv');
            cim = 'Statisztika';
            frissitStatisztika();
            break;
    }
    
    const aktualisCim = document.getElementById('aktualisOldalCim');
    if (aktualisCim) aktualisCim.textContent = cim;
    
    document.querySelectorAll('.oldal').forEach(o => {
        o.classList.remove('aktiv');
    });
    
    const aktivOldalElem = document.getElementById(oldal + 'Oldal');
    if (aktivOldalElem) aktivOldalElem.classList.add('aktiv');
    
    frissitKijelzo();
}

function frissitKijelzo() {
    const penzElem = document.getElementById('penz');
    const menuPenz = document.getElementById('menuPenz');
    const raktarSzam = document.getElementById('raktarSzam');
    const menuRaktar = document.getElementById('menuRaktar');
    
    if (penzElem) penzElem.textContent = penz;
    if (menuPenz) menuPenz.textContent = penz + ' Ft';
    if (raktarSzam) raktarSzam.textContent = raktar.length + '/' + maxRaktar;
    if (menuRaktar) menuRaktar.textContent = raktar.length + '/' + maxRaktar;
    
    if (eladasAlku.aktiv && eladasAlku.partner) {
        let turelem = Math.max(0, eladasAlku.partner.turelem - (eladasAlku.alkukSzama * jatekKonfig.turelemCsokkenes));
        const eladasTurelem = document.getElementById('eladasTurelemCsik');
        if (eladasTurelem) eladasTurelem.style.width = turelem + '%';
    }
    
    const kivalasztottElem = document.getElementById('kivalasztottTermekEladas');
    if (kivalasztottElem) {
        if (kivalasztottTermekEladas) {
            kivalasztottElem.textContent = kivalasztottTermekEladas.ikon + ' ' + kivalasztottTermekEladas.nev;
        } else {
            kivalasztottElem.textContent = 'Nincs kiválasztva';
        }
    }
    
    if (vetelAlku.aktiv && vetelAlku.partner) {
        let turelem = Math.max(0, vetelAlku.partner.turelem - (vetelAlku.alkukSzama * jatekKonfig.turelemCsokkenes));
        const vetelTurelem = document.getElementById('vetelTurelemCsik');
        if (vetelTurelem) vetelTurelem.style.width = turelem + '%';
    }
}

function termekKivalasztasaEladas(termek) {
    kivalasztottTermekEladas = termek;
    
    const kivalasztottElem = document.getElementById('kivalasztottTermekEladas');
    if (kivalasztottElem) {
        kivalasztottElem.textContent = termek.ikon + ' ' + termek.nev;
    }
    
    document.querySelectorAll('#eladasOldal .raktari-termek').forEach(e => {
        e.classList.remove('kivalasztva');
    });
    
    const elem = document.getElementById('raktar_' + termek.id);
    if (elem) elem.classList.add('kivalasztva');
    
    const partnerGomb = document.getElementById('eladasPartnerGomb');
    if (partnerGomb) partnerGomb.disabled = false;
}

function keresPartner(mod) {
    if (mod === 'eladas') {
        if (!kivalasztottTermekEladas) {
            mutatUzenet('Válassz ki egy terméket a raktárból!', 'info');
            return;
        }
        
        statisztika.partnerek++;
        mentFelhasznaloAdatok();
        
        let partner = partnerek[Math.floor(Math.random() * partnerek.length)];
        let termek = kivalasztottTermekEladas;
        let boltAr = termekek.find(t => t.nev === termek.nev).eladasiAr;
        let kezdoAr = Math.floor(boltAr * (0.4 + Math.random() * 0.4));
        
        eladasAlku = {
            aktiv: true,
            partner: partner,
            termek: termek,
            kezdoAr: kezdoAr,
            jelenlegiAr: kezdoAr,
            alkukSzama: 0,
            maxAlkuk: partner.alkukepesseg
        };
        
        const partnerTipus = document.getElementById('eladasPartnerTipus');
        if (partnerTipus) partnerTipus.textContent = partner.nev;
        frissitEladasAjanlat();
        
        const aktivAlku = document.getElementById('eladasAktivAlku');
        const nincsAktiv = document.getElementById('eladasNincsAktiv');
        const partnerGomb = document.getElementById('eladasPartnerGomb');
        
        if (aktivAlku) aktivAlku.style.display = 'block';
        if (nincsAktiv) nincsAktiv.style.display = 'none';
        if (partnerGomb) partnerGomb.disabled = true;
        
    } else {
        statisztika.partnerek++;
        mentFelhasznaloAdatok();
        
        let partner = partnerek[Math.floor(Math.random() * partnerek.length)];
        let randomTermek = termekek[Math.floor(Math.random() * termekek.length)];
        let kezdoAr = Math.floor(randomTermek.vetelar * (0.6 + Math.random() * 0.6));
        
        let tempTermek = {
            id: 'temp_' + Date.now(),
            nev: randomTermek.nev,
            ikon: randomTermek.ikon,
            vetelar: randomTermek.vetelar
        };
        
        vetelAlku = {
            aktiv: true,
            partner: partner,
            termek: tempTermek,
            kezdoAr: kezdoAr,
            jelenlegiAr: kezdoAr,
            alkukSzama: 0,
            maxAlkuk: partner.alkukepesseg
        };
        
        const partnerTipus = document.getElementById('vetelPartnerTipus');
        if (partnerTipus) partnerTipus.textContent = partner.nev;
        frissitVetelAjanlat();
        
        const aktivAlku = document.getElementById('vetelAktivAlku');
        const nincsAktiv = document.getElementById('vetelNincsAktiv');
        
        if (aktivAlku) aktivAlku.style.display = 'block';
        if (nincsAktiv) nincsAktiv.style.display = 'none';
    }
    
    frissitKijelzo();
}

function frissitEladasAjanlat() {
    const ajanlatSzoveg = document.getElementById('eladasAjanlatSzoveg');
    if (ajanlatSzoveg) {
        ajanlatSzoveg.innerHTML = `
            <div class="font-bold text-xl">${eladasAlku.termek.ikon} ${eladasAlku.termek.nev}</div>
            <div class="mt-2">Ajánlat: <span class="font-bold text-xl">${eladasAlku.jelenlegiAr}</span> Ft</div>
        `;
    }
    
    const gombok = document.getElementById('eladasAlkuGombok');
    if (gombok) {
        gombok.innerHTML = `
            <button class="bg-white text-green-600 px-4 py-2 rounded-lg font-bold hover:bg-gray-100 transition w-full" onclick="elfogadAlku('eladas')"> Elfogadom (${eladasAlku.jelenlegiAr} Ft)</button>
            <button class="bg-yellow-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-yellow-600 transition w-full" onclick="emelAjanlatot('eladas')"> Emelés +${jatekKonfig.alkuEmel} Ft</button>
            <button class="bg-red-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-600 transition w-full" onclick="utasitas('eladas')"> Elutasítom</button>
        `;
    }
}

function frissitVetelAjanlat() {
    const ajanlatSzoveg = document.getElementById('vetelAjanlatSzoveg');
    if (ajanlatSzoveg) {
        ajanlatSzoveg.innerHTML = `
            <div class="font-bold text-xl">${vetelAlku.termek.ikon} ${vetelAlku.termek.nev}</div>
            <div class="mt-2">Kéri: <span class="font-bold text-xl">${vetelAlku.jelenlegiAr}</span> Ft</div>
        `;
    }
    
    const gombok = document.getElementById('vetelAlkuGombok');
    if (gombok) {
        gombok.innerHTML = `
            <button class="bg-white text-blue-600 px-4 py-2 rounded-lg font-bold hover:bg-gray-100 transition w-full" onclick="elfogadAlku('vetel')">Megveszem (${vetelAlku.jelenlegiAr} Ft)</button>
            <button class="bg-orange-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-orange-600 transition w-full" onclick="csokkentAjanlatot('vetel')">Alkudok -${jatekKonfig.alkuCsokkent} Ft</button>
            <button class="bg-red-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-600 transition w-full" onclick="utasitas('vetel')"> Nem kérem</button>
        `;
    }
}

function emelAjanlatot(mod) {
    if (mod === 'eladas') {
        if (!eladasAlku.aktiv) return;
        
        eladasAlku.alkukSzama++;
        eladasAlku.jelenlegiAr += jatekKonfig.alkuEmel;
        
        let turelem = eladasAlku.partner.turelem - (eladasAlku.alkukSzama * jatekKonfig.turelemCsokkenes);
        
        if (turelem <= 0 || eladasAlku.alkukSzama > eladasAlku.maxAlkuk) {
            mutatUzenet(`${eladasAlku.partner.nev} megunta az alkudozást és elment!`, 'sikertelen');
            statisztika.sikertelenEladas++;
            mentFelhasznaloAdatok();
            eladasAlku.aktiv = false;
            
            const aktivAlku = document.getElementById('eladasAktivAlku');
            const nincsAktiv = document.getElementById('eladasNincsAktiv');
            const partnerGomb = document.getElementById('eladasPartnerGomb');
            
            if (aktivAlku) aktivAlku.style.display = 'none';
            if (nincsAktiv) nincsAktiv.style.display = 'block';
            if (partnerGomb) partnerGomb.disabled = false;
            
            frissitKijelzo();
            return;
        }
        
        frissitEladasAjanlat();
        mutatUzenet(`Emeltél az áron. Új ajánlat: ${eladasAlku.jelenlegiAr} Ft`, 'sikeres');
        frissitKijelzo();
    }
}

function csokkentAjanlatot(mod) {
    if (mod === 'vetel') {
        if (!vetelAlku.aktiv) return;
        
        vetelAlku.alkukSzama++;
        vetelAlku.jelenlegiAr -= jatekKonfig.alkuCsokkent;
        
        let turelem = vetelAlku.partner.turelem - (vetelAlku.alkukSzama * jatekKonfig.turelemCsokkenes);
        
        if (turelem <= 0 || vetelAlku.alkukSzama > vetelAlku.maxAlkuk || vetelAlku.jelenlegiAr < jatekKonfig.minVetelAr) {
            mutatUzenet(`${vetelAlku.partner.nev} megunta az alkudozást és elment!`, 'sikertelen');
            statisztika.sikertelenVetel++;
            mentFelhasznaloAdatok();
            vetelAlku.aktiv = false;
            
            const aktivAlku = document.getElementById('vetelAktivAlku');
            const nincsAktiv = document.getElementById('vetelNincsAktiv');
            
            if (aktivAlku) aktivAlku.style.display = 'none';
            if (nincsAktiv) nincsAktiv.style.display = 'block';
            
            frissitKijelzo();
            return;
        }
        
        frissitVetelAjanlat();
        mutatUzenet(`Alkudtál az árból. Új ajánlat: ${vetelAlku.jelenlegiAr} Ft`, 'sikeres');
        frissitKijelzo();
    }
}

function elfogadAlku(mod) {
    if (mod === 'eladas') {
        if (!eladasAlku.aktiv) return;
        
        penz += eladasAlku.jelenlegiAr;
        statisztika.bevetel += eladasAlku.jelenlegiAr;
        statisztika.sikeresEladas++;
        statisztika.eladasOsszeg += eladasAlku.jelenlegiAr;
        
        const index = raktar.findIndex(t => t.id === eladasAlku.termek.id);
        if (index !== -1) {
            raktar.splice(index, 1);
        }
        
        mutatUzenet(`Eladtad ${eladasAlku.termek.nev}-t ${eladasAlku.jelenlegiAr} Ft-ért!`, 'sikeres');
        
        frissitMindenOldalt();
        
        eladasAlku.aktiv = false;
        kivalasztottTermekEladas = null;
        
        const aktivAlku = document.getElementById('eladasAktivAlku');
        const nincsAktiv = document.getElementById('eladasNincsAktiv');
        const partnerGomb = document.getElementById('eladasPartnerGomb');
        
        if (aktivAlku) aktivAlku.style.display = 'none';
        if (nincsAktiv) nincsAktiv.style.display = 'block';
        if (partnerGomb) partnerGomb.disabled = true;
        
    } else {
        if (!vetelAlku.aktiv) return;
        
        if (penz < vetelAlku.jelenlegiAr) {
            mutatUzenet('Nincs elég pénzed!', 'sikertelen');
            return;
        }
        
        if (raktar.length >= maxRaktar) {
            mutatUzenet('A raktár megtelt!', 'sikertelen');
            return;
        }
        
        penz -= vetelAlku.jelenlegiAr;
        statisztika.kiadas += vetelAlku.jelenlegiAr;
        statisztika.sikeresVetel++;
        statisztika.vetelOsszeg += vetelAlku.jelenlegiAr;
        
        const ujTermek = {
            id: Date.now() + Math.random(),
            nev: vetelAlku.termek.nev,
            ikon: vetelAlku.termek.ikon,
            vetelar: vetelAlku.termek.vetelar
        };
        
        raktar.push(ujTermek);
        
        frissitMindenOldalt();
        
        mutatUzenet(`Megvetted ${vetelAlku.termek.nev}-t ${vetelAlku.jelenlegiAr} Ft-ért!`, 'sikeres');
        
        vetelAlku.aktiv = false;
        
        const aktivAlku = document.getElementById('vetelAktivAlku');
        const nincsAktiv = document.getElementById('vetelNincsAktiv');
        
        if (aktivAlku) aktivAlku.style.display = 'none';
        if (nincsAktiv) nincsAktiv.style.display = 'block';
    }
    
    mentFelhasznaloAdatok();
    frissitKijelzo();
}

function utasitas(mod) {
    if (mod === 'eladas') {
        if (!eladasAlku.aktiv) return;
        mutatUzenet(`Nem fogadtad el az ajánlatot. ${eladasAlku.partner.nev} elment.`, 'info');
        statisztika.sikertelenEladas++;
        mentFelhasznaloAdatok();
        
        eladasAlku.aktiv = false;
        
        const aktivAlku = document.getElementById('eladasAktivAlku');
        const nincsAktiv = document.getElementById('eladasNincsAktiv');
        const partnerGomb = document.getElementById('eladasPartnerGomb');
        
        if (aktivAlku) aktivAlku.style.display = 'none';
        if (nincsAktiv) nincsAktiv.style.display = 'block';
        if (partnerGomb) partnerGomb.disabled = false;
        
    } else {
        if (!vetelAlku.aktiv) return;
        mutatUzenet(`Nem fogadtad el az ajánlatot. ${vetelAlku.partner.nev} elment.`, 'info');
        statisztika.sikertelenVetel++;
        mentFelhasznaloAdatok();
        
        vetelAlku.aktiv = false;
        
        const aktivAlku = document.getElementById('vetelAktivAlku');
        const nincsAktiv = document.getElementById('vetelNincsAktiv');
        
        if (aktivAlku) aktivAlku.style.display = 'none';
        if (nincsAktiv) nincsAktiv.style.display = 'block';
    }
    
    frissitKijelzo();
}

function mutatUzenet(szoveg, tipus) {
    const uzenetDiv = document.getElementById('uzenet');
    if (uzenetDiv) {
        uzenetDiv.textContent = szoveg;
        uzenetDiv.className = 'uzenet ' + tipus;
        uzenetDiv.style.display = 'block';
        
        setTimeout(() => {
            uzenetDiv.style.display = 'none';
        }, 3000);
    }
}

function vasarolTermeket(index) {
    console.log('Vásárlás gomb lenyomva, index:', index);
    
    if (!termekek || termekek.length === 0) {
        mutatUzenet('Hiba: A termékek nem töltődtek be! Ellenőrizd, hogy fut-e a JSON szerver!', 'sikertelen');
        return;
    }
    
    const termek = termekek[index];
    
    if (!termek) {
        mutatUzenet('Hiba: A termék nem található!', 'sikertelen');
        return;
    }
    
    if (penz < termek.vetelar) {
        mutatUzenet('Nincs elég pénzed!', 'sikertelen');
        return;
    }
    
    if (raktar.length >= maxRaktar) {
        mutatUzenet('A raktár megtelt!', 'sikertelen');
        return;
    }
    
    penz -= termek.vetelar;
    statisztika.kiadas += termek.vetelar;
    
    const ujTermek = {
        id: Date.now() + Math.random(),
        nev: termek.nev,
        ikon: termek.ikon,
        vetelar: termek.vetelar
    };
    
    raktar.push(ujTermek);
    

    frissitMindenOldalt();
    
    mentFelhasznaloAdatok();
    frissitKijelzo();
    
    mutatUzenet(`Megvettél 1 ${termek.nev}-t ${termek.vetelar} Ft-ért!`, 'sikeres');
}

function frissitStatisztika() {
    const statBevetel = document.getElementById('statBevetel');
    const statKiadas = document.getElementById('statKiadas');
    const statProfit = document.getElementById('statProfit');
    const statPartnerek = document.getElementById('statPartnerek');
    const statSikeresEladas = document.getElementById('statSikeresEladas');
    const statSikertelenEladas = document.getElementById('statSikertelenEladas');
    const statAtlagEladas = document.getElementById('statAtlagEladas');
    const statSikeresVetel = document.getElementById('statSikeresVetel');
    const statSikertelenVetel = document.getElementById('statSikertelenVetel');
    const statAtlagVetel = document.getElementById('statAtlagVetel');
    
    if (statBevetel) statBevetel.textContent = statisztika.bevetel + ' Ft';
    if (statKiadas) statKiadas.textContent = statisztika.kiadas + ' Ft';
    if (statProfit) statProfit.textContent = (statisztika.bevetel - statisztika.kiadas) + ' Ft';
    if (statPartnerek) statPartnerek.textContent = statisztika.partnerek;
    
    if (statSikeresEladas) statSikeresEladas.textContent = statisztika.sikeresEladas;
    if (statSikertelenEladas) statSikertelenEladas.textContent = statisztika.sikertelenEladas;
    if (statAtlagEladas) statAtlagEladas.textContent = 
        statisztika.sikeresEladas > 0 ? Math.round(statisztika.eladasOsszeg / statisztika.sikeresEladas) + ' Ft' : '0 Ft';
    
    if (statSikeresVetel) statSikeresVetel.textContent = statisztika.sikeresVetel;
    if (statSikertelenVetel) statSikertelenVetel.textContent = statisztika.sikertelenVetel;
    if (statAtlagVetel) statAtlagVetel.textContent = 
        statisztika.sikeresVetel > 0 ? Math.round(statisztika.vetelOsszeg / statisztika.sikeresVetel) + ' Ft' : '0 Ft';
}

// Ellenőrizzük, hogy be van-e jelentkezve
function ellenorizBejelentkezest() {
    const stored = sessionStorage.getItem('aktualisFelhasznalo');
    if (!stored) {
        window.location.href = 'index.html';
        return false;
    }
    aktualisFelhasznalo = JSON.parse(stored);
    return true;
}

// Felhasználó nevének megjelenítése
function frissitFelhasznaloInfo() {
    const felhasznaloInfo = document.getElementById('felhasznaloInfo');
    
    if (felhasznaloInfo && aktualisFelhasznalo) {
        const szinLista = ["#667eea", "#764ba2", "#3fc979", "#f59e0b", "#ef4444", "#8b5cf6", "#ec489a"];
        const randomSzin = szinLista[Math.floor(Math.random() * szinLista.length)];
        
        felhasznaloInfo.innerHTML = `
            <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm" 
                     style="background-color: ${randomSzin}">
                    ${aktualisFelhasznalo.nev.charAt(0).toUpperCase()}
                </div>
                <div class="hidden md:block">
                    <div class="text-xs text-gray-500">Felhasználó</div>
                    <div class="text-sm font-bold text-gray-700">${aktualisFelhasznalo.nev}</div>
                </div>
            </div>
        `;
    }
}

// Kijelentkezés
function kijelentkezes() {
    mentFelhasznaloAdatok();
    sessionStorage.removeItem('aktualisFelhasznalo');
    window.location.href = 'index.html';
}

// Kezdő termékek betöltése
async function kezdoTermekekBetoltese() {
    if (raktar.length === 0 && termekek.length > 0) {
        for (let i = 0; i < Math.min(4, termekek.length); i++) {
            const termek = termekek[i];
            if (penz >= termek.vetelar) {
                penz -= termek.vetelar;
                statisztika.kiadas += termek.vetelar;
                
                const ujTermek = {
                    id: Date.now() + Math.random() + i,
                    nev: termek.nev,
                    ikon: termek.ikon,
                    vetelar: termek.vetelar
                };
                
                raktar.push(ujTermek);
            }
        }
        frissitMindenOldalt();
        mentFelhasznaloAdatok();
        mutatUzenet('Kezdő termékek betöltve!', 'sikeres');
    }
}


window.onload = async function() {
    // Ellenőrizzük a bejelentkezést
    if (!ellenorizBejelentkezest()) return;
    
    console.log('Felhasználó:', aktualisFelhasznalo.nev);
    
    // Konfiguráció betöltése
    const sikerult = await loadConfig();
    
    if (sikerult) {
        // Felhasználó saját adatainak betöltése
        betoltFelhasznaloAdatok();
        
        // Raktár megjelenítése
        if (raktar.length === 0) {
            await kezdoTermekekBetoltese();
        } else {
            frissitMindenOldalt();
        }
    }
    
    frissitFelhasznaloInfo();
    frissitKijelzo();
    frissitStatisztika();
};