const measurementMap = {};


// ✅ UI logic
const showBtn = document.getElementById('showBtn');
const resetBtn = document.getElementById('resetBtn');
const input = document.getElementById('measureInput');
const result = document.getElementById('result');

// Parse input like “36 or 37 or 38”
function parseInput(raw) {
    if (!raw) return [];
    let cleaned = raw.toLowerCase().replace(/\s+or\s+/gi, ',');
    const tokens = cleaned.split(/[,;|\s]+/).map(t => t.trim()).filter(Boolean);
    const numbers = tokens.map(t => {
        const m = t.match(/^(\d+)(?:\.\d+)?$/);
        return m ? m[1] : null;
    }).filter(Boolean);
    return Array.from(new Set(numbers));
}

function lookupMeasurements(list) {
    return list.map(m => {
        const data = measurementMap[m] || null;
        return { measure: m, data };
    });
}

function allSameProperties(items) {
    if (items.length === 0) return false;
    const first = items[0].data;
    if (!first) return false;
    return items.every(it => it.data &&
        it.data.finish === first.finish &&
        it.data.pleat === first.pleat &&
        it.data.cutLength === first.cutLength
    );
}

showBtn.addEventListener('click', () => {
    const raw = input.value.trim();
    result.innerHTML = '';

    const parsed = parseInput(raw);
    if (parsed.length === 0) {
        result.innerHTML = '<div class="measure-block">⚠️ No valid measurements detected. Try "36 or 40 or 50" or "36,40,50".</div>';
        return;
    }

    const looked = lookupMeasurements(parsed);
    const presentAll = looked.every(l => l.data !== null);

    if (presentAll && allSameProperties(looked)) {
        const common = looked[0].data;
        result.innerHTML = `
      <div class="measure-block">
        <div class="small">Measurements: ${looked.map(l => l.measure).join(', ')}</div>
        <div>Cut length: ${common.cutLength}</div>
        <div>Pleat: ${common.pleat}</div>
        <div>Finish Pleat: ${common.finish}</div>
      </div><br>
    `;
        return;
    }

    let html = '';
    for (const item of looked) {
        if (!item.data) {
            html += `<div class="measure-block"><div class="small">Measurement: ${item.measure}</div><div style="color:#b00">Not found</div></div>`;
        } else {
            html += `<div class="measure-block">
        <div class="small">Measurement: ${item.measure}</div>
        <div>Cut length: ${item.data.cutLength}</div>
        <div>Pleat: ${item.data.pleat}</div>
        <div>Finish Pleat: ${item.data.finish}</div>
      </div>`;
        }
    }
    result.innerHTML = html;
});

// Reset
resetBtn.addEventListener('click', () => {
    input.value = '';
    result.innerHTML = '';
    input.focus();
});

// Enter = Show, Esc = Reset
input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') showBtn.click();
    if (e.key === 'Escape') resetBtn.click();
});
