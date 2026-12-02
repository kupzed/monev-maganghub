/**
 * MagangHub AI Assistant - Popup Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Elements
  const statusBanner = document.getElementById('statusBanner');
  const statusText = document.getElementById('statusText');
  const statusActionBtn = document.getElementById('statusActionBtn');
  const btnOpenOptions = document.getElementById('btnOpenOptions');
  const btnOpenMonev = document.getElementById('btnOpenMonev');
  const currentDateStr = document.getElementById('currentDateStr');
  const selectModel = document.getElementById('selectModel');
  const customModelRow = document.getElementById('customModelRow');
  const inputCustomModel = document.getElementById('inputCustomModel');
  const selectPreset = document.getElementById('selectPreset');
  const bulletsInput = document.getElementById('bulletsInput');
  const btnGenerate = document.getElementById('btnGenerate');
  const resultCard = document.getElementById('resultCard');
  const btnCopyAll = document.getElementById('btnCopyAll');
  const scheduleDate = document.getElementById('scheduleDate');
  const scheduleTime = document.getElementById('scheduleTime');
  const btnSchedule = document.getElementById('btnSchedule');
  const scheduleQueueCard = document.getElementById('scheduleQueueCard');
  const scheduleQueue = document.getElementById('scheduleQueue');

  const resAktivitas = document.getElementById('resAktivitas');
  const resPembelajaran = document.getElementById('resPembelajaran');
  const resKendala = document.getElementById('resKendala');

  const countAktivitas = document.getElementById('countAktivitas');
  const countPembelajaran = document.getElementById('countPembelajaran');
  const countKendala = document.getElementById('countKendala');

  // Format today's date in Indonesian
  const today = new Date();
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  const formattedDate = today.toLocaleDateString('id-ID', options);
  const dateIso = today.toISOString().split('T')[0];
  currentDateStr.textContent = `Laporan Harian (${formattedDate})`;

  const localDateValue = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  scheduleDate.value = localDateValue(today);
  scheduleDate.min = localDateValue(today);
  const defaultSchedule = new Date(Date.now() + 5 * 60 * 1000);
  scheduleTime.value = `${String(defaultSchedule.getHours()).padStart(2, '0')}:${String(defaultSchedule.getMinutes()).padStart(2, '0')}`;

  // Load Settings & Check Status
  let settings = await StorageUtil.getSettings();

  function updateStatusUI() {
    if (!settings.geminiApiKey || !settings.geminiApiKey.trim()) {
      statusBanner.className = 'status-banner warning';
      statusText.textContent = 'API Key Gemini belum diatur.';
      statusActionBtn.textContent = 'Atur Sekarang';
      statusActionBtn.classList.remove('hidden');
    } else {
      statusBanner.className = 'status-banner ready';
      const activeModel = settings.selectedModel === 'custom' ? (settings.customModelName || 'custom') : (settings.selectedModel || 'gemini-3.1-flash-lite');
      statusText.textContent = `Siap (${activeModel})`;
      statusActionBtn.classList.add('hidden');
    }
  }

  function updateCustomModelVisibility() {
    if (customModelRow && selectModel) {
      customModelRow.style.display = selectModel.value === 'custom' ? 'flex' : 'none';
    }
  }

  updateStatusUI();

  // Populate Models
  if (typeof AVAILABLE_MODELS !== 'undefined' && selectModel) {
    selectModel.innerHTML = '';
    AVAILABLE_MODELS.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.name;
      selectModel.appendChild(opt);
    });
    selectModel.value = settings.selectedModel || 'gemini-3.1-flash-lite';
    if (inputCustomModel) {
      inputCustomModel.value = settings.customModelName || '';
    }
    updateCustomModelVisibility();

    selectModel.addEventListener('change', async () => {
      const chosen = selectModel.value;
      updateCustomModelVisibility();
      settings.selectedModel = chosen;
      await StorageUtil.saveSettings({ selectedModel: chosen });
      updateStatusUI();
    });

    if (inputCustomModel) {
      inputCustomModel.addEventListener('input', async () => {
        const customName = inputCustomModel.value.trim();
        settings.customModelName = customName;
        await StorageUtil.saveSettings({ customModelName: customName });
        updateStatusUI();
      });
    }
  }

  // Restore last bullets if available
  if (settings.lastBullets) {
    bulletsInput.value = settings.lastBullets;
  }

  // Populate Presets
  if (typeof PRESET_TEMPLATES !== 'undefined') {
    PRESET_TEMPLATES.forEach((tpl) => {
      const opt = document.createElement('option');
      opt.value = tpl.id;
      opt.textContent = tpl.title;
      selectPreset.appendChild(opt);
    });
  }

  // Load Custom Templates
  const customTemplates = await StorageUtil.getCustomTemplates();
  if (customTemplates && customTemplates.length > 0) {
    const optGroup = document.createElement('optgroup');
    optGroup.label = 'Template Kustom Kamu';
    customTemplates.forEach((tpl) => {
      const opt = document.createElement('option');
      opt.value = tpl.id;
      opt.textContent = `⭐ ${tpl.title}`;
      optGroup.appendChild(opt);
    });
    selectPreset.appendChild(optGroup);
  }

  // Preset Selection Event
  selectPreset.addEventListener('change', () => {
    const selectedId = selectPreset.value;
    if (!selectedId) return;

    // Check built-in presets
    const builtIn = PRESET_TEMPLATES.find((p) => p.id === selectedId);
    if (builtIn) {
      bulletsInput.value = builtIn.bullets;
      bulletsInput.focus();
      return;
    }

    // Check custom templates
    const custom = customTemplates.find((c) => c.id === selectedId);
    if (custom) {
      bulletsInput.value = custom.bullets;
      bulletsInput.focus();
    }
  });

  // Open Options Page
  const openOptions = () => {
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime.getURL('src/options/options.html'));
    }
  };

  btnOpenOptions.addEventListener('click', openOptions);
  statusActionBtn.addEventListener('click', openOptions);

  // Open Monev Portal
  btnOpenMonev.addEventListener('click', () => {
    const targetUrl = `https://monev.maganghub.kemnaker.go.id/dashboard/riwayat?date=${dateIso}&view=edit`;
    chrome.tabs.create({ url: targetUrl });
  });

  // Character Counter Helper
  function updateCharCount(textarea, countEl) {
    const len = textarea.value.length;
    countEl.textContent = `${len} char`;
    if (len >= 100) {
      countEl.className = 'char-count valid';
    } else {
      countEl.className = 'char-count invalid';
    }
  }

  [
    { textarea: resAktivitas, countEl: countAktivitas },
    { textarea: resPembelajaran, countEl: countPembelajaran },
    { textarea: resKendala, countEl: countKendala }
  ].forEach(({ textarea, countEl }) => {
    textarea.addEventListener('input', () => updateCharCount(textarea, countEl));
  });

  // Generate Report
  btnGenerate.addEventListener('click', async () => {
    const bullets = bulletsInput.value.trim();
    if (!bullets) {
      alert('Silakan tulis catatan poin kegiatan hari ini terlebih dahulu.');
      bulletsInput.focus();
      return;
    }

    // Reload settings in case updated
    settings = await StorageUtil.getSettings();
    if (selectModel && selectModel.value) {
      settings.selectedModel = selectModel.value;
    }
    if (inputCustomModel && inputCustomModel.value) {
      settings.customModelName = inputCustomModel.value.trim();
    }
    if (!settings.geminiApiKey) {
      alert('Gemini API Key belum diatur. Silakan atur di menu Pengaturan.');
      openOptions();
      return;
    }

    // Save last bullets
    await StorageUtil.saveSettings({ lastBullets: bullets });

    btnGenerate.disabled = true;
    btnGenerate.innerHTML = `<span class="btn-icon">⏳</span><span class="btn-label">Sedang Menulis Laporan...</span>`;

    try {
      const history = await StorageUtil.getHistory();
      let result;

      if (chrome.runtime && chrome.runtime.sendMessage) {
        const bgRes = await new Promise((resolve) => {
          chrome.runtime.sendMessage({
            type: 'GENERATE_REPORT',
            apiKey: settings.geminiApiKey,
            bullets,
            settings,
            history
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
          result = bgRes.result;
        }
      }

      if (!result) {
        result = await GeminiClient.generateReport(settings.geminiApiKey, bullets, settings, null, history);
      }

      resAktivitas.value = result.aktivitas;
      resPembelajaran.value = result.pembelajaran;
      resKendala.value = result.kendala;

      updateCharCount(resAktivitas, countAktivitas);
      updateCharCount(resPembelajaran, countPembelajaran);
      updateCharCount(resKendala, countKendala);

      resultCard.classList.remove('hidden');
      resultCard.scrollIntoView({ behavior: 'smooth' });

      // Save to history logbook
      await StorageUtil.addHistoryEntry({
        bullets,
        aktivitas: result.aktivitas,
        pembelajaran: result.pembelajaran,
        kendala: result.kendala,
        modelUsed: result.modelUsed
      });
    } catch (err) {
      console.error('[MagangHub Popup]', err);
      alert('Gagal menghasilkan laporan:\n' + err.message);
    } finally {
      btnGenerate.disabled = false;
      btnGenerate.innerHTML = `<span class="btn-icon">⚡</span><span class="btn-label">Generate Ulang Laporan</span>`;
    }
  });

  // Copy All
  btnCopyAll.addEventListener('click', async () => {
    const text = `1. AKTIVITAS:\n${resAktivitas.value}\n\n2. PEMBELAJARAN:\n${resPembelajaran.value}\n\n3. KENDALA & SOLUSI:\n${resKendala.value}`;
    await navigator.clipboard.writeText(text);

    const origText = btnCopyAll.textContent;
    btnCopyAll.textContent = 'Tersalin! ✅';
    setTimeout(() => {
      btnCopyAll.textContent = origText;
    }, 2000);
  });

  const statusLabels = {
    scheduled: 'Menunggu jadwal',
    opening: 'Membuka halaman Monev…',
    submitted: 'Tombol kirim berhasil dijalankan',
    failed: 'Gagal'
  };

  async function renderScheduleQueue() {
    const reports = await StorageUtil.getScheduledReports();
    if (!reports.length) {
      scheduleQueueCard.classList.add('hidden');
      return;
    }
    scheduleQueueCard.classList.remove('hidden');
    scheduleQueue.innerHTML = '';
    reports.slice(0, 5).forEach((report) => {
      const item = document.createElement('div');
      item.className = 'schedule-item';
      const when = new Date(report.scheduledAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
      const canCancel = report.status === 'scheduled';
      item.innerHTML = `
        <div class="schedule-item-info">
          <div class="schedule-item-time"></div>
          <div class="schedule-item-status ${report.status}"></div>
        </div>
        ${canCancel ? '<button class="btn-cancel-schedule">Batalkan</button>' : ''}
      `;
      item.querySelector('.schedule-item-time').textContent = when;
      item.querySelector('.schedule-item-status').textContent = report.error
        ? `${statusLabels[report.status] || report.status}: ${report.error}`
        : (statusLabels[report.status] || report.status);
      const cancel = item.querySelector('.btn-cancel-schedule');
      if (cancel) {
        cancel.addEventListener('click', async () => {
          await chrome.runtime.sendMessage({ type: 'CANCEL_SCHEDULED_REPORT', id: report.id });
          await renderScheduleQueue();
        });
      }
      scheduleQueue.appendChild(item);
    });
  }

  btnSchedule.addEventListener('click', async () => {
    if (![resAktivitas, resPembelajaran, resKendala].every((el) => el.value.trim().length >= 100)) {
      alert('Ketiga bagian laporan harus berisi minimal 100 karakter sebelum dijadwalkan.');
      return;
    }
    if (!scheduleDate.value || !scheduleTime.value) {
      alert('Pilih tanggal dan jam pengiriman terlebih dahulu.');
      return;
    }
    const scheduledDate = new Date(`${scheduleDate.value}T${scheduleTime.value}:00`);
    if (!Number.isFinite(scheduledDate.getTime()) || scheduledDate.getTime() <= Date.now()) {
      alert('Waktu pengiriman harus berada di masa mendatang.');
      return;
    }
    btnSchedule.disabled = true;
    let createdReport = null;
    try {
      createdReport = await StorageUtil.addScheduledReport({
        scheduledAt: scheduledDate.toISOString(),
        reportDate: scheduleDate.value,
        aktivitas: resAktivitas.value.trim(),
        pembelajaran: resPembelajaran.value.trim(),
        kendala: resKendala.value.trim()
      });
      const response = await chrome.runtime.sendMessage({ type: 'SCHEDULE_REPORT', report: createdReport });
      if (!response?.success) throw new Error(response?.error || 'Alarm gagal dibuat.');
      alert(`Laporan dijadwalkan pada ${scheduledDate.toLocaleString('id-ID')}.`);
      await renderScheduleQueue();
    } catch (err) {
      if (createdReport) await StorageUtil.deleteScheduledReport(createdReport.id);
      alert('Gagal menjadwalkan laporan: ' + err.message);
    } finally {
      btnSchedule.disabled = false;
    }
  });

  renderScheduleQueue();

  // Copy Individual Sections
  document.querySelectorAll('.btn-copy-mini').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-target');
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        await navigator.clipboard.writeText(targetEl.value);
        const orig = btn.textContent;
        btn.textContent = 'Tersalin! ✅';
        setTimeout(() => {
          btn.textContent = orig;
        }, 1500);
      }
    });
  });
});
