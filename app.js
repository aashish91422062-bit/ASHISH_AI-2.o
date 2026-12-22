// Data Storage Key
const STORAGE_KEY = 'ashish_ai_knowledge_base';
let knowledgeBase = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
    {
        id: 1,
        title: "ASHISH AI क्या है?",
        category: "टेक्नोलॉजी",
        content: "ASHISH AI एक पर्सनल AI असिस्टेंट है जिसे बिना किसी पेड API के आपके खुद के Knowledge Base (सेव की गई जानकारी) को खोजकर जवाब देने के लिए बनाया गया है।"
    }
];

// Save to LocalStorage
function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(knowledgeBase));
    document.getElementById('totalKbCount').innerText = knowledgeBase.length;
}

// Tab Switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
    });
});

// Dark / Light Mode Toggle
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    themeToggle.innerText = document.body.classList.contains('light-mode') ? '🌙' : '☀️';
});

// Render Knowledge Base List
function renderKB() {
    const query = document.getElementById('searchKb').value.toLowerCase();
    const filterCat = document.getElementById('filterCategory').value;
    const listEl = document.getElementById('kbList');
    listEl.innerHTML = '';

    const filtered = knowledgeBase.filter(item => {
        const matchesCat = filterCat === 'All' || item.category === filterCat;
        const matchesText = item.title.toLowerCase().includes(query) || item.content.toLowerCase().includes(query);
        return matchesCat && matchesText;
    });

    if (filtered.length === 0) {
        listEl.innerHTML = '<div class="card" style="text-align:center;color:var(--text-muted)">कोई जानकारी नहीं मिली। ऊपर से नई जानकारी जोड़ें।</div>';
        return;
    }

    filtered.forEach(item => {
        const div = document.createElement('div');
        div.className = 'kb-item';
        div.innerHTML = `
            <div class="kb-item-header">
                <strong>${item.title}</strong>
                <span class="kb-badge">${item.category}</span>
            </div>
            <p>${item.content}</p>
            <div class="kb-actions">
                <button class="small-btn" onclick="editItem(${item.id})">✏️ Edit</button>
                <button class="danger-btn" onclick="deleteItem(${item.id})">🗑️ Delete</button>
            </div>
        `;
        listEl.appendChild(div);
    });
    saveToStorage();
}

// Add or Update Knowledge
document.getElementById('saveKbBtn').addEventListener('click', () => {
    const id = document.getElementById('editId').value;
    const title = document.getElementById('kbTitle').value.trim();
    const category = document.getElementById('kbCategory').value;
    const content = document.getElementById('kbContent').value.trim();

    if (!title || !content) {
        alert('कृपया शीर्षक और जानकारी दोनों भरें!');
        return;
    }

    if (id) {
        const index = knowledgeBase.findIndex(item => item.id == id);
        if (index !== -1) {
            knowledgeBase[index] = { id: Number(id), title, category, content };
        }
    } else {
        knowledgeBase.unshift({ id: Date.now(), title, category, content });
    }

    resetForm();
    renderKB();
});

// Edit Item
window.editItem = function(id) {
    const item = knowledgeBase.find(i => i.id === id);
    if (!item) return;
    document.getElementById('editId').value = item.id;
    document.getElementById('kbTitle').value = item.title;
    document.getElementById('kbCategory').value = item.category;
    document.getElementById('kbContent').value = item.content;
    document.getElementById('formTitle').innerText = '✏️ जानकारी अपडेट करें';
    document.getElementById('saveKbBtn').innerText = 'अपडेट करें';
    document.getElementById('cancelEditBtn').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Delete Item
window.deleteItem = function(id) {
    if (confirm('क्या आप इस जानकारी को हटाना चाहते हैं?')) {
        knowledgeBase = knowledgeBase.filter(item => item.id !== id);
        renderKB();
    }
};

// Reset Form
function resetForm() {
    document.getElementById('editId').value = '';
    document.getElementById('kbTitle').value = '';
    document.getElementById('kbContent').value = '';
    document.getElementById('formTitle').innerText = '➕ नई जानकारी जोड़ें';
    document.getElementById('saveKbBtn').innerText = '💾 सेव करें';
    document.getElementById('cancelEditBtn').classList.add('hidden');
}

document.getElementById('cancelEditBtn').addEventListener('click', resetForm);
document.getElementById('searchKb').addEventListener('input', renderKB);
document.getElementById('filterCategory').addEventListener('change', renderKB);

// Chat Search Logic
function findAnswer(question) {
    const q = question.toLowerCase();
    const words = q.split(/\s+/).filter(w => w.length > 2);

    let bestMatch = null;
    let maxScore = 0;

    knowledgeBase.forEach(item => {
        const text = (item.title + ' ' + item.content + ' ' + item.category).toLowerCase();
        let score = 0;
        if (text.includes(q)) score += 10;
        words.forEach(word => {
            if (text.includes(word)) score += 2;
        });

        if (score > maxScore) {
            maxScore = score;
            bestMatch = item;
        }
    });

    if (bestMatch && maxScore > 0) {
        return `📌 <b>${bestMatch.title}</b> (${bestMatch.category}):\n\n${bestMatch.content}`;
    } else {
        return `माफ़ कीजिए, आपके Knowledge Base में इस सवाल से जुड़ी कोई जानकारी नहीं मिली।\n\n💡 सुझाव: <b>Knowledge Base</b> टैब में जाकर ChatGPT या Gemini से मिली जानकारी सेव करें, फिर दोबारा पूछें!`;
    }
}

function addMessage(text, sender) {
    const chatBox = document.getElementById('chatMessages');
    const msg = document.createElement('div');
    msg.className = `message ${sender}`;
    msg.innerHTML = text;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

document.getElementById('sendBtn').addEventListener('click', () => {
    const input = document.getElementById('chatInput');
    const question = input.value.trim();
    if (!question) return;

    addMessage(question, 'user');
    input.value = '';

    setTimeout(() => {
        const reply = findAnswer(question);
        addMessage(reply, 'bot');
    }, 300);
});

document.getElementById('chatInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') document.getElementById('sendBtn').click();
});

// Clear Chat
document.getElementById('clearChatBtn').addEventListener('click', () => {
    document.getElementById('chatMessages').innerHTML = `
        <div class="message bot">चैट साफ हो गई है। मुझसे अपने Knowledge Base से जुड़ा कोई भी सवाल पूछें!</div>
    `;
});

// Export Backup
document.getElementById('exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(knowledgeBase, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ashish_ai_backup.json';
    a.click();
});

// Initialize
renderKB();
