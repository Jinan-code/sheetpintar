(function () {
  'use strict';

  var STORAGE_KEY = 'sheetpintar-progress-v1';
  var IDENTITY_KEY = 'sheetpintar-identity-v1';
  var IDENTITY_DISMISS_KEY = 'sheetpintar-identity-dismissed-v1';

  var ALL_QUESTIONS = [];
  TOPICS.forEach(function (topic) {
    topic.questions.forEach(function (q) {
      ALL_QUESTIONS.push(Object.assign({}, q, { topicId: topic.id, topicName: topic.name }));
    });
  });

  var progress = loadProgress();
  var identity = loadIdentity();
  var state = {
    view: 'beranda',
    activeTopic: null,
    quiz: null,
  };

  function showToast(message, type) {
    var container = $('#toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.cssText =
        'position:fixed;bottom:24px;right:24px;z-index:1000;display:flex;flex-direction:column;gap:8px;pointer-events:none;';
      document.body.appendChild(container);
    }
    var toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText =
      'background:' +
      (type === 'error' ? 'var(--bad)' : 'var(--teal)') +
      ';color:#fff;padding:12px 18px;border-radius:10px;box-shadow:var(--shadow);font-weight:600;max-width:320px;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s;pointer-events:auto;';
    container.appendChild(toast);
    requestAnimationFrame(function () {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });
    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(function () {
        toast.remove();
      }, 200);
    }, 3500);
  }

  window.addEventListener('error', function (e) {
    console.error('Global error:', e.error || e.message);
    showToast('Terjadi kesalahan: ' + (e.error?.message || e.message), 'error');
  });

  window.addEventListener('unhandledrejection', function (e) {
    console.error('Unhandled rejection:', e.reason);
    showToast('Terjadi kesalahan jaringan', 'error');
  });

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      /* Penyimpanan lokal tidak tersedia: progres hanya berlaku selama halaman terbuka. */
    }
  }

  function loadIdentity() {
    try {
      var raw = localStorage.getItem(IDENTITY_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return {
        name: String(obj.name || '').slice(0, 40),
        classCode: String(obj.classCode || '').slice(0, 20),
      };
    } catch (e) {
      return { name: '', classCode: '' };
    }
  }

  function saveIdentity() {
    try {
      localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
    } catch (e) {
      /* abaikan */
    }
  }

  function identityLabel() {
    if (identity.name && identity.classCode) {
      return identity.name + ' \u00b7 Kelas ' + identity.classCode;
    }
    if (identity.name) {
      return identity.name;
    }
    if (identity.classCode) {
      return 'Kelas ' + identity.classCode;
    }
    return '';
  }

  function wasIdentityDismissed() {
    try {
      return localStorage.getItem(IDENTITY_DISMISS_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function dismissIdentity() {
    try {
      localStorage.setItem(IDENTITY_DISMISS_KEY, '1');
    } catch (e) {
      /* abaikan */
    }
  }

  function refreshIdentityUi() {
    var display = $('#identity-display');
    if (display) {
      display.textContent = identityLabel()
        ? 'Identitas belajar: ' + identityLabel() + '.'
        : 'Identitas belajar: belum diisi.';
    }
    var nameInput = $('#identity-name');
    var classInput = $('#identity-class');
    if (nameInput) {
      nameInput.value = identity.name;
    }
    if (classInput) {
      classInput.value = identity.classCode;
    }

    var homeNameInput = $('#home-identity-name');
    if (homeNameInput) {
      homeNameInput.value = identity.name;
    }
    var homeClassInput = $('#home-identity-class');
    if (homeClassInput) {
      homeClassInput.value = identity.classCode;
    }

    var headerName = $('#header-identity-name');
    if (headerName) {
      headerName.textContent = identityLabel() ? identityLabel() : 'Belum diisi';
    }
  }

  function openIdentity() {
    refreshIdentityUi();
    var dlg = $('#identity-dialog');
    if (!dlg) {
      return;
    }
    if (!dlg.open) {
      if (typeof dlg.showModal === 'function') {
        try {
          dlg.showModal();
        } catch (e) {
          dlg.setAttribute('open', '');
        }
      } else {
        dlg.setAttribute('open', '');
      }
    }
    var nameInput = $('#identity-name');
    if (nameInput) {
      nameInput.focus();
    }
  }

  function closeIdentity() {
    var dlg = $('#identity-dialog');
    if (!dlg) {
      return;
    }
    if (typeof dlg.close === 'function' && dlg.open) {
      dlg.close();
    } else {
      dlg.removeAttribute('open');
    }
  }

  function saveIdentityFromForm() {
    var nameInput = $('#identity-name');
    var classInput = $('#identity-class');
    identity = {
      name: nameInput ? nameInput.value.trim().slice(0, 40) : '',
      classCode: classInput ? classInput.value.trim().slice(0, 20) : '',
    };
    saveIdentity();
    refreshIdentityUi();
    closeIdentity();
    if (state.view === 'rekap') {
      renderRekap();
    }
    if (state.quiz) {
      renderQuestion();
    }
  }

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function topicById(id) {
    return TOPICS.filter(function (t) {
      return t.id === id;
    })[0];
  }

  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function topicStats(topic) {
    var answered = 0;
    var correct = 0;
    topic.questions.forEach(function (q) {
      var rec = progress[q.id];
      if (rec && rec.attempts > 0) {
        answered += 1;
        if (rec.correct) {
          correct += 1;
        }
      }
    });
    return { answered: answered, correct: correct, total: topic.questions.length };
  }

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function showSkeleton(el, type) {
    if (!el) {
      return;
    }
    var html = '';
    if (type === 'topic') {
      html =
        '<div class="skeleton skeleton-card"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text" style="width:80%"></div><div class="skeleton skeleton-text" style="width:60%"></div></div>'.repeat(
          4
        );
    } else if (type === 'quiz') {
      html =
        '<div class="skeleton skeleton-card"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text"></div><div class="skeleton skeleton-text"></div><div class="skeleton skeleton-row"><div class="skeleton" style="height:48px;width:100%"></div><div class="skeleton" style="height:48px;width:100%"></div></div></div>';
    } else if (type === 'rekap') {
      html =
        '<div class="skeleton skeleton-card"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text" style="width:40%"></div></div>'.repeat(
          3
        ) +
        '<div class="skeleton skeleton-card"><div class="skeleton skeleton-title"></div><div class="skeleton skeleton-text" style="width:80%"></div></div>'.repeat(
          4
        );
    }
    el.innerHTML = html;
  }

  function clearSkeleton(el) {
    if (el) {
      el.innerHTML = '';
    }
  }

  /* ---------- Navigasi ---------- */

  function showView(view) {
    state.view = view;
    $all('.view').forEach(function (el) {
      el.hidden = el.id !== 'view-' + view;
    });
    $all('.nav-btn').forEach(function (btn) {
      var active =
        btn.getAttribute('data-nav') === view ||
        (view === 'topik' && btn.getAttribute('data-nav') === 'materi');
      if (active) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
    if (view === 'rekap') {
      renderRekap();
    }
    if (view === 'materi') {
      renderTopicGrid();
    }
    if (view === 'latihan') {
      renderPractice();
    }
    window.scrollTo(0, 0);
    var main = $('#main');
    if (main) {
      main.focus({ preventScroll: true });
    }
  }

  function openTopic(id) {
    var topic = topicById(id);
    if (!topic) {
      return;
    }
    state.activeTopic = id;
    renderTopicDetail(topic);
    showView('topik');
  }

  /* ---------- Beranda dan daftar materi ---------- */

  function renderHomeTopics() {
    var el = $('#home-topics');
    if (!el) {
      return;
    }
    el.innerHTML = TOPICS.map(function (t, i) {
      return (
        '' +
        '<button class="chip-card" type="button" data-topic="' +
        t.id +
        '">' +
        '<span class="chip-num" aria-hidden="true">' +
        (i + 1) +
        '</span>' +
        '<span class="chip-text">' +
        '<strong>' +
        esc(t.name) +
        '</strong>' +
        '<small>' +
        esc(t.short) +
        '</small>' +
        '</span>' +
        '<span class="chip-arrow" aria-hidden="true">&rarr;</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderHomeProgress() {
    var el = $('#home-progress');
    if (!el) {
      return;
    }
    var rows = TOPICS.map(function (t) {
      var answered = 0;
      var correct = 0;
      t.questions.forEach(function (q) {
        var rec = progress[q.id];
        if (rec && rec.attempts > 0) {
          answered += 1;
          if (rec.correct) {
            correct += 1;
          }
        }
      });
      return { topic: t, answered: answered, correct: correct };
    });
    var total = ALL_QUESTIONS.length;
    var answeredAll = rows.reduce(function (a, r) {
      return a + r.answered;
    }, 0);
    var correctAll = rows.reduce(function (a, r) {
      return a + r.correct;
    }, 0);
    var pct = total ? Math.round((correctAll / total) * 100) : 0;

    var topicLines = rows
      .map(function (r) {
        var status =
          r.answered === 0 ? 'Belum dicoba' : r.correct + '/' + r.topic.questions.length + ' benar';
        return (
          '' +
          '<div class="home-progress-row">' +
          '<span class="home-progress-name">' +
          esc(r.topic.name) +
          '</span>' +
          '<span class="home-progress-status"> ' +
          status +
          '</span>' +
          '</div>'
        );
      })
      .join('');

    el.innerHTML =
      '' +
      '<div class="rekap-hero">' +
      '<div class="stat-card"><p class="stat-value">' +
      correctAll +
      '</p><p class="stat-label">Jawaban benar</p></div>' +
      '<div class="stat-card"><p class="stat-value">' +
      answeredAll +
      '</p><p class="stat-label">Soal dijawab</p></div>' +
      '<div class="stat-card"><p class="stat-value">' +
      pct +
      '%</p><p class="stat-label">Pencapaian</p></div>' +
      '</div>' +
      '<div class="home-progress-list">' +
      topicLines +
      '</div>' +
      '<div class="toolbar-row">' +
      '<button class="btn btn-outline btn-sm" type="button" data-nav="rekap">Lihat rekap lengkap</button>' +
      '<button class="btn btn-primary btn-sm" type="button" data-action="start-mixed">Latihan campuran</button>' +
      '</div>';
  }

  function renderTopicGrid() {
    var grid = $('#topic-grid');
    if (!grid) { return; }
    var icons = {
      logika: '&#x2200;',
      flowchart: '&#x25B6;&#x25C0;',
      'tipe-data': '&#x1D465;',
      variabel: 'x = y'
    };
    grid.innerHTML = TOPICS.map(function (t, i) {
      var stats = topicStats(t);
      var badge = stats.answered
        ? '<span class="topic-progress">' + stats.correct + '/' + stats.total + ' benar</span>'
        : '<span class="topic-progress topic-progress-empty">Belum dicoba</span>';
      var iconHtml = icons[t.id] || '&#x1F4D8;';
      return '' +
        '<article class="topic-card" data-topic="' + t.id + '">' +
        '<div class="topic-card-header">' +
          '<div class="topic-icon" aria-hidden="true">' + iconHtml + '</div>' +
          '<div>' +
            '<p class="topic-index">Topik ' + (i + 1) + '</p>' +
            '<h2>' + esc(t.name) + '</h2>' +
          '</div>' +
        '</div>' +
        '<p>' + esc(t.short) + '</p>' +
        '<div class="topic-card-footer">' +
          badge +
          '<button class="btn btn-outline topic-btn" type="button" data-topic="' + t.id + '">Buka <span aria-hidden="true">&rarr;</span></button>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  /* ---------- Detail topik ---------- */

  function renderTopicDetail(topic) {
    var detail = $('#topic-detail');
    if (!detail) {
      return;
    }
    showSkeleton(detail, 'topic');
    setTimeout(function () {
      var index = TOPICS.indexOf(topic) + 1;
      var prev = TOPICS[index - 2];
      var next = TOPICS[index];

      var points = topic.points
        .map(function (p) {
          return '<li><strong>' + esc(p.title) + '.</strong> ' + esc(p.text) + '</li>';
        })
        .join('');

      var steps = topic.example.steps
        .map(function (s) {
          return '<li>' + esc(s) + '</li>';
        })
        .join('');

      var tableHtml = '';
      var ex = topic.example;
      if (ex.table) {
        var head = ex.table.headers
          .map(function (h) {
            return '<th scope="col">' + esc(h) + '</th>';
          })
          .join('');
        var rows = ex.table.rows
          .map(function (row) {
            return (
              '<tr>' +
              row
                .map(function (cell, ci) {
                  return ci === 0
                    ? '<th scope="row">' + esc(cell) + '</th>'
                    : '<td>' + esc(cell) + '</td>';
                })
                .join('') +
              '</tr>'
            );
          })
          .join('');
        tableHtml =
          '<div class="table-scroll">' +
          '<table>' +
          '<caption>' +
          esc(ex.table.caption) +
          '</caption>' +
          '<thead><tr>' +
          head +
          '</tr></thead>' +
          '<tbody>' +
          rows +
          '</tbody>' +
          '</table>' +
          '</div>';
      }

      var noteHtml = ex.note
        ? '<p class="callout callout-note"><strong>Catatan:</strong> ' + esc(ex.note) + '</p>'
        : '';

      var mistakes = topic.mistakes
        .map(function (m) {
          return '<li>' + esc(m) + '</li>';
        })
        .join('');

      var flowchartHtml = topic.flowchart ? '<div id="topic-flowchart"></div>' : '';

      var footerNav =
        '' +
        '<div class="topic-footer-nav">' +
        (prev
          ? '<button class="btn btn-outline btn-sm" type="button" data-topic="' +
            prev.id +
            '">&larr; ' +
            esc(prev.name) +
            '</button>'
          : '<span></span>') +
        '<button class="btn btn-primary" type="button" data-action="practice-topic" data-topic="' +
        topic.id +
        '">Latih topik ini</button>' +
        (next
          ? '<button class="btn btn-outline btn-sm" type="button" data-topic="' +
            next.id +
            '">' +
            esc(next.name) +
            ' &rarr;</button>'
          : '<span></span>') +
        '</div>';

      detail.innerHTML =
        '' +
        '<header class="topic-hero">' +
        '<p class="eyebrow">Materi &middot; Topik ' +
        index +
        ' dari ' +
        TOPICS.length +
        '</p>' +
        '<h1 id="topik-title">' +
        esc(topic.name) +
        '</h1>' +
        '<p>' +
        esc(topic.intro) +
        '</p>' +
        '</header>' +
        '<article class="material-card">' +
        '<h2>Ringkasan konsep</h2>' +
        '<ul class="concept-list">' +
        points +
        '</ul>' +
        '</article>' +
        '<article class="material-card">' +
        '<h2>' +
        esc(ex.title) +
        '</h2>' +
        '<ol class="step-list">' +
        steps +
        '</ol>' +
        tableHtml +
        flowchartHtml +
        noteHtml +
        '</article>' +
        '<article class="material-card">' +
        '<h2>Kesalahan umum yang perlu diantisipasi</h2>' +
        '<ul class="mistake-list">' +
        mistakes +
        '</ul>' +
        '</article>' +
        footerNav;

      if (topic.flowchart) {
        var tpl = $('#tpl-flowchart');
        var holder = $('#topic-flowchart');
        if (tpl && holder) {
          holder.appendChild(tpl.content.cloneNode(true));
        }
      }
    }, 120);
  }

  /* ---------- Latihan ---------- */

  function populateTopicSelect() {
    var select = $('#practice-topic');
    if (!select) {
      return;
    }
    select.innerHTML = TOPICS.map(function (t) {
      return '<option value="' + t.id + '">' + esc(t.name) + '</option>';
    }).join('');
  }

  function renderPractice() {
    var setup = $('#practice-setup');
    var quiz = $('#practice-quiz');
    var summary = $('#practice-summary');
    if (!setup || !quiz || !summary) {
      return;
    }

    showSkeleton(quiz, 'quiz');
    setTimeout(function () {
      if (state.quiz) {
        setup.hidden = true;
        summary.hidden = true;
        quiz.hidden = false;
        renderQuestion();
      } else {
        setup.hidden = false;
        quiz.hidden = true;
        summary.hidden = true;
      }
    }, 120);
  }

  function startPractice(mode, topicId) {
    var pool =
      mode === 'single'
        ? ALL_QUESTIONS.filter(function (q) {
            return q.topicId === topicId;
          })
        : ALL_QUESTIONS.slice();

    if (!pool.length) {
      return;
    }

    state.quiz = {
      queue: shuffle(pool),
      index: 0,
      selected: null,
      checked: false,
      mode: mode,
      topicId: topicId || null,
      sessionCorrect: 0,
    };
    renderPractice();
  }

  function currentQuestion() {
    return state.quiz.queue[state.quiz.index];
  }

  function renderQuestion(focusTarget) {
    var quiz = $('#practice-quiz');
    if (!quiz || !state.quiz) {
      return;
    }

    var q = currentQuestion();
    var total = state.quiz.queue.length;
    var pos = state.quiz.index + 1;
    var pct = Math.round((state.quiz.index / total) * 100);

    var optionsHtml = q.options
      .map(function (o) {
        return (
          '' +
          '<label class="option' +
          (state.quiz.checked ? ' option-locked' : '') +
          '">' +
          '<input class="option-input" type="radio" name="opt" value="' +
          o.key +
          '"' +
          (state.quiz.selected === o.key ? ' checked' : '') +
          (state.quiz.checked ? ' disabled' : '') +
          '>' +
          '<span class="option-body">' +
          '<span class="option-key" aria-hidden="true">' +
          o.key +
          '</span>' +
          '<span class="option-text">' +
          esc(o.text) +
          '</span>' +
          '<span class="option-flag" aria-hidden="true"></span>' +
          '</span>' +
          '</label>'
        );
      })
      .join('');

    var actions;
    if (state.quiz.checked) {
      actions =
        pos < total
          ? '<button class="btn btn-primary" type="button" data-action="next-question">Soal berikutnya</button>'
          : '<button class="btn btn-primary" type="button" data-action="finish-practice">Lihat hasil latihan</button>';
    } else {
      actions =
        '<button class="btn btn-primary" id="check-btn" type="button" data-action="check-answer"' +
        (state.quiz.selected ? '' : ' disabled') +
        '>Periksa jawaban</button>';
    }

    quiz.innerHTML =
      '' +
      '<div class="quiz-top">' +
      '<p class="quiz-meta">Soal ' +
      pos +
      ' dari ' +
      total +
      ' &middot; ' +
      esc(q.topicName) +
      (identityLabel() ? ' &middot; ' + esc(identityLabel()) : '') +
      '</p>' +
      '<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="' +
      total +
      '" aria-valuenow="' +
      state.quiz.index +
      '" aria-label="Kemajuan latihan">' +
      '<span style="width:' +
      pct +
      '%"></span>' +
      '</div>' +
      '</div>' +
      '<h2 class="question-text" tabindex="-1">' +
      esc(q.text) +
      '</h2>' +
      '<p class="hint">Pilih jawaban yang paling sesuai.</p>' +
      '<fieldset class="options">' +
      '<legend class="sr-only">Pilihan jawaban</legend>' +
      optionsHtml +
      '</fieldset>' +
      '<div id="feedback" class="feedback-slot" tabindex="-1" aria-live="polite"></div>' +
      '<div class="quiz-actions">' +
      actions +
      '</div>';

    if (state.quiz.checked) {
      renderFeedback(q);
    }

    if (focusTarget === 'feedback') {
      var fb = $('#feedback');
      if (fb) {
        fb.focus();
      }
    } else if (focusTarget === 'question') {
      var heading = $('.question-text');
      if (heading) {
        heading.focus();
      }
    }
  }

  function renderFeedback(q) {
    var correct = state.quiz.selected === q.answer;
    var correctOption = q.options.filter(function (o) {
      return o.key === q.answer;
    })[0];
    var selectedOption = q.options.filter(function (o) {
      return o.key === state.quiz.selected;
    })[0];

    $all('.option', $('#practice-quiz')).forEach(function (label) {
      var input = label.querySelector('input');
      var flag = label.querySelector('.option-flag');
      if (!input || !flag) {
        return;
      }
      if (input.value === q.answer) {
        label.classList.add('is-correct');
        flag.textContent = 'Kunci jawaban';
      } else if (input.value === state.quiz.selected) {
        label.classList.add('is-wrong');
        flag.textContent = 'Jawabanmu';
      }
    });

    var feedback = $('#feedback');
    if (!feedback) {
      return;
    }
    feedback.innerHTML =
      '' +
      '<div class="feedback ' +
      (correct ? 'ok' : 'bad') +
      '">' +
      '<p class="feedback-status">' +
      (correct ? 'Benar' : 'Belum tepat') +
      '</p>' +
      (correct
        ? ''
        : '<p>Jawaban yang tepat adalah <strong>' +
          q.answer +
          '. ' +
          esc(correctOption.text) +
          '</strong>.' +
          (selectedOption
            ? ' Jawabanmu: ' + state.quiz.selected + '. ' + esc(selectedOption.text) + '.'
            : '') +
          '</p>') +
      '<p class="feedback-label">Baca umpan balik</p>' +
      '<p>' +
      esc(q.explanation) +
      '</p>' +
      '<button class="btn btn-outline btn-sm" type="button" data-topic="' +
      q.topicId +
      '">Kembali ke materi: ' +
      esc(q.topicName) +
      '</button>' +
      '</div>';
  }

  function recordProgress(q, correct) {
    var rec = progress[q.id] || { attempts: 0, correct: false };
    rec.attempts += 1;
    if (correct) {
      rec.correct = true;
    }
    progress[q.id] = rec;
    saveProgress();
    renderHomeProgress();
  }

  function checkAnswer() {
    if (!state.quiz || state.quiz.checked || !state.quiz.selected) {
      return;
    }
    var q = currentQuestion();
    var correct = state.quiz.selected === q.answer;
    if (correct) {
      state.quiz.sessionCorrect += 1;
    }
    recordProgress(q, correct);
    state.quiz.checked = true;
    renderQuestion('feedback');
  }

  function nextQuestion() {
    if (!state.quiz) {
      return;
    }
    state.quiz.index += 1;
    state.quiz.selected = null;
    state.quiz.checked = false;
    renderQuestion('question');
  }

  function finishPractice() {
    if (!state.quiz) {
      return;
    }
    var quiz = $('#practice-quiz');
    var summary = $('#practice-summary');
    var setup = $('#practice-setup');
    var total = state.quiz.queue.length;
    var correct = state.quiz.sessionCorrect;
    var pct = Math.round((correct / total) * 100);

    if (quiz) {
      quiz.hidden = true;
    }
    if (setup) {
      setup.hidden = true;
    }
    if (summary) {
      summary.hidden = false;
      summary.innerHTML =
        '' +
        '<p class="eyebrow eyebrow-dark">Hasil latihan</p>' +
        '<h2>Sesi selesai' +
        (identity.name ? ', ' + esc(identity.name) : '') +
        '</h2>' +
        '<div class="session-score">' +
        '<span class="session-value">' +
        correct +
        '/' +
        total +
        '</span>' +
        '<span class="session-label">jawaban benar (' +
        pct +
        '%)</span>' +
        '</div>' +
        (identityLabel()
          ? '<p class="muted">Identitas belajar: ' + esc(identityLabel()) + '.</p>'
          : '') +
        '<p class="muted">Skor ini adalah umpan balik formatif, bukan peringkat. Rekap per topik membantu memilih materi yang perlu diulang.</p>' +
        '<div class="quiz-actions">' +
        '<button class="btn btn-outline" type="button" data-action="restart-practice">Atur ulang pilihan</button>' +
        '<button class="btn btn-primary" type="button" data-action="goto-rekap">Lihat rekap lengkap</button>' +
        '</div>';
    }
    state.quiz = null;
  }

  /* ---------- Rekap ---------- */

  function renderRekap() {
    var el = $('#rekap-content');
    if (!el) {
      return;
    }
    showSkeleton(el, 'rekap');
    setTimeout(function () {
      var rows = TOPICS.map(function (t) {
        var answered = 0;
        var correct = 0;
        t.questions.forEach(function (q) {
          var rec = progress[q.id];
          if (rec && rec.attempts > 0) {
            answered += 1;
            if (rec.correct) {
              correct += 1;
            }
          }
        });
        var status = 'Belum dicoba';
        var statusClass = 'status-none';
        if (answered > 0) {
          if (correct === t.questions.length) {
            status = 'Sudah baik';
            statusClass = 'status-good';
          } else if (correct >= Math.ceil(t.questions.length * 0.75)) {
            status = 'Cukup, ulangi yang salah';
            statusClass = 'status-mid';
          } else {
            status = 'Perlu diulang';
            statusClass = 'status-bad';
          }
        }
        return {
          topic: t,
          answered: answered,
          correct: correct,
          status: status,
          statusClass: statusClass,
        };
      });

      var total = ALL_QUESTIONS.length;
      var answeredAll = rows.reduce(function (a, r) {
        return a + r.answered;
      }, 0);
      var correctAll = rows.reduce(function (a, r) {
        return a + r.correct;
      }, 0);
      var pct = total ? Math.round((correctAll / total) * 100) : 0;

      var tableRows = rows
        .map(function (r) {
          return (
            '' +
            '<tr>' +
            '<th scope="row">' +
            esc(r.topic.name) +
            '</th>' +
            '<td>' +
            r.answered +
            ' / ' +
            r.topic.questions.length +
            '</td>' +
            '<td>' +
            r.correct +
            ' / ' +
            r.topic.questions.length +
            '</td>' +
            '<td><span class="status-pill ' +
            r.statusClass +
            '">' +
            r.status +
            '</span></td>' +
            '<td><button class="btn btn-outline btn-sm" type="button" data-action="practice-topic" data-topic="' +
            r.topic.id +
            '">Latih</button></td>' +
            '</tr>'
          );
        })
        .join('');

      var detailRows = TOPICS.map(function (t) {
        return t.questions
          .map(function (q, qi) {
            var rec = progress[q.id];
            var cls = 'status-none';
            var label = 'Belum dicoba';
            if (rec && rec.attempts > 0) {
              cls = rec.correct ? 'status-good' : 'status-bad';
              label = rec.correct ? 'Benar' : 'Belum tepat';
            }
            return (
              '' +
              '<tr>' +
              '<th scope="row">' +
              esc(t.name) +
              '</th>' +
              '<td>Soal ' +
              (qi + 1) +
              '</td>' +
              '<td>' +
              esc(q.text) +
              '</td>' +
              '<td><span class="status-pill ' +
              cls +
              '">' +
              label +
              '</span></td>' +
              '</tr>'
            );
          })
          .join('');
      }).join('');

      el.innerHTML =
        '' +
        '<p class="identity-line">Identitas belajar: <strong>' +
        (identityLabel() ? esc(identityLabel()) : 'belum diisi') +
        '</strong> ' +
        '<button class="btn btn-outline btn-sm" type="button" data-action="open-identity">Isi / ubah</button></p>' +
        '<div class="rekap-hero">' +
        '<div class="stat-card"><p class="stat-value">' +
        correctAll +
        '</p><p class="stat-label">Jawaban benar</p></div>' +
        '<div class="stat-card"><p class="stat-value">' +
        answeredAll +
        '</p><p class="stat-label">Soal dijawab</p></div>' +
        '<div class="stat-card"><p class="stat-value">' +
        pct +
        '%</p><p class="stat-label">Dari 16 soal</p></div>' +
        '</div>' +
        '<div class="table-scroll">' +
        '<table>' +
        '<caption>Rekap per topik (hasil terbaik per soal)</caption>' +
        '<thead><tr><th scope="col">Topik</th><th scope="col">Dijawab</th><th scope="col">Benar</th><th scope="col">Saran</th><th scope="col">Aksi</th></tr></thead>' +
        '<tbody>' +
        tableRows +
        '</tbody>' +
        '</table>' +
        '</div>' +
        '<details class="detail-card">' +
        '<summary>Rincian per soal (16 soal)</summary>' +
        '<div class="table-scroll">' +
        '<table>' +
        '<caption>Status tiap soal berdasarkan hasil terbaik</caption>' +
        '<thead><tr><th scope="col">Topik</th><th scope="col">No</th><th scope="col">Pertanyaan</th><th scope="col">Status</th></tr></thead>' +
        '<tbody>' +
        detailRows +
        '</tbody>' +
        '</table>' +
        '</div>' +
        '</details>' +
        '<p class="callout callout-note"><strong>Catatan:</strong> Rekap ini tersimpan di perangkat ini saja dan tidak menampilkan nama siswa. Unduhan CSV berisi ringkasan yang sama untuk diolah guru.</p>' +
        '<div class="rekap-actions">' +
        '<button class="btn btn-primary" type="button" data-action="start-mixed">Latihan campuran</button>' +
        '<button class="btn btn-outline" type="button" data-action="export-csv">Unduh rekap (CSV)</button>' +
        '<button class="btn btn-outline" type="button" data-action="print-page">Cetak halaman</button>' +
        '<button class="btn btn-outline" type="button" data-action="reset-progress">Atur ulang progres</button>' +
        '</div>';
    }, 120);
  }

  function exportCsv() {
    var lines = ['Topik,Kode soal,Soal,Percobaan,Hasil terbaik,Nama panggilan,Kode kelas'];
    TOPICS.forEach(function (t) {
      t.questions.forEach(function (q) {
        var rec = progress[q.id];
        var attempts = rec ? rec.attempts : 0;
        var best = attempts === 0 ? 'Belum dicoba' : rec.correct ? 'Benar' : 'Belum tepat';
        lines.push(
          [
            t.name,
            q.id,
            '"' + q.text.replace(/"/g, '""') + '"',
            attempts,
            best,
            '"' + identity.name.replace(/"/g, '""') + '"',
            '"' + identity.classCode.replace(/"/g, '""') + '"',
          ].join(',')
        );
      });
    });
    try {
      var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'sheetpintar-rekap.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    } catch (e) {
      window.alert('Peramban ini tidak mendukung unduhan CSV.');
    }
  }

  function printPage() {
    if (typeof window.print === 'function') {
      window.print();
    }
  }

  /* ---------- Event ---------- */

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!(target instanceof Element)) {
      return;
    }

    var navEl = target.closest('[data-nav]');
    if (navEl) {
      showView(navEl.getAttribute('data-nav'));
      return;
    }

    var topicEl = target.closest('[data-topic]');
    if (topicEl && !topicEl.hasAttribute('data-action')) {
      openTopic(topicEl.getAttribute('data-topic'));
      return;
    }

    var actionEl = target.closest('[data-action]');
    if (!actionEl) {
      return;
    }
    var action = actionEl.getAttribute('data-action');

    switch (action) {
      case 'back-topics':
        showView('materi');
        break;
      case 'start-practice': {
        var modeInput = $('input[name="practice-mode"]:checked');
        var mode = modeInput ? modeInput.value : 'mixed';
        var select = $('#practice-topic');
        startPractice(mode, mode === 'single' && select ? select.value : null);
        break;
      }
      case 'practice-topic':
        startPractice('single', actionEl.getAttribute('data-topic'));
        showView('latihan');
        break;
      case 'start-mixed':
        startPractice('mixed', null);
        showView('latihan');
        break;
      case 'check-answer':
        checkAnswer();
        break;
      case 'next-question':
        nextQuestion();
        break;
      case 'finish-practice':
        finishPractice();
        break;
      case 'restart-practice':
        state.quiz = null;
        renderPractice();
        break;
      case 'goto-rekap':
        showView('rekap');
        break;
      case 'reset-progress':
        if (window.confirm('Atur ulang seluruh progres latihan di perangkat ini?')) {
          progress = {};
          saveProgress();
          renderRekap();
          renderHomeProgress();
        }
        break;
      case 'export-csv':
        exportCsv();
        break;
      case 'print-page':
        printPage();
        break;
      case 'open-identity':
        openIdentity();
        break;
      case 'skip-identity':
        dismissIdentity();
        closeIdentity();
        break;
    }
  });

  document.addEventListener('change', function (e) {
    var target = e.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    if (target.classList.contains('option-input') && state.quiz && !state.quiz.checked) {
      state.quiz.selected = target.value;
      var checkBtn = $('#check-btn');
      if (checkBtn) {
        checkBtn.disabled = false;
      }
    }

    if (target.name === 'practice-mode') {
      var select = $('#practice-topic');
      if (select) {
        select.disabled = target.value !== 'single';
      }
    }
  });

  var identityForm = $('#identity-form');
  if (identityForm) {
    identityForm.addEventListener('submit', function (e) {
      e.preventDefault();
      saveIdentityFromForm();
    });
  }

  var identityDialog = $('#identity-dialog');
  if (identityDialog) {
    identityDialog.addEventListener('cancel', function () {
      dismissIdentity();
    });
  }

  /* ---------- Inisialisasi ---------- */

  renderHomeTopics();
  renderHomeProgress();
  renderTopicGrid();
  populateTopicSelect();
  refreshIdentityUi();
  if (!identity.name && !identity.classCode && !wasIdentityDismissed()) {
    setTimeout(openIdentity, 300);
  }
})();
