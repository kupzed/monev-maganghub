/**
 * MagangHub AI Assistant - Options Page Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Elements
  const toastContainer = document.getElementById('toastContainer');

  // AI Tab Elements
  const optApiKey = document.getElementById('optApiKey');
  const optBaseUrl = document.getElementById('optBaseUrl');
  const btnToggleKeyVisibility = document.getElementById('btnToggleKeyVisibility');
  const btnTestApiKey = document.getElementById('btnTestApiKey');
  const apiKeyStatusText = document.getElementById('apiKeyStatusText');
  const optModel = document.getElementById('optModel');
  const groupCustomModel = document.getElementById('groupCustomModel');
  const optCustomModel = document.getElementById('optCustomModel');
  const optTone = document.getElementById('optTone');
  const optReportLanguage = document.getElementById('optReportLanguage');
  const optCustomInstructions = document.getElementById('optCustomInstructions');
  const optEnableMemoryContext = document.getElementById('optEnableMemoryContext');
  const optMemoryContextCount = document.getElementById('optMemoryContextCount');
  const btnSaveAiSettings = document.getElementById('btnSaveAiSettings');

  // Reminder Tab Elements
  const optReminderEnabled = document.getElementById('optReminderEnabled');
  const optReminderTime = document.getElementById('optReminderTime');
  const optSkipWeekends = document.getElementById('optSkipWeekends');
  const btnTestNotification = document.getElementById('btnTestNotification');
  const btnSaveReminderSettings = document.getElementById('btnSaveReminderSettings');

  // Templates Elements
  const tplTitle = document.getElementById('tplTitle');
  const tplBullets = document.getElementById('tplBullets');
  const btnAddTemplate = document.getElementById('btnAddTemplate');
  const customTemplatesList = document.getElementById('customTemplatesList');
  const presetTemplatesList = document.getElementById('presetTemplatesList');

  // History Elements
  const searchHistory = document.getElementById('searchHistory');
  const historyListContainer = document.getElementById('historyListContainer');
  const btnExportMarkdown = document.getElementById('btnExportMarkdown');
  const btnExportJson = document.getElementById('btnExportJson');
  const btnExportCsv = document.getElementById('btnExportCsv');
  const btnClearHistory = document.getElementById('btnClearHistory');
  const manualHistoryDate = document.getElementById('manualHistoryDate');
  const manualHistoryBullets = document.getElementById('manualHistoryBullets');
  const manualHistoryActivity = document.getElementById('manualHistoryActivity');
  const manualHistoryLearning = document.getElementById('manualHistoryLearning');
  const manualHistoryChallenge = document.getElementById('manualHistoryChallenge');
  const btnSaveManualHistory = document.getElementById('btnSaveManualHistory');

  // Weekly Report Elements
  const weeklyLanguage = document.getElementById('weeklyLanguage');
  const weeklyDateOptions = document.getElementById('weeklyDateOptions');
  const weeklyTraineeName = document.getElementById('weeklyTraineeName');
  const weeklyBusinessUnit = document.getElementById('weeklyBusinessUnit');
  const weeklyInstructor = document.getElementById('weeklyInstructor');
  const weeklyManager = document.getElementById('weeklyManager');
  const weeklyLeader = document.getElementById('weeklyLeader');
  const weeklyTrainee = document.getElementById('weeklyTrainee');
  const weeklyProfileStatus = document.getElementById('weeklyProfileStatus');
  const btnGenerateWeekly = document.getElementById('btnGenerateWeekly');
  const btnExportWeekly = document.getElementById('btnExportWeekly');
  const btnCopyWeekly = document.getElementById('btnCopyWeekly');
  const btnSaveWeekly = document.getElementById('btnSaveWeekly');

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    })[char]);
  }

  // Toast Notification Helper
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';

    toast.innerHTML = `<span>${icon}</span><span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // Tab Navigation Handling
  const navItems = document.querySelectorAll('.nav-item');
  const tabPanes = document.querySelectorAll('.tab-pane');

  navItems.forEach((item) => {
    item.addEventListener('click', () => {
      const targetTab = item.getAttribute('data-tab');

      navItems.forEach((n) => n.classList.remove('active'));
      tabPanes.forEach((p) => p.classList.remove('active'));

      item.classList.add('active');
      const targetPane = document.getElementById(targetTab);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  // Load Saved Settings
  const settings = await StorageUtil.getSettings();

  optApiKey.value = settings.geminiApiKey || '';
  if (optBaseUrl) {
    optBaseUrl.value = settings.apiBaseUrl || 'https://generativelanguage.googleapis.com/v1beta';
  }

  function updateCustomModelVisibility() {
    if (groupCustomModel) {
      groupCustomModel.style.display = optModel.value === 'custom' ? 'block' : 'none';
    }
  }

  if (typeof AVAILABLE_MODELS !== 'undefined' && AVAILABLE_MODELS.length > 0) {
    optModel.innerHTML = '';
    AVAILABLE_MODELS.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.name;
      optModel.appendChild(opt);
    });
  }

  optModel.value = settings.selectedModel || 'gemini-3.1-flash-lite';
  if (optCustomModel) {
    optCustomModel.value = settings.customModelName || '';
  }
  updateCustomModelVisibility();
  optModel.addEventListener('change', updateCustomModelVisibility);

  optTone.value = settings.reportTone || 'formal';
  optReportLanguage.value = settings.reportLanguage || 'en';
  optCustomInstructions.value = settings.customInstructions || '';
  optEnableMemoryContext.checked = settings.enableMemoryContext !== undefined ? settings.enableMemoryContext : true;
  optMemoryContextCount.value = String(settings.memoryContextCount || 3);

  optReminderEnabled.checked = settings.reminderEnabled !== undefined ? settings.reminderEnabled : true;
  optReminderTime.value = settings.reminderTime || '17:00';
  optSkipWeekends.checked = settings.reminderSkipWeekends !== undefined ? settings.reminderSkipWeekends : true;
  weeklyLanguage.value = 'en';
  weeklyTraineeName.value = settings.weeklyTraineeName || '';
  weeklyBusinessUnit.value = settings.weeklyBusinessUnit || '';
  weeklyInstructor.value = settings.weeklyInstructor || '';
  weeklyManager.value = settings.weeklyManager || '';
  weeklyLeader.value = settings.weeklyLeader || '';
  weeklyTrainee.value = (settings.weeklyTraineeName || '').trim().split(/\s+/)[0] || settings.weeklyTrainee || '';
  manualHistoryDate.value = getLocalDateKey(new Date());

  function getFirstName(fullName) {
    return (fullName || '').trim().split(/\s+/)[0] || '';
  }

  async function saveWeeklyProfile() {
    weeklyTrainee.value = getFirstName(weeklyTraineeName.value);
    weeklyProfileStatus.textContent = 'Menyimpan data identitas...';
    weeklyProfileStatus.className = 'weekly-profile-status saving';
    await StorageUtil.saveSettings({
      weeklyTraineeName: weeklyTraineeName.value.trim(),
      weeklyBusinessUnit: weeklyBusinessUnit.value.trim(),
      weeklyInstructor: weeklyInstructor.value.trim(),
      weeklyManager: weeklyManager.value.trim(),
      weeklyLeader: weeklyLeader.value.trim(),
      weeklyTrainee: weeklyTrainee.value
    });
    weeklyProfileStatus.textContent = 'Tersimpan lokal di browser.';
    weeklyProfileStatus.className = 'weekly-profile-status saved';
  }

  let weeklyProfileSaveTimer;
  [weeklyTraineeName, weeklyBusinessUnit, weeklyInstructor, weeklyManager, weeklyLeader].forEach((field) => {
    field.addEventListener('input', () => {
      if (field === weeklyTraineeName) weeklyTrainee.value = getFirstName(field.value);
      weeklyProfileStatus.textContent = 'Perubahan belum disimpan...';
      weeklyProfileStatus.className = 'weekly-profile-status saving';
      clearTimeout(weeklyProfileSaveTimer);
      weeklyProfileSaveTimer = setTimeout(() => saveWeeklyProfile().catch(() => {
        weeklyProfileStatus.textContent = 'Gagal menyimpan data lokal.';
        weeklyProfileStatus.className = 'weekly-profile-status';
      }), 500);
    });
    field.addEventListener('change', () => saveWeeklyProfile());
  });

  if (settings.geminiApiKey) {
    apiKeyStatusText.textContent = 'Status: API Key tersimpan.';
    apiKeyStatusText.style.color = '#10b981';
  }

  // Toggle API Key Visibility
  btnToggleKeyVisibility.addEventListener('click', () => {
    if (optApiKey.type === 'password') {
      optApiKey.type = 'text';
      btnToggleKeyVisibility.textContent = '🙈 Sembunyikan';
    } else {
      optApiKey.type = 'password';
      btnToggleKeyVisibility.textContent = '👁️ Lihat';
    }
  });

  // Test API Key
  btnTestApiKey.addEventListener('click', async () => {
    const key = optApiKey.value.trim();
    let model = optModel.value;
    if (model === 'custom' && optCustomModel) {
      model = optCustomModel.value.trim() || 'gemini-3.1-flash-lite';
    }
    const baseUrl = optBaseUrl ? optBaseUrl.value.trim() : '';

    if (!key) {
      showToast('Masukkan API Key terlebih dahulu.', 'error');
      optApiKey.focus();
      return;
    }

    btnTestApiKey.disabled = true;
    btnTestApiKey.textContent = '⏳ Menguji...';
    apiKeyStatusText.textContent = 'Status: Menghubungi server AI...';
    apiKeyStatusText.style.color = '#64748b';

    try {
      let tested = false;
      if (chrome.runtime && chrome.runtime.sendMessage) {
        const bgRes = await new Promise((resolve) => {
          chrome.runtime.sendMessage({
            type: 'TEST_API_KEY',
            apiKey: key,
            model,
            baseUrl
          }, (res) => {
            if (chrome.runtime.lastError) {
              resolve(null);
            } else {
              resolve(res);
            }
          });
        });

        if (bgRes) {
          if (!bgRes.success) throw new Error(bgRes.error);
          tested = true;
        }
      }

      if (!tested) {
        await GeminiClient.testApiKey(key, model, baseUrl);
      }
      apiKeyStatusText.textContent = 'Status: Koneksi Berhasil! API Key & Endpoint aktif dan valid.';
      apiKeyStatusText.style.color = '#10b981';
      showToast('Koneksi API Key & Endpoint berhasil!', 'success');
    } catch (err) {
      console.error('[MagangHub Test API]', err);
      apiKeyStatusText.textContent = `Status Gagal: ${err.message}`;
      apiKeyStatusText.style.color = '#ef4444';
      showToast(`Gagal: ${err.message}`, 'error');
    } finally {
      btnTestApiKey.disabled = false;
      btnTestApiKey.textContent = '⚡ Test Koneksi';
    }
  });

  // Save AI Settings
  btnSaveAiSettings.addEventListener('click', async () => {
    const key = optApiKey.value.trim();
    const baseUrl = optBaseUrl ? (optBaseUrl.value.trim() || 'https://generativelanguage.googleapis.com/v1beta') : 'https://generativelanguage.googleapis.com/v1beta';
    const model = optModel.value;
    const customModel = optCustomModel ? optCustomModel.value.trim() : '';
    const tone = optTone.value;
    const customInstructions = optCustomInstructions.value.trim();
    const enableMemory = optEnableMemoryContext.checked;
    const memoryCount = parseInt(optMemoryContextCount.value, 10) || 3;

    await StorageUtil.saveSettings({
      geminiApiKey: key,
      apiBaseUrl: baseUrl,
      selectedModel: model,
      customModelName: customModel,
      reportTone: tone,
      reportLanguage: optReportLanguage.value,
      customInstructions: customInstructions,
      enableMemoryContext: enableMemory,
      memoryContextCount: memoryCount
    });

    showToast('Konfigurasi AI & Endpoint berhasil disimpan!', 'success');
  });

  // Weekly Report
  let currentWeeklyReport = null;
  let currentWeekDays = [];
  let availableDailyReports = new Map();
  const selectedWeeklyDates = new Set();

  function getLocalDateKey(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  function getSelectionMeta() {
    const dates = [...selectedWeeklyDates].sort();
    return {
      dates,
      start: dates[0] || '',
      end: dates[dates.length - 1] || '',
      key: dates.length ? `selected_${dates.join('_')}` : ''
    };
  }

  function collectWeeklyForm() {
    if (!currentWeeklyReport) return null;
    const days = [...document.querySelectorAll('.weekly-day')].map((row) => ({
      date: row.dataset.date,
      subject: row.querySelector('[data-field="subject"]').value.trim(),
      description: row.querySelector('[data-field="description"]').value.trim(),
      knowledgeSkill: row.querySelector('[data-field="knowledgeSkill"]').value.trim(),
      selfEvaluation: Math.min(100, Math.max(0, parseInt(row.querySelector('[data-field="selfEvaluation"]').value, 10) || 0))
    }));
    return {
      ...currentWeeklyReport,
      weekKey: getSelectionMeta().key,
      selectedDates: getSelectionMeta().dates,
      periodStart: getSelectionMeta().start,
      periodEnd: getSelectionMeta().end,
      language: 'en',
      traineeName: weeklyTraineeName.value.trim(),
      businessUnit: weeklyBusinessUnit.value.trim(),
      instructor: weeklyInstructor.value.trim(),
      manager: weeklyManager.value.trim(),
      leader: weeklyLeader.value.trim(),
      trainee: weeklyTrainee.value.trim(),
      summary: document.getElementById('weeklySummary').value.trim(),
      opinionSuggestion: document.getElementById('weeklySuggestion').value.trim(),
      days
    };
  }

  function renderWeeklyResult(report) {
    currentWeeklyReport = report;
    document.getElementById('weeklyEmpty').hidden = true;
    document.getElementById('weeklyResult').hidden = false;
    document.getElementById('weeklyModel').textContent = report.modelUsed || 'AI';
    document.getElementById('weeklySummary').value = report.summary || '';
    document.getElementById('weeklySuggestion').value = report.opinionSuggestion || '';
    const container = document.getElementById('weeklyDays');
    container.innerHTML = '';
    report.days.forEach((day, index) => {
      const row = document.createElement('div');
      row.className = 'weekly-day';
      row.dataset.date = day.date;
      row.innerHTML = `<h4>Day ${index + 1} · ${day.date}</h4><div class="weekly-day-grid">
        <div class="form-group"><label>Subject</label><textarea data-field="subject"></textarea></div>
        <div class="form-group"><label>Description Of Subject</label><textarea data-field="description"></textarea></div>
        <div class="form-group"><label>Knowledge / Skill Acquired</label><textarea data-field="knowledgeSkill"></textarea></div>
        <div class="form-group"><label>Self Evaluation</label><input type="number" min="0" max="100" data-field="selfEvaluation"></div>
      </div>`;
      row.querySelector('[data-field="subject"]').value = day.subject || '';
      row.querySelector('[data-field="description"]').value = day.description || '';
      row.querySelector('[data-field="knowledgeSkill"]').value = day.knowledgeSkill || '';
      row.querySelector('[data-field="selfEvaluation"]').value = day.selfEvaluation || 0;
      container.appendChild(row);
    });
  }

  function renderDateOptions() {
    weeklyDateOptions.innerHTML = '';
    const entries = [...availableDailyReports.entries()].sort(([a], [b]) => b.localeCompare(a));
    if (entries.length === 0) {
      weeklyDateOptions.innerHTML = '<span class="weekly-date-empty">Belum ada tanggal di Riwayat Logbook.</span>';
      return;
    }
    entries.forEach(([date]) => {
      const label = document.createElement('label');
      label.className = 'weekly-date-option';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = date;
      input.checked = selectedWeeklyDates.has(date);
      input.disabled = selectedWeeklyDates.size >= 5 && !input.checked;
      const text = document.createElement('span');
      text.textContent = new Date(`${date}T12:00:00`).toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
      input.addEventListener('change', async () => {
        if (input.checked && selectedWeeklyDates.size >= 5) {
          input.checked = false;
          showToast('Maksimal hanya 5 tanggal yang dapat dipilih.', 'error');
          return;
        }
        if (input.checked) selectedWeeklyDates.add(date);
        else selectedWeeklyDates.delete(date);
        await updateSelectedDatesState();
      });
      label.append(input, text);
      weeklyDateOptions.appendChild(label);
    });
  }

  async function updateSelectedDatesState() {
    const selection = getSelectionMeta();
    currentWeekDays = selection.dates.map((date) => availableDailyReports.get(date)).filter(Boolean);
    const count = currentWeekDays.length;
    document.getElementById('weeklyPeriod').textContent = count ? `${selection.start}${selection.end !== selection.start ? ` — ${selection.end}` : ''}` : 'Pilih tanggal laporan';
    document.getElementById('weeklyCount').textContent = `${count}/5 hari`;
    document.getElementById('weeklyProgressBar').style.width = `${count * 20}%`;
    document.getElementById('weeklyStatusText').textContent = count ? `${count} tanggal dipilih. Hanya tanggal ini yang akan diproses.` : 'Pilih minimal satu dan maksimal lima tanggal dari riwayat.';
    btnGenerateWeekly.disabled = count === 0;
    renderDateOptions();
    const saved = selection.key ? (await StorageUtil.getWeeklyReports()).find((item) => item.weekKey === selection.key && item.language === 'en' && item.generationVersion >= 2) : null;
    if (saved) renderWeeklyResult(saved);
    else {
      currentWeeklyReport = null;
      document.getElementById('weeklyResult').hidden = true;
      document.getElementById('weeklyEmpty').hidden = false;
    }
  }

  async function refreshWeeklyState() {
    const history = await StorageUtil.getHistory();
    const unique = new Map();
    history.forEach((item) => {
      const key = item.dateStr || getLocalDateKey(item.timestamp);
      if (key && !unique.has(key)) unique.set(key, item);
    });
    availableDailyReports = unique;
    for (const date of [...selectedWeeklyDates]) if (!unique.has(date)) selectedWeeklyDates.delete(date);
    await updateSelectedDatesState();
  }

  async function generateWeekly() {
    if (currentWeekDays.length < 1 || currentWeekDays.length > 5) return;
    btnGenerateWeekly.disabled = true;
    btnGenerateWeekly.textContent = '⏳ Generating...';
    try {
      await saveWeeklyProfile();
      const latestSettings = await StorageUtil.getSettings();
      const generated = await GeminiClient.generateWeeklyReport(latestSettings.geminiApiKey, currentWeekDays, { ...latestSettings, reportLanguage: 'en' });
      const selection = getSelectionMeta();
      const report = await StorageUtil.saveWeeklyReport({ ...generated, weekKey: selection.key, selectedDates: selection.dates, periodStart: selection.start, periodEnd: selection.end, traineeName: weeklyTraineeName.value.trim(), businessUnit: weeklyBusinessUnit.value.trim(), instructor: weeklyInstructor.value.trim(), manager: weeklyManager.value.trim(), leader: weeklyLeader.value.trim(), trainee: weeklyTrainee.value.trim() });
      renderWeeklyResult(report);
      showToast(`Weekly report berhasil dibuat dari ${currentWeekDays.length} tanggal pilihan.`, 'success');
    } catch (err) { showToast(err.message, 'error'); }
    finally { btnGenerateWeekly.disabled = currentWeekDays.length === 0; btnGenerateWeekly.textContent = '✨ Generate Weekly Report'; }
  }

  btnGenerateWeekly.addEventListener('click', generateWeekly);

  btnSaveWeekly.addEventListener('click', async () => {
    const report = collectWeeklyForm();
    if (!report) return;
    await StorageUtil.saveWeeklyReport(report);
    await StorageUtil.saveSettings({ weeklyTraineeName: report.traineeName, weeklyBusinessUnit: report.businessUnit, weeklyInstructor: report.instructor, weeklyManager: report.manager, weeklyLeader: report.leader, weeklyTrainee: report.trainee });
    currentWeeklyReport = report;
    showToast('Perubahan weekly report tersimpan.', 'success');
  });

  btnCopyWeekly.addEventListener('click', async () => {
    const report = collectWeeklyForm();
    if (!report) return;
    const text = report.days.map((day) => `${day.date}\n${day.subject}\n${day.description}\n${day.knowledgeSkill}\nSelf Evaluation: ${day.selfEvaluation}%`).join('\n\n');
    await navigator.clipboard.writeText(`${report.summary}\n\n${text}\n\nOpinion and Suggestion:\n${report.opinionSuggestion}`);
    showToast('Weekly report disalin.', 'success');
  });

  btnExportWeekly.addEventListener('click', async () => {
    const report = collectWeeklyForm();
    if (!report) return;
    try {
      await saveWeeklyProfile();
      const response = await fetch(chrome.runtime.getURL('TEMPLATE WEEKLY REPORT TERBARU 30 OKTOBER 2026.xlsx'));
      if (!response.ok) throw new Error('Template Excel tidak dapat dibaca.');
      const zip = await JSZip.loadAsync(await response.arrayBuffer());
      const sheetPath = 'xl/worksheets/sheet1.xml';
      const xml = await zip.file(sheetPath).async('string');
      const documentXml = new DOMParser().parseFromString(xml, 'application/xml');
      if (documentXml.querySelector('parsererror')) throw new Error('Struktur worksheet template tidak valid.');
      const namespace = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
      const setCell = (address, value, numeric = false) => {
        const cell = documentXml.querySelector(`c[r="${address}"]`);
        if (!cell) throw new Error(`Sel ${address} tidak ditemukan pada template.`);
        while (cell.firstChild) cell.removeChild(cell.firstChild);
        if (numeric) {
          cell.removeAttribute('t');
          const valueNode = documentXml.createElementNS(namespace, 'v');
          valueNode.textContent = String(value);
          cell.appendChild(valueNode);
        } else {
          cell.setAttribute('t', 'inlineStr');
          const inline = documentXml.createElementNS(namespace, 'is');
          const textNode = documentXml.createElementNS(namespace, 't');
          textNode.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
          textNode.textContent = String(value || '');
          inline.appendChild(textNode);
          cell.appendChild(inline);
        }
      };
      setCell('D3', report.traineeName || report.trainee || '');
      setCell('D4', report.businessUnit || '');
      setCell('D5', `${report.periodStart} - ${report.periodEnd}`);
      setCell('J2', report.manager || '');
      setCell('K2', report.leader || '');
      setCell('L2', report.trainee || report.traineeName || '');
      report.days.slice(0, 5).forEach((day, index) => {
        const row = 8 + index;
        setCell(`A${row}`, day.date);
        setCell(`C${row}`, [report.businessUnit, day.subject].filter(Boolean).join(' - '));
        setCell(`E${row}`, report.instructor || '');
        setCell(`G${row}`, day.description);
        setCell(`J${row}`, day.knowledgeSkill);
        setCell(`L${row}`, day.selfEvaluation / 100, true);
      });
      setCell('A14', report.opinionSuggestion || report.summary || '');
      zip.file(sheetPath, new XMLSerializer().serializeToString(documentXml));
      const output = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', compression: 'DEFLATE' });
      downloadFile(output, `weekly-report-${report.weekKey}.xlsx`, output.type);
      showToast('Template Excel berhasil diisi dan diunduh.', 'success');
    } catch (err) { showToast(err.message, 'error'); }
  });

  document.querySelector('[data-tab="tab-weekly"]').addEventListener('click', refreshWeeklyState);

  // Save Reminder Settings
  btnSaveReminderSettings.addEventListener('click', async () => {
    const enabled = optReminderEnabled.checked;
    const time = optReminderTime.value;
    const skipWeekends = optSkipWeekends.checked;

    await StorageUtil.saveSettings({
      reminderEnabled: enabled,
      reminderTime: time,
      reminderSkipWeekends: skipWeekends
    });

    // Notify background worker to reschedule
    chrome.runtime.sendMessage({ type: 'RESCHEDULE_ALARM' });

    showToast('Pengaturan jadwal alarm berhasil disimpan!', 'success');
  });

  // Test Notification Button
  btnTestNotification.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'TEST_NOTIFICATION' }, (res) => {
      showToast('Notifikasi pengingat dikirim!', 'info');
    });
  });

  // Render Preset Templates
  function renderPresetTemplates() {
    presetTemplatesList.innerHTML = '';
    if (typeof PRESET_TEMPLATES === 'undefined') return;

    PRESET_TEMPLATES.forEach((tpl) => {
      const card = document.createElement('div');
      card.className = 'template-card';
      card.innerHTML = `
        <div class="template-card-header">
          <span class="template-title">${tpl.title}</span>
          <span style="font-size:11px; color:#64748b;">${tpl.category}</span>
        </div>
        <pre class="template-bullets">${tpl.bullets}</pre>
        <div class="template-actions">
          <button class="btn-outline-sm btn-copy-tpl" data-bullets="${encodeURIComponent(tpl.bullets)}">Salin Poin</button>
        </div>
      `;
      presetTemplatesList.appendChild(card);
    });
  }

  // Render Custom Templates
  async function renderCustomTemplates() {
    customTemplatesList.innerHTML = '';
    const list = await StorageUtil.getCustomTemplates();

    if (!list || list.length === 0) {
      customTemplatesList.innerHTML = '<p style="color:#94a3b8; font-size:13px; grid-column: 1/-1;">Belum ada template kustom. Buat template pertama kamu di atas!</p>';
      return;
    }

    list.forEach((tpl) => {
      const card = document.createElement('div');
      card.className = 'template-card';
      card.innerHTML = `
        <div class="template-card-header">
          <span class="template-title">⭐ ${tpl.title}</span>
          <button class="btn-danger-sm btn-del-tpl" data-id="${tpl.id}" style="padding:2px 8px; font-size:11px;">Hapus</button>
        </div>
        <pre class="template-bullets">${tpl.bullets}</pre>
        <div class="template-actions">
          <button class="btn-outline-sm btn-copy-tpl" data-bullets="${encodeURIComponent(tpl.bullets)}">Salin Poin</button>
        </div>
      `;
      customTemplatesList.appendChild(card);
    });

    // Delete Template Handler
    document.querySelectorAll('.btn-del-tpl').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        if (confirm('Yakin ingin menghapus template ini?')) {
          await StorageUtil.deleteCustomTemplate(id);
          renderCustomTemplates();
          showToast('Template dihapus.', 'info');
        }
      });
    });
  }

  // Add Template Handler
  btnAddTemplate.addEventListener('click', async () => {
    const title = tplTitle.value.trim();
    const bullets = tplBullets.value.trim();

    if (!title || !bullets) {
      showToast('Nama dan catatan poin template tidak boleh kosong.', 'error');
      return;
    }

    await StorageUtil.saveCustomTemplate(title, bullets);
    tplTitle.value = '';
    tplBullets.value = '';
    renderCustomTemplates();
    showToast('Template kustom berhasil ditambahkan!', 'success');
  });

  // Global Template Copy Handler
  document.addEventListener('click', async (e) => {
    if (e.target.classList.contains('btn-copy-tpl')) {
      const bullets = decodeURIComponent(e.target.getAttribute('data-bullets'));
      await navigator.clipboard.writeText(bullets);
      showToast('Poin template berhasil disalin ke clipboard!', 'success');
    }
  });

  renderPresetTemplates();
  renderCustomTemplates();

  // History / Logbook Management
  let allHistory = [];

  btnSaveManualHistory.addEventListener('click', async () => {
    const dateStr = manualHistoryDate.value;
    const bullets = manualHistoryBullets.value.trim();
    const aktivitas = manualHistoryActivity.value.trim();
    const pembelajaran = manualHistoryLearning.value.trim();
    const kendala = manualHistoryChallenge.value.trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      showToast('Pilih tanggal laporan terlebih dahulu.', 'error');
      manualHistoryDate.focus();
      return;
    }
    if (!aktivitas && !pembelajaran && !kendala) {
      showToast('Isi minimal salah satu bagian laporan.', 'error');
      manualHistoryActivity.focus();
      return;
    }
    const sameDateExists = allHistory.some((item) => item.dateStr === dateStr);
    if (sameDateExists && !confirm(`Sudah ada laporan pada ${dateStr}. Tambahkan entri manual baru? Entri terbaru akan dipakai untuk Weekly Report.`)) return;

    btnSaveManualHistory.disabled = true;
    btnSaveManualHistory.textContent = '⏳ Menyimpan...';
    try {
      await StorageUtil.addHistoryEntry({
        dateStr,
        bullets: bullets || 'Entri logbook manual',
        aktivitas,
        pembelajaran,
        kendala,
        modelUsed: 'Manual',
        source: 'manual'
      });
      manualHistoryBullets.value = '';
      manualHistoryActivity.value = '';
      manualHistoryLearning.value = '';
      manualHistoryChallenge.value = '';
      await loadHistory();
      await refreshWeeklyState();
      showToast(`Logbook manual tanggal ${dateStr} berhasil disimpan.`, 'success');
    } catch (err) {
      showToast(`Gagal menyimpan: ${err.message}`, 'error');
    } finally {
      btnSaveManualHistory.disabled = false;
      btnSaveManualHistory.textContent = '💾 Simpan ke Riwayat';
    }
  });

  async function loadHistory() {
    allHistory = await StorageUtil.getHistory();
    renderHistoryList(allHistory);
  }

  function renderHistoryList(items) {
    historyListContainer.innerHTML = '';

    if (!items || items.length === 0) {
      historyListContainer.innerHTML = `
        <div style="text-align:center; padding: 32px 16px; color:#94a3b8;">
          <p style="font-size:28px; margin-bottom:8px;">📝</p>
          <p style="font-size:14px; font-weight:600; color:#64748b;">Belum ada riwayat laporan tersimpan.</p>
          <p style="font-size:12.5px;">Laporan yang kamu buat dengan AI akan otomatis diarsipkan di sini.</p>
        </div>
      `;
      return;
    }

    items.forEach((item) => {
      const reportDate = item.dateStr ? new Date(`${item.dateStr}T12:00:00`) : new Date(item.timestamp);
      const dateFormatted = reportDate.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });

      const el = document.createElement('div');
      el.className = 'history-item';
      el.innerHTML = `
        <div class="history-item-header">
          <span class="history-date">📅 ${escapeHtml(dateFormatted)}</span>
          <span class="history-model">${escapeHtml(item.modelUsed || 'Gemini')}</span>
        </div>
        <div style="font-size:12px; color:#64748b; background:#f8fafc; padding:6px 10px; border-radius:6px; border:1px dashed #e2e8f0;">
          <strong>Poin Mentah:</strong> ${escapeHtml(item.bullets)}
        </div>
        <div class="history-content">
          <div class="history-col">
            <div class="history-col-title">1. Aktivitas (${(item.aktivitas || '').length} char)</div>
            <div class="history-col-text">${escapeHtml(item.aktivitas)}</div>
          </div>
          <div class="history-col">
            <div class="history-col-title">2. Pembelajaran (${(item.pembelajaran || '').length} char)</div>
            <div class="history-col-text">${escapeHtml(item.pembelajaran)}</div>
          </div>
          <div class="history-col">
            <div class="history-col-title">3. Kendala (${(item.kendala || '').length} char)</div>
            <div class="history-col-text">${escapeHtml(item.kendala)}</div>
          </div>
        </div>
        <div class="history-item-actions">
          <button class="btn-secondary-sm btn-copy-history" data-id="${escapeHtml(item.id)}">📋 Salin Format Lengkap</button>
          <button class="btn-danger-sm btn-del-history" data-id="${escapeHtml(item.id)}">🗑️ Hapus</button>
        </div>
      `;
      historyListContainer.appendChild(el);
    });

    // History Item Actions
    document.querySelectorAll('.btn-copy-history').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const item = allHistory.find((h) => h.id === id);
        if (item) {
          const text = `LAPORAN MAGANG (${item.dateStr || ''})\n\n1. AKTIVITAS:\n${item.aktivitas}\n\n2. PEMBELAJARAN:\n${item.pembelajaran}\n\n3. KENDALA & SOLUSI:\n${item.kendala}`;
          await navigator.clipboard.writeText(text);
          showToast('Laporan berhasil disalin ke clipboard!', 'success');
        }
      });
    });

    document.querySelectorAll('.btn-del-history').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        if (confirm('Hapus entri riwayat ini?')) {
          await StorageUtil.deleteHistoryEntry(id);
          loadHistory();
          showToast('Entri riwayat dihapus.', 'info');
        }
      });
    });
  }

  // Search History
  searchHistory.addEventListener('input', () => {
    const q = searchHistory.value.toLowerCase().trim();
    if (!q) {
      renderHistoryList(allHistory);
      return;
    }
    const filtered = allHistory.filter((item) => {
      return (
        (item.bullets && item.bullets.toLowerCase().includes(q)) ||
        (item.aktivitas && item.aktivitas.toLowerCase().includes(q)) ||
        (item.pembelajaran && item.pembelajaran.toLowerCase().includes(q)) ||
        (item.kendala && item.kendala.toLowerCase().includes(q)) ||
        (item.dateStr && item.dateStr.includes(q))
      );
    });
    renderHistoryList(filtered);
  });

  // Clear All History
  btnClearHistory.addEventListener('click', async () => {
    if (allHistory.length === 0) return;
    if (confirm('Apakah kamu yakin ingin MENGHAPUS SEMUA riwayat logbook? Tindakan ini tidak dapat dibatalkan.')) {
      await StorageUtil.clearHistory();
      loadHistory();
      showToast('Seluruh riwayat berhasil dibersihkan.', 'info');
    }
  });

  // Export File Helper
  function downloadFile(content, fileName, mimeType) {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Export Markdown
  btnExportMarkdown.addEventListener('click', () => {
    if (allHistory.length === 0) {
      showToast('Tidak ada data riwayat untuk diekspor.', 'error');
      return;
    }

    let md = `# Riwayat Logbook Harian MagangHub\n\n`;
    md += `Tanggal Ekspor: ${new Date().toLocaleString('id-ID')}\nTotal Laporan: ${allHistory.length}\n\n---\n\n`;

    allHistory.forEach((h, idx) => {
      md += `## Laporan ${idx + 1}: ${h.dateStr || new Date(h.timestamp).toLocaleDateString('id-ID')}\n\n`;
      md += `**Model:** \`${h.modelUsed || 'gemini'}\`  \n`;
      md += `**Catatan Poin:**  \n${h.bullets}\n\n`;
      md += `### 1. Aktivitas\n${h.aktivitas}\n\n`;
      md += `### 2. Pembelajaran\n${h.pembelajaran}\n\n`;
      md += `### 3. Kendala & Solusi\n${h.kendala}\n\n`;
      md += `---\n\n`;
    });

    downloadFile(md, `logbook-maganghub-${new Date().toISOString().split('T')[0]}.md`, 'text/markdown');
    showToast('Berhasil mengekspor format Markdown!', 'success');
  });

  // Export JSON
  btnExportJson.addEventListener('click', () => {
    if (allHistory.length === 0) {
      showToast('Tidak ada data riwayat untuk diekspor.', 'error');
      return;
    }
    const jsonStr = JSON.stringify(allHistory, null, 2);
    downloadFile(jsonStr, `logbook-maganghub-${new Date().toISOString().split('T')[0]}.json`, 'application/json');
    showToast('Berhasil mengekspor format JSON!', 'success');
  });

  // Export CSV
  btnExportCsv.addEventListener('click', () => {
    if (allHistory.length === 0) {
      showToast('Tidak ada data riwayat untuk diekspor.', 'error');
      return;
    }

    const escapeCsv = (str) => `"${(str || '').replace(/"/g, '""')}"`;
    let csv = 'ID,Tanggal,Model,Poin Mentah,Aktivitas,Pembelajaran,Kendala\n';

    allHistory.forEach((h) => {
      csv += `${escapeCsv(h.id)},${escapeCsv(h.dateStr || h.timestamp)},${escapeCsv(h.modelUsed)},${escapeCsv(h.bullets)},${escapeCsv(h.aktivitas)},${escapeCsv(h.pembelajaran)},${escapeCsv(h.kendala)}\n`;
    });

    downloadFile(csv, `logbook-maganghub-${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
    showToast('Berhasil mengekspor format CSV!', 'success');
  });

  loadHistory();
});
