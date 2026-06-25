    function collectDiseasePayload() {
      return {
        age: +$('#age').value || 0,
        bmi: +$('#bmi').value || 0,
        sbp: +$('#sbp').value || 0,
        dbp: +$('#dbp').value || 0,
        glucose: +$('#glucose').value || 0,
        chol: +$('#chol').value || 0,
        smoker: $('#smoker').value,
        activity: $('#activity').value,
        family: $('#family').value,
      };
    }

  // Medicine Booking: build platform links from a medicine query
  function setupMedicineBooking() {
    const input = document.getElementById('medq');
    const searchBtn = document.getElementById('medq-search');
    const openAllBtn = document.getElementById('medq-open-all');
    const status = document.getElementById('medq-status');
    const linkP = document.getElementById('link-pharmeasy');
    const linkT = document.getElementById('link-truemeds');
    const linkR = document.getElementById('link-practo');
    if (!input || !searchBtn || !linkP || !linkT || !linkR) return;

    function updateLinks() {
      const q = (input.value || '').trim();
      if (!q) {
        status && (status.textContent = 'Enter a medicine name to search.');
        linkP.href = '#';
        linkT.href = '#';
        linkR.href = '#';
        return;
      }
      const enc = encodeURIComponent(q);
      // Popular pharmacy/search URLs
      linkP.href = `https://pharmeasy.in/search/all?name=${enc}`;
      linkT.href = `https://www.truemeds.in/search?searchTerm=${enc}`;
      linkR.href = `https://www.practo.com/medicine-info/search?q=${enc}`;
      status && (status.textContent = `Prepared links for: ${q}`);
    }

    function openAll() {
      updateLinks();
      if (linkP.href && linkP.href !== '#') window.open(linkP.href, '_blank', 'noopener');
      if (linkT.href && linkT.href !== '#') window.open(linkT.href, '_blank', 'noopener');
      if (linkR.href && linkR.href !== '#') window.open(linkR.href, '_blank', 'noopener');
    }

    searchBtn.addEventListener('click', updateLinks);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') updateLinks(); });
    openAllBtn && openAllBtn.addEventListener('click', openAll);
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
  }
    function normalizePayload(p) { return { ...p, smoker: p.smoker === 'yes' ? 'yes' : 'no' }; }
    function localPredict(p) {
      let risk = 0;
      risk += p.age >= 60 ? 2 : p.age >= 45 ? 1 : 0;
      risk += p.bmi >= 30 ? 2 : p.bmi >= 25 ? 1 : 0;
      risk += p.sbp >= 140 || p.dbp >= 90 ? 2 : (p.sbp >= 130 || p.dbp >= 85) ? 1 : 0;
      risk += p.glucose >= 126 ? 2 : p.glucose >= 110 ? 1 : 0;
      risk += p.chol >= 240 ? 2 : p.chol >= 200 ? 1 : 0;
      risk += p.smoker === 'yes' ? 2 : 0;
      risk += p.activity === 'low' ? 1 : 0;
      risk += p.family === 'multiple' ? 2 : (p.family !== 'none' ? 1 : 0);
      const level = risk >= 7 ? 'high' : risk >= 4 ? 'mid' : 'low';
      const label = level === 'high' ? 'High' : level === 'mid' ? 'Moderate' : 'Low';
      const suggestions = [
        'Maintain healthy body weight via diet and activity',
        'Check BP and glucose regularly',
        'Avoid smoking and alcohol',
        'Consult a physician for personalized advice'
      ];
      return { level, label, suggestions };
    }
    function renderDiseaseLoading(node) {
      node.className = 'card result';
      node.innerHTML = '<div>Predicting risk...</div>';
    }
    function renderDiseaseResult(node, label, level, suggestions) {
      node.className = `card result ${level}`;
      node.innerHTML = `
        <div><span class="risk">Predicted Risk:</span> ${label}</div>
        <div style="margin-top:6px; color:#9ca3af">This is a demo screener, not a diagnosis.</div>
        <ul style="margin:8px 0 0 16px;">${(suggestions||[]).map(s=>`<li>${s}</li>`).join('')}</ul>
      `;
    }
