const STORAGE_KEY = 'dogAgeHistory';

// 設定日曆最大值為今天
const today = new Date();
const todayStr = today.toISOString().split('T')[0];
document.getElementById('birthday').setAttribute('max', todayStr);

// ========== localStorage ==========
function loadHistory() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch { return []; }
}

function saveHistory(records) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// ========== 從生日計算精確年齡 ==========
function calcDogAge(birthday) {
    const birth = new Date(birthday);
    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();

    if (days < 0) {
        months--;
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
    }
    if (months < 0) {
        years--;
        months += 12;
    }
    return { years, months, days, decimal: years + months / 12 + days / 365 };
}

// ========== 換算邏輯 ==========
function dogToHuman(dogAge, size) {
    if (dogAge <= 0) return 0;
    const rate = { small: 4, medium: 5, large: 6 };
    if (dogAge <= 1) return dogAge * 15;
    if (dogAge <= 2) return 15 + (dogAge - 1) * 9;
    return 24 + (dogAge - 2) * rate[size];
}

// ========== 日期選擇時即時顯示狗齡 ==========
document.getElementById('birthday').addEventListener('change', function () {
    const display = document.getElementById('ageDisplay');
    const btn = document.getElementById('calcBtn');

    if (!this.value) {
        display.style.display = 'none';
        btn.disabled = true;
        return;
    }

    const age = calcDogAge(this.value);
    let text = '🎂 狗狗目前 ';
    if (age.years > 0) text += `<strong>${age.years}</strong> 歲 `;
    if (age.months > 0) text += `<strong>${age.months}</strong> 個月 `;
    if (age.years === 0 && age.months === 0) text += `<strong>${age.days}</strong> 天`;

    display.innerHTML = text;
    display.style.display = 'block';
    btn.disabled = false;
});

// ========== 計算 & 儲存 ==========
function calculate() {
    const size = document.getElementById('size').value;
    const birthday = document.getElementById('birthday').value;
    if (!birthday) return;

    const age = calcDogAge(birthday);
    const humanAge = Math.round(dogToHuman(age.decimal, size));

    document.getElementById('humanAge').textContent = humanAge;

    let detail = `${age.years > 0 ? age.years + ' 歲 ' : ''}${age.months > 0 ? age.months + ' 個月' : ''}`;
    if (!detail.trim()) detail = age.days + ' 天';
    const sizeLabels = { small: '小型犬', medium: '中型犬', large: '大型犬' };
    document.getElementById('resultDetail').textContent =
        `${sizeLabels[size]}・狗齡 ${detail}・生日 ${birthday}`;

    document.getElementById('result').style.display = 'block';

    // 存入 localStorage
    const record = {
        birthday,
        dogAge: detail,
        humanAge,
        size: sizeLabels[size],
        time: new Date().toLocaleString('zh-TW')
    };
    const history = loadHistory();
    history.unshift(record);
    if (history.length > 10) history.pop();
    saveHistory(history);
    renderHistory();
}

// ========== 顯示歷史紀錄 ==========
function renderHistory() {
    const list = document.getElementById('historyList');
    const history = loadHistory();

    if (history.length === 0) {
        list.innerHTML = '<li class="empty-msg">尚無紀錄</li>';
        return;
    }

    list.innerHTML = history.map(r =>
        `<li>
        <span>${r.size} ${r.dogAge} → 人類 <strong>${r.humanAge}</strong> 歲</span>
        <span class="time">${r.time}</span>
      </li>`
    ).join('');
}

// ========== 清除紀錄 ==========
function clearHistory() {
    localStorage.removeItem(STORAGE_KEY);
    document.getElementById('result').style.display = 'none';
    renderHistory();
}

renderHistory();