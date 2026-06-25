// Smart Health Suite - Frontend Logic
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    setupDiseasePrediction();
    setupChatbot();
    setupBandSimulation();
    setupReminders();
    setupNearbyCare();
  });

  // Tabs
  function setupTabs() {
    const tabs = $$('.tab');
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        tabs.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.getAttribute('data-target');
        $$('.panel').forEach(p => p.classList.remove('visible'));
        $(target)?.classList.add('visible');
      });
    });
  }

  // Nearby Care (Google Maps by city query)
  function setupNearbyCare() {
    const iframe = document.getElementById('nearby-map');
    const input = document.getElementById('nearby-city');
    const searchBtn = document.getElementById('nearby-search');
    const status = document.getElementById('nearby-status');
    const openLink = document.getElementById('nearby-open');
    if (!iframe || !input || !searchBtn) return;

    function search() {
      const city = (input.value || '').trim();
      if (!city) {
        status.textContent = 'Enter a city to search.';
        return;
      }
      const q = encodeURIComponent(`pharmacy clinic near ${city}`);
      const embed = `https://maps.google.com/maps?hl=en&q=${q}&z=13&output=embed`;
      iframe.src = embed;
      status.textContent = `Showing results near ${city}.`;
      if (openLink) {
        openLink.href = `https://www.google.com/maps/search/?api=1&query=${q}`;
      }
    }

    searchBtn.addEventListener('click', search);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') search(); });
    // Optional default city
    // input.value = 'Bengaluru, India'; search();
  }

  // Disease Prediction - simple rule-based demo model
  function setupDiseasePrediction() {
    const form = $('#disease-form');
    const result = $('#disease-result');
    const demoBtn = $('#disease-demo');

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const age = +$('#age').value || 0;
      const bmi = +$('#bmi').value || 0;
      const sbp = +$('#sbp').value || 0;
      const dbp = +$('#dbp').value || 0;
      const glucose = +$('#glucose').value || 0;
      const chol = +$('#chol').value || 0;
      const smoker = $('#smoker').value === 'yes';
      const activity = $('#activity').value; // low/medium/high
      const family = $('#family').value; // none/diabetes/heart/cancer/multiple

      let risk = 0;
      // Age
      risk += age >= 60 ? 2 : age >= 45 ? 1 : 0;
      // BMI
      risk += bmi >= 30 ? 2 : bmi >= 25 ? 1 : 0;
      // Blood pressure
      risk += sbp >= 140 || dbp >= 90 ? 2 : (sbp >= 130 || dbp >= 85) ? 1 : 0;
      // Glucose
      risk += glucose >= 126 ? 2 : glucose >= 110 ? 1 : 0;
      // Cholesterol
      risk += chol >= 240 ? 2 : chol >= 200 ? 1 : 0;
      // Lifestyle
      risk += smoker ? 2 : 0;
      risk += activity === 'low' ? 1 : 0;
      // Family history
      risk += family === 'multiple' ? 2 : (family !== 'none' ? 1 : 0);

      const level = risk >= 7 ? 'high' : risk >= 4 ? 'mid' : 'low';
      const label = level === 'high' ? 'High' : level === 'mid' ? 'Moderate' : 'Low';

      const suggestions = [
        'Maintain healthy BMI via diet and activity',
        'Check BP and glucose regularly',
        'Avoid smoking and alcohol',
        'Consult a physician for personalized advice'
      ];

      result.className = `card result ${level}`;
      result.innerHTML = `
        <div><span class="risk">Predicted Risk:</span> ${label}</div>
        <div style="margin-top:6px; color:#9ca3af">This is a demo screener, not a diagnosis.</div>
        <ul style="margin:8px 0 0 16px;">
          ${suggestions.map(s=>`<li>${s}</li>`).join('')}
        </ul>
      `;
    });

    // Quick demo fill
    demoBtn?.addEventListener('click', () => {
      $('#age').value = 52;
      $('#bmi').value = 29;
      $('#sbp').value = 142;
      $('#dbp').value = 92;
      $('#glucose').value = 130;
      $('#chol').value = 235;
      $('#smoker').value = 'yes';
      $('#activity').value = 'low';
      $('#family').value = 'heart';
      form.dispatchEvent(new Event('submit'));
    });
  }

  // Chatbot (rule-based intents) with multilingual disease guidance and voice
  function setupChatbot() {
    const win = $('#chat-window');
    const input = $('#chat-text');
    const send = $('#chat-send');
    const micBtn = $('#mic-toggle');
    const langSel = $('#chat-lang');
    const speakToggle = $('#speak-replies');

    function addMsg(text, who = 'bot') {
      const div = document.createElement('div');
      div.className = `msg ${who}`;
      div.textContent = text;
      win.appendChild(div);
      win.scrollTop = win.scrollHeight;

      if (who === 'bot' && speakToggle?.checked) {
        const lang = langSel?.value || 'en-IN';
        speak(text, lang);
      }
    }

    const intents = [
      {
        test: /burn|scald|fire|hot|boil/i,
        reply: 'First-aid for burns: Cool under running water for 20 minutes. Do not apply ice or toothpaste. Cover with clean cloth. Seek care if severe.'
      },
      {
        test: /cut|bleed|injur|wound/i,
        reply: 'For cuts: Apply pressure to stop bleeding. Clean with water. Cover with sterile bandage. See a doctor if deep or dirty wound.'
      },
      {
        test: /fever|temperature|flu/i,
        reply: 'For fever: Rest, hydrate, light clothing. Paracetamol per label instructions. Seek care if >48h, very high fever, or severe symptoms.'
      },
      {
        test: /chest pain|heart attack|severe pain/i,
        reply: 'Severe chest pain can be an emergency. Call local emergency services immediately.'
      },
      {
        test: /paracetamol|ibuprofen|dose|dosage/i,
        reply: 'Medication guidance: Always follow packaging or doctor instructions. Avoid ibuprofen in certain conditions; consult a clinician if unsure.'
      },
      {
        test: /doctor|hospital|contact|clinic/i,
        reply: 'Connecting to doctors: For demo, please contact your nearest clinic or use telemedicine services like government health helplines.'
      }
    ];

    // Minimal multilingual dictionary
    const I18N = {
      'en-IN': {
        header: (d) => `Guidance for ${d}`,
        generic: 'This is general guidance, not a diagnosis. Please consult a doctor.',
        call911: 'If symptoms are severe, seek emergency care immediately.',
        bullets: {
          rest: 'Rest and hydrate well.',
          diet: 'Follow a light, balanced diet.',
          meds: 'Use over-the-counter medicines only as per label or doctor advice.',
          monitor: 'Monitor symptoms and vital signs regularly.',
        }
      },
      'hi-IN': {
        header: (d) => `${d} के लिए मार्गदर्शन`,
        generic: 'यह सामान्य मार्गदर्शन है, निदान नहीं। कृपया डॉक्टर से सलाह लें।',
        call911: 'लक्षण गंभीर हों तो तुरंत आपातकालीन सहायता लें।',
        bullets: { rest: 'आराम करें और पानी पिएँ।', diet: 'हल्का और संतुलित आहार लें।', meds: 'दवाइयाँ केवल लेबल/डॉक्टर की सलाह से लें।', monitor: 'लक्षणों और महत्वपूर्ण संकेतों की निगरानी करें।' }
      },
      'kn-IN': {
        header: (d) => `${d} ಗೆ ಮಾರ್ಗದರ್ಶನ`,
        generic: 'ಇದು ಸಾಮಾನ್ಯ ಮಾರ್ಗದರ್ಶನ, ನಿರ್ಣಯವಲ್ಲ. ದಯವಿಟ್ಟು ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
        call911: 'ಲಕ್ಷಣಗಳು ತೀವ್ರವಾಗಿದ್ದರೆ ತುರ್ತು ಚಿಕಿತ್ಸೆಯನ್ನು ಪಡೆಯಿರಿ.',
        bullets: { rest: 'ವಿಶ್ರಾಂತಿ ಮಾಡಿ ಮತ್ತು ನೀರು ಕುಡಿಯಿರಿ.', diet: 'ಹಗುರ ಮತ್ತು ಸಮತೋಲನ ಆಹಾರ ಸೇವಿಸಿರಿ.', meds: 'ಔಷಧಿಗಳನ್ನು ಲೇಬಲ್/ವೈದ್ಯರ ಸಲಹೆಯಂತೆ ಮಾತ್ರ ಮಾಡಿ.', monitor: 'ಲಕ್ಷಣಗಳು ಮತ್ತು ಜೀವಚಿಹ್ನೆಗಳನ್ನು ಗಮನಿಸಿ.' }
      },
      'te-IN': {
        header: (d) => `${d} కు మార్గదర్శకం`,
        generic: 'ఇది సాధారణ మార్గదర్శకం, నిర్ధారణ కాదు. దయచేసి డాక్టర్‌ని సంప్రదించండి.',
        call911: 'లక్షణాలు తీవ్రమై ఉంటే వెంటనే అత్యవసర సేవలకు సంప్రదించండి.',
        bullets: { rest: 'విశ్రాంతి తీసుకోండి, నీరు తాగండి.', diet: 'తేలికపాటి సమతుల ఆహారం తీసుకోండి.', meds: 'ఔషధాలు లేబల్/వైద్యుల సలహా ప్రకారం మాత్రమే.', monitor: 'లక్షణాలు మరియు జీవచిహ్నాలను గమనించండి.' }
      },
      'ta-IN': {
        header: (d) => `${d} க்கான வழிகாட்டுதல்`,
        generic: 'இது பொதுவான வழிகாட்டுதல் மட்டுமே; மருத்துவரை அணுகவும்.',
        call911: 'அவசரம் என்றால் உடனே அவசர சிகிச்சையைப் பெறவும்.',
        bullets: { rest: 'ஓய்வு எடுத்து தண்ணீர் குடிக்கவும்.', diet: 'இலகுரக சமநிலை உணவு உண்ணவும்.', meds: 'மருந்துகளை லேபல்/மருத்துவரின் ஆலோசனைப்படி மட்டும்.', monitor: 'அறிகுறிகள் மற்றும் vitals கண்காணிக்கவும்.' }
      }
    };

    const DISEASE_KB = {
      diabetes: [
        'Check fasting glucose regularly and maintain a log.',
        'Avoid high-sugar foods; focus on fiber and protein.',
        'Take prescribed medications/insulin on time.',
        'Walk 20–30 minutes daily unless advised otherwise.'
      ],
      hypertension: [
        'Reduce salt; avoid processed foods.',
        'Measure BP at the same time daily.',
        'Limit caffeine/alcohol; stop smoking.',
        'Adhere to prescribed antihypertensives.'
      ],
      asthma: [
        'Use inhaler as prescribed; carry a reliever inhaler.',
        'Avoid triggers (dust, smoke, strong smells).',
        'Practice breathing exercises if recommended.'
      ],
      fever: [
        'Hydrate; sponge if temperature high.',
        'Paracetamol per label instructions.',
        'Seek care if >48h or associated with severe symptoms.'
      ],
      dengue: [
        'Hydration is critical; avoid NSAIDs like ibuprofen.',
        'Watch for warning signs: bleeding, severe abdominal pain.',
        'Seek immediate care if warning signs appear.'
      ],
      covid: [
        'Isolate; wear a mask; ventilate rooms.',
        'Check SpO₂; seek care if <94%.',
        'Follow local health authority guidance.'
      ]
    };

    function detectDisease(q) {
      const text = q.toLowerCase();
      if (/diabet/.test(text)) return 'Diabetes';
      if (/hypertens|high blood pressure|bp/.test(text)) return 'Hypertension';
      if (/asthma|wheeze/.test(text)) return 'Asthma';
      if (/fever|temperature/.test(text)) return 'Fever';
      if (/dengue/.test(text)) return 'Dengue';
      if (/covid|corona/.test(text)) return 'COVID-19';
      // Try last word heuristic
      const m = text.match(/for\s+([a-z\-\s]+)$/);
      if (m) return capitalize(m[1].trim());
      return null;
    }

    function buildDiseaseGuidance(q, lang) {
      const code = I18N[lang] ? lang : 'en-IN';
      const disease = detectDisease(q) || 'your condition';
      const key = disease.toLowerCase().replace(/[^a-z]/g, '');
      const list = DISEASE_KB[key] || [
        'Identify and avoid personal triggers.',
        'Follow doctor-prescribed medications strictly.',
        'Maintain rest, hydration, and balanced diet.',
        'Seek medical help if symptoms worsen.'
      ];
      const bullets = list.map((b) => `• ${b}`).join('\n');
      const header = I18N[code].header(disease);
      const generic = I18N[code].generic;
      const call911 = I18N[code].call911;
      const common = I18N[code].bullets;
      return `${header}\n${generic}\n\n${bullets}\n\n• ${common.rest}\n• ${common.diet}\n• ${common.meds}\n• ${common.monitor}\n\n${call911}`;
    }

    function getReply(q) {
      // Prefer disease guidance
      const lang = langSel?.value || 'en-IN';
      const guidance = buildDiseaseGuidance(q, lang);
      if (guidance) return guidance;
      // Else default intents
      const intent = intents.find(i => i.test.test(q));
      return intent ? intent.reply : 'I can help with first-aid tips, medication guidance, and connecting to doctors.';
    }

    function capitalize(s){ return s ? s.charAt(0).toUpperCase()+s.slice(1) : s; }

    function handleSend() {
      const q = (input.value || '').trim();
      if (!q) return;
      addMsg(q, 'user');
      const r = getReply(q);
      setTimeout(() => addMsg(r, 'bot'), 200);
      input.value = '';
    }

    send?.addEventListener('click', handleSend);
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSend();
    });

    // Voice recognition (Web Speech API)
    let recognizing = false;
    let recognition = null;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      recognition = new SR();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (ev) => {
        const transcript = Array.from(ev.results).map(r => r[0].transcript).join(' ').trim();
        if (transcript) {
          input.value = transcript;
          handleSend();
        }
      };
      recognition.onend = () => {
        recognizing = false;
        if (micBtn) micBtn.textContent = '🎤 Start Voice';
      };
      recognition.onerror = () => {
        recognizing = false;
        if (micBtn) micBtn.textContent = '🎤 Start Voice';
      };
    }

    micBtn?.addEventListener('click', () => {
      if (!recognition) {
        addMsg('Voice recognition not supported in this browser. Use latest Chrome.', 'bot');
        return;
      }
      try {
        if (!recognizing) {
          recognizing = true;
          if (micBtn) micBtn.textContent = '⏹ Stop Voice';
          const lang = langSel?.value || 'en-IN';
          recognition.lang = lang;
          recognition.start();
        } else {
          recognition.stop();
        }
      } catch {
        recognizing = false;
        if (micBtn) micBtn.textContent = '🎤 Start Voice';
      }
    });

    function speak(text, lang) {
      const synth = window.speechSynthesis;
      if (!synth) return;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang || 'en-IN';
      utter.rate = 1.0;
      utter.pitch = 1.0;
      utter.volume = 1.0;
      synth.speak(utter);
    }

    addMsg('Hello! Ask me about first-aid, medicines, or doctors.');
  }

  // Smart Band - simulate vitals and alerts
  function setupBandSimulation() {
    const el = {
      hr: $('#hr'), spo2: $('#spo2'), bp: $('#bp'), glu: $('#glu'),
      hrA: $('#hr-alert'), spo2A: $('#spo2-alert'), bpA: $('#bp-alert'), gluA: $('#glu-alert'),
      exportBtn: $('#export-report'), preview: $('#report-preview'),
      toggle: $('#band-toggle')
    };

    const history = [];

    function randRange(min, max) { return Math.round(min + Math.random() * (max - min)); }

    function evaluate() {
      const hr = randRange(58, 110);
      const spo2 = randRange(90, 99);
      const sbp = randRange(105, 150);
      const dbp = randRange(65, 98);
      const glu = randRange(85, 180);

      const ts = new Date().toISOString();
      history.push({ ts, hr, spo2, sbp, dbp, glu });
      if (history.length > 120) history.shift();

      el.hr.textContent = hr;
      el.spo2.textContent = spo2;
      el.bp.textContent = `${sbp}/${dbp}`;
      el.glu.textContent = glu;

      setAlert(el.hrA, hr < 60 ? 'Low HR' : hr > 100 ? 'High HR' : 'OK', hr < 60 || hr > 100);
      setAlert(el.spo2A, spo2 < 94 ? 'Low SpO₂' : 'OK', spo2 < 94);
      const bpOut = sbp >= 140 || dbp >= 90;
      setAlert(el.bpA, bpOut ? 'High BP' : 'OK', bpOut);
      setAlert(el.gluA, glu >= 140 ? 'High Glucose' : 'OK', glu >= 140);
    }

    function setAlert(node, text, isWarn) {
      node.textContent = text;
      node.className = 'alert ' + (text === 'OK' ? 'ok' : (isWarn ? 'danger' : 'warn'));
    }

    let timer = setInterval(evaluate, 3000);
    evaluate();

    // Pause/Resume toggle
    el.toggle?.addEventListener('click', () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
        el.toggle.textContent = 'Resume';
      } else {
        evaluate();
        timer = setInterval(evaluate, 3000);
        el.toggle.textContent = 'Pause';
      }
    });

    el.exportBtn?.addEventListener('click', () => {
      const payload = {
        generatedAt: new Date().toISOString(),
        device: 'Demo Smart Band',
        sampleCount: history.length,
        data: history
      };
      const json = JSON.stringify(payload, null, 2);
      el.preview.textContent = json;
      download('smart_band_report.json', json);
    });

    function download(filename, text) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    }
  }

  // Drug Reminders with localStorage and voice
  function setupReminders() {
    const form = $('#reminder-form');
    const list = $('#reminder-list');
    const testBtn = $('#reminder-test');

    const storageKey = 'shs.reminders.v1';
    let reminders = load();
    render();

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#med-name').value.trim();
      const dose = $('#med-dose').value.trim();
      const time = $('#med-time').value; // HH:MM (24h)
      const lang = $('#voice-lang').value;
      if (!name || !dose || !time) return;
      reminders.push({ id: cryptoRandom(), name, dose, time, lang, lastAlertDate: null });
      save();
      form.reset();
      render();
    });

    function render() {
      list.innerHTML = '';
      if (!reminders.length) {
        const li = document.createElement('li');
        li.textContent = 'No reminders yet. Add one above.';
        list.appendChild(li);
        return;
      }
      reminders.forEach(r => {
        const li = document.createElement('li');
        const title = document.createElement('div');
        title.textContent = `${r.name} — ${r.dose}`;
        const time = document.createElement('div');
        time.style.color = '#9ca3af';
        time.textContent = r.time;
        const del = document.createElement('button');
        del.className = 'btn danger';
        del.textContent = 'Delete';
        del.addEventListener('click', () => {
          reminders = reminders.filter(x => x.id !== r.id);
          save();
          render();
        });
        li.appendChild(title);
        li.appendChild(time);
        li.appendChild(del);
        list.appendChild(li);
      });
    }

    // Request notification permission proactively
    requestNotifyPermission();

    // Check every 10s for responsiveness
    setInterval(checkReminders, 10000);
    checkReminders();

    function checkReminders() {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const today = now.toISOString().slice(0, 10);
      reminders.forEach(r => {
        if (r.time === `${hh}:${mm}` && r.lastAlertDate !== today) {
          r.lastAlertDate = today;
          save();
          speakReminder(r);
          toast(`Time for ${r.name} — ${r.dose}`);
          notify(`Medicine Reminder`, `Time for ${r.name} — ${r.dose}`);
        }
      });
    }

    function speakReminder(r) {
      const synth = window.speechSynthesis;
      if (!synth) return;
      const utter = new SpeechSynthesisUtterance();
      utter.lang = r.lang || 'en-IN';
      utter.rate = 1.0;
      utter.pitch = 1.0;
      utter.volume = 1.0;
      utter.text = buildLocalizedText(r);
      synth.speak(utter);
    }

    function buildLocalizedText(r) {
      const map = {
        'en-IN': `Please take your medicine ${r.name}, dose ${r.dose} now.`,
        'hi-IN': `Kripya apni dava ${r.name}, matra ${r.dose} ab lein.`,
        'kn-IN': `Dayaviṭṭu nimma auṣadhi ${r.name}, mātra ${r.dose} īga tegedukoḷḷi.`,
        'te-IN': `Dayachēsi mī auṣadham ${r.name}, mātra ${r.dose} ippude tīsukōṇḍi.`,
        'ta-IN': `Dayavu seithu ungal marundhu ${r.name}, alavu ${r.dose} ippōthu edungal.`
      };
      return map[r.lang] || map['en-IN'];
    }

    function toast(msg) {
      const t = document.createElement('div');
      t.textContent = msg;
      t.style.position = 'fixed';
      t.style.bottom = '20px';
      t.style.right = '20px';
      t.style.background = '#1f2937';
      t.style.border = '1px solid #273144';
      t.style.padding = '10px 12px';
      t.style.borderRadius = '10px';
      t.style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)';
      document.body.appendChild(t);
      setTimeout(() => t.remove(), 3000);
    }

    function save() { localStorage.setItem(storageKey, JSON.stringify(reminders)); }
    function load() {
      try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch { return []; }
    }
    function cryptoRandom() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }

    // Test voice reminder
    testBtn?.addEventListener('click', () => {
      const name = ($('#med-name').value || 'your medicine').trim();
      const dose = ($('#med-dose').value || 'one dose').trim();
      const lang = $('#voice-lang').value || 'en-IN';
      speakReminder({ name, dose, lang });
      toast('Test voice reminder played');
    });

    function requestNotifyPermission() {
      if (!('Notification' in window)) return;
      if (Notification.permission === 'default') {
        try { Notification.requestPermission(); } catch {}
      }
    }
    function notify(title, body) {
      if (!('Notification' in window)) return;
      if (Notification.permission === 'granted') {
        try { new Notification(title, { body }); } catch {}
      }
    }
  }
})();