// Smart Health Suite - Frontend Logic (mirrored)
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  // When served by backend, use same-origin API base
  const API_BASE = (function() {
    const fromConfig = (window.SH_API_BASE && String(window.SH_API_BASE).trim()) || '';
    if (fromConfig) return fromConfig.replace(/\/$/, '');
    return (window.location && window.location.origin) ? window.location.origin.replace(/\/$/, '') : '';
  })();

  async function apiFetch(path, opts = {}) {
    if (!API_BASE) throw new Error('No API base');
    const resp = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts,
    });
    if (!resp.ok) throw new Error(`API ${path} ${resp.status}`);
    return resp.json();
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    setupDiseasePrediction();
    setupChatbot();
    setupBandSimulation();
    setupReminders();
    setupEmergencyAlert();
    setupNearbyCare();
    setupMedicineBooking();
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

  // Emergency Alert: send alert to saved family contact
  function setupEmergencyAlert() {
    const btn = document.getElementById('emergency-alert');
    if (!btn) return;

    btn.addEventListener('click', async () => {
      // Get stored contact or prompt
      let contact = loadEmergencyContact();
      if (!contact) {
        contact = await promptForContact();
        if (!contact) return; // cancelled
        saveEmergencyContact(contact);
      }

      // Build message with optional location
      const loc = await getLocationSafe();
      const msg = buildEmergencyMessage(contact, loc);

      // Try Web Share API first
      try {
        if (navigator.share) {
          await navigator.share({ title: 'Emergency Alert', text: msg });
          toast('Emergency alert shared');
          return;
        }
      } catch (e) {
        // fallthrough to SMS
      }

      // SMS fallback (may open SMS app on mobile)
      const phone = encodeURIComponent(contact.phone);
      const body = encodeURIComponent(msg);
      // sms: format varies; this works on many devices
      const href = `sms:${phone}?&body=${body}`;
      window.location.href = href;
      toast('Opening SMS app to send emergency alert');
    });

    function loadEmergencyContact() {
      try { return JSON.parse(localStorage.getItem('shs.emergency.contact') || 'null'); } catch { return null; }
    }
    function saveEmergencyContact(c) {
      localStorage.setItem('shs.emergency.contact', JSON.stringify(c));
    }
    function promptForContact() {
      return new Promise((resolve) => {
        const name = (prompt('Enter emergency contact name:') || '').trim();
        if (!name) return resolve(null);
        const phone = (prompt('Enter emergency contact phone (with country code, e.g., +91XXXXXXXXXX):') || '').trim();
        if (!phone) return resolve(null);
        resolve({ name, phone });
      });
    }
    function buildEmergencyMessage(contact, loc) {
      let msg = `EMERGENCY ALERT\nPlease contact/assist immediately.\nContact on file: ${contact.name} (${contact.phone}).`;
      if (loc) {
        const maps = `https://maps.google.com/?q=${loc.lat},${loc.lon}`;
        msg += `\nLocation: ${loc.lat.toFixed(5)}, ${loc.lon.toFixed(5)}\n${maps}`;
      }
      msg += `\n\nSent from Smart Health Suite.`;
      return msg;
    }
    function getLocationSafe() {
      return new Promise((resolve) => {
        if (!navigator.geolocation) return resolve(null);
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude });
          },
          () => resolve(null),
          { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
      });
    }
  }

  // Disease Prediction - prefer backend, fallback to local rule-based demo
  function setupDiseasePrediction() {
    const form = $('#disease-form');
    const result = $('#disease-result');
    const demoBtn = $('#disease-demo');

    // Local helper uses scoped $ so it doesn't depend on a global
    function collectDiseasePayload() {
      return {
        age: +$('#age').value || 0,
        bmi: +$('#bmi').value || 0,
        sbp: +$('#sbp').value || 0,
        dbp: +$('#dbp').value || 0,
        glucose: +$('#glucose').value || 0,
        chol: +$('#chol').value || 0,
        smoker: $('#smoker').value,
        activity: $('#activity').value,
        family: $('#family').value,
      };
    }

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const payload = collectDiseasePayload();
      renderDiseaseLoading(result);
      // Try backend
      apiFetch('/api/predict', { method: 'POST', body: JSON.stringify(normalizePayload(payload)) })
        .then((data) => renderDiseaseResult(result, data.label, data.level, data.suggestions))
        .catch(() => {
          const local = localPredict(payload);
          renderDiseaseResult(result, local.label, local.level, local.suggestions);
        });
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

  // Chatbot (rule-based intents) + Voice Assistant + backend fallback + multilingual guidance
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
      { test: /burn|scald|fire|hot|boil/i, reply: 'First-aid for burns: Cool under running water for 20 minutes. Do not apply ice or toothpaste. Cover with clean cloth. Seek care if severe.' },
      { test: /cut|bleed|injur|wound/i, reply: 'For cuts: Apply pressure to stop bleeding. Clean with water. Cover with sterile bandage. See a doctor if deep or dirty wound.' },
      { test: /fever|temperature|flu/i, reply: 'For fever: Rest, hydrate, light clothing. Paracetamol per label instructions. Seek care if >48h, very high fever, or severe symptoms.' },
      { test: /chest pain|heart attack|severe pain/i, reply: 'Severe chest pain can be an emergency. Call local emergency services immediately.' },
      { test: /paracetamol|ibuprofen|dose|dosage/i, reply: 'Medication guidance: Always follow packaging or doctor instructions. Avoid ibuprofen in certain conditions; consult a clinician if unsure.' },
      { test: /doctor|hospital|contact|clinic/i, reply: 'Connecting to doctors: For demo, please contact your nearest clinic or use telemedicine services like government health helplines.' }
    ];

    // Minimal multilingual dictionary for guidance
    const I18N = {
      'en-IN': { header: (d) => `Guidance for ${d}`, generic: 'This is general guidance, not a diagnosis. Please consult a doctor.', call911: 'If symptoms are severe, seek emergency care immediately.', bullets: { rest: 'Rest and hydrate well.', diet: 'Follow a light, balanced diet.', meds: 'Use over-the-counter medicines only as per label or doctor advice.', monitor: 'Monitor symptoms and vital signs regularly.' }},
      'hi-IN': { header: (d) => `${d} के लिए मार्गदर्शन`, generic: 'यह सामान्य मार्गदर्शन है, निदान नहीं। कृपया डॉक्टर से सलाह लें।', call911: 'लक्षण गंभीर हों तो तुरंत आपातकालीन सहायता लें।', bullets: { rest: 'आराम करें और पानी पिएँ।', diet: 'हल्का और संतुलित आहार लें।', meds: 'दवाइयाँ केवल लेबल/डॉक्टर की सलाह से लें।', monitor: 'लक्षणों और महत्वपूर्ण संकेतों की निगरानी करें।' }},
      'kn-IN': { header: (d) => `${d} ಗೆ ಮಾರ್ಗದರ್ಶನ`, generic: 'ಇದು ಸಾಮಾನ್ಯ ಮಾರ್ಗದರ್ಶನ, ನಿರ್ಣಯವಲ್ಲ. ದಯವಿಟ್ಟು ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.', call911: 'ಲಕ್ಷಣಗಳು ತೀವ್ರವಾಗಿದ್ದರೆ ತುರ್ತು ಚಿಕಿತ್ಸೆಯನ್ನು ಪಡೆಯಿರಿ.', bullets: { rest: 'ವಿಶ್ರಾಂತಿ ಮಾಡಿ ಮತ್ತು ನೀರು ಕುಡಿಯಿರಿ.', diet: 'ಹಗುರ ಮತ್ತು ಸಮತೋಲನ ಆಹಾರ ಸೇವಿಸಿರಿ.', meds: 'ಔಷಧಿಗಳನ್ನು ಲೇಬಲ್/ವೈದ್ಯರ ಸಲಹೆಯಂತೆ ಮಾತ್ರ ಮಾಡಿ.', monitor: 'ಲક્ષણಗಳು ಮತ್ತು ಜೀವಚಿಹ್ನೆಗಳನ್ನು ಗಮನಿಸಿ.' }},
      'te-IN': { header: (d) => `${d} కు మార్గదర్శకం`, generic: 'ఇది సాధారణ మార్గదర్శకం, నిర్ధారణ కాదు. దయచేసి డాక్టర్‌ని సంప్రదించండి.', call911: 'లక్షణాలు తీవ్రమై ఉంటే వెంటనే అత్యవసర సేవలకు సంప్రదించండి.', bullets: { rest: 'విశ్రాంతి తీసుకోండి, నీరు తాగండి.', diet: 'తేలికపాటి సమతుల ఆహారం తీసుకోండి.', meds: 'ఔషధాలు లేబల్/వైద్యుల సలహా ప్రకారం మాత్రమే.', monitor: 'లక్షణాలు మరియు జీవచిహ్నాలను గమనించండి.' }},
      'ta-IN': { header: (d) => `${d} க்கான வழிகாட்டுதல்`, generic: 'இது பொதுவான வழிகாட்டுதல் மட்டுமே; மருத்துவரை அணுகவும்.', call911: 'அவசரம் என்றால் உடனே அவசர சிகிச்சையைப் பெறவும்.', bullets: { rest: 'ஓய்வு எடுத்து தண்ணீர் குடிக்கவும்.', diet: 'இலகுரக சமநிலை உணவு உண்ணவும்.', meds: 'மருந்துகளை லேபல்/மருத்துவரின் ஆலோசனைப்படி மட்டும்.', monitor: 'அறிகுறிகள் மற்றும் vitals கண்காணிக்கவும்.' }}
    };

    const DISEASE_KB = {
      diabetes: ['Check fasting glucose regularly and maintain a log.', 'Avoid high-sugar foods; focus on fiber and protein.', 'Take prescribed medications/insulin on time.', 'Walk 20–30 minutes daily unless advised otherwise.'],
      hypertension: ['Reduce salt; avoid processed foods.', 'Measure BP at the same time daily.', 'Limit caffeine/alcohol; stop smoking.', 'Adhere to prescribed antihypertensives.'],
      asthma: ['Use inhaler as prescribed; carry a reliever inhaler.', 'Avoid triggers (dust, smoke, strong smells).', 'Practice breathing exercises if recommended.'],
      fever: ['Hydrate; sponge if temperature high.', 'Paracetamol per label instructions.', 'Seek care if >48h or associated with severe symptoms.'],
      dengue: ['Hydration is critical; avoid NSAIDs like ibuprofen.', 'Watch for warning signs: bleeding, severe abdominal pain.', 'Seek immediate care if warning signs appear.'],
      covid: ['Isolate; wear a mask; ventilate rooms.', 'Check SpO₂; seek care if <94%.', 'Follow local health authority guidance.']
    };

    function detectDisease(q) {
      const text = q.toLowerCase();
      if (/diabet/.test(text)) return 'Diabetes';
      if (/hypertens|high blood pressure|bp/.test(text)) return 'Hypertension';
      if (/asthma|wheeze/.test(text)) return 'Asthma';
      if (/fever|temperature/.test(text)) return 'Fever';
      if (/dengue/.test(text)) return 'Dengue';
      if (/covid|corona/.test(text)) return 'COVID-19';
      const m = text.match(/for\s+([a-z\-\s]+)$/);
      if (m) return capitalize(m[1].trim());
      return null;
    }

    function buildDiseaseGuidance(q, lang) {
      const code = I18N[lang] ? lang : 'en-IN';
      const disease = detectDisease(q) || 'your condition';
      const key = disease.toLowerCase().replace(/[^a-z]/g, '');
      const list = DISEASE_KB[key] || ['Identify and avoid personal triggers.', 'Follow doctor-prescribed medications strictly.', 'Maintain rest, hydration, and balanced diet.', 'Seek medical help if symptoms worsen.'];
      const bullets = list.map((b) => `• ${b}`).join('\n');
      const header = I18N[code].header(disease);
      const generic = I18N[code].generic;
      const call911 = I18N[code].call911;
      const common = I18N[code].bullets;
      return `${header}\n${generic}\n\n${bullets}\n\n• ${common.rest}\n• ${common.diet}\n• ${common.meds}\n• ${common.monitor}\n\n${call911}`;
    }

    function getReply(q) {
      const lang = langSel?.value || 'en-IN';
      const guidance = buildDiseaseGuidance(q, lang);
      if (guidance) return guidance;
      const intent = intents.find(i => i.test.test(q));
      return intent ? intent.reply : 'I can help with first-aid tips, medication guidance, and connecting to doctors.';
    }

    function capitalize(s){ return s ? s.charAt(0).toUpperCase()+s.slice(1) : s; }

    

    function handleSend() {
      const q = (input.value || '').trim();
      if (!q) return;
      addMsg(q, 'user');
      // Show broad local multilingual guidance immediately
      const local = getReply(q);
      addMsg(local, 'bot');
      // Optionally fetch backend reply and append if it adds value
      apiFetch('/api/chat', { method: 'POST', body: JSON.stringify({ message: q }) })
        .then(data => {
          const srv = String(data.reply || '').trim();
          if (srv && srv.toLowerCase() !== local.toLowerCase()) {
            addMsg(`Additional info: ${srv}`, 'bot');
          }
        })
        .catch(() => {});
      input.value = '';
    }

    send?.addEventListener('click', handleSend);
    input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSend(); });

    // Voice recognition
    let recognizing = false;
    let recognition = null;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      recognition = new SR();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (ev) => {
        const transcript = Array.from(ev.results).map(r => r[0].transcript).join(' ').trim();
        if (transcript) { input.value = transcript; handleSend(); }
      };
      recognition.onend = () => { recognizing = false; if (micBtn) micBtn.textContent = '🎤 Start Voice'; };
      recognition.onerror = () => { recognizing = false; if (micBtn) micBtn.textContent = '🎤 Start Voice'; };
    }

    micBtn?.addEventListener('click', () => {
      if (!recognition) { addMsg('Voice recognition not supported in this browser. Use latest Chrome.', 'bot'); return; }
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

  // Smart Band - prefer backend sample, fallback to local simulation
  function setupBandSimulation() {
    const el = {
      hr: $('#hr'), spo2: $('#spo2'), bp: $('#bp'), glu: $('#glu'),
      hrA: $('#hr-alert'), spo2A: $('#spo2-alert'), bpA: $('#bp-alert'), gluA: $('#glu-alert'),
      exportBtn: $('#export-report'), preview: $('#report-preview'),
      toggle: $('#band-toggle')
    };

    const history = [];

    function randRange(min, max) { return Math.round(min + Math.random() * (max - min)); }

    async function evaluate() {
      try {
        const data = await apiFetch('/api/band/sample');
        const { ts, hr, spo2, sbp, dbp, glu, alerts } = data;
        pushAndRender(ts, hr, spo2, sbp, dbp, glu, alerts);
      } catch {
        const hr = randRange(58, 110);
        const spo2 = randRange(90, 99);
        const sbp = randRange(105, 150);
        const dbp = randRange(65, 98);
        const glu = randRange(85, 180);
        const ts = new Date().toISOString();
        const alerts = {
          hr: hr < 60 ? 'Low HR' : hr > 100 ? 'High HR' : 'OK',
          spo2: spo2 < 94 ? 'Low SpO₂' : 'OK',
          bp: (sbp >= 140 || dbp >= 90) ? 'High BP' : 'OK',
          glu: glu >= 140 ? 'High Glucose' : 'OK'
        };
        pushAndRender(ts, hr, spo2, sbp, dbp, glu, alerts);
      }
    }

    function pushAndRender(ts, hr, spo2, sbp, dbp, glu, alerts) {
      history.push({ ts, hr, spo2, sbp, dbp, glu });
      if (history.length > 120) history.shift();
      el.hr.textContent = hr;
      el.spo2.textContent = spo2;
      el.bp.textContent = `${sbp}/${dbp}`;
      el.glu.textContent = glu;
      setAlert(el.hrA, alerts.hr, alerts.hr !== 'OK');
      setAlert(el.spo2A, alerts.spo2, alerts.spo2 !== 'OK');
      setAlert(el.bpA, alerts.bp, alerts.bp !== 'OK');
      setAlert(el.gluA, alerts.glu, alerts.glu !== 'OK');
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
    function load() { try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch { return []; } }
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
      if (Notification.permission === 'default') { try { Notification.requestPermission(); } catch {} }
    }
    function notify(title, body) {
      if (!('Notification' in window)) return;
      if (Notification.permission === 'granted') { try { new Notification(title, { body }); } catch {} }
    }
  }
})();
