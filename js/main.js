 const state = {
      actors: [],
      genres: [],
      todos: []
    };

    // عناصر DOM
    const actorInput = document.getElementById('actorInput');
    const addActorBtn = document.getElementById('addActorBtn');
    const actorsList = document.getElementById('actorsList');

    const genreInput = document.getElementById('genreInput');
    const addGenreBtn = document.getElementById('addGenreBtn');
    const genresList = document.getElementById('genresList');

    const movieTitle = document.getElementById('movieTitle');
    const submitBtn = document.getElementById('submitBtn');
    const clearBtn = document.getElementById('clearBtn');
    const errorDiv = document.getElementById('error');
    const todosContainer = document.getElementById('todosContainer');

    // تحميل من localStorage عند البدء
    function loadFromStorage() {
      try {
        const raw = localStorage.getItem('movie_todos_v1');
        if (!raw) return;
        state.todos = JSON.parse(raw);
        renderTodos();
      } catch(e){ console.warn(e); }
    }
    loadFromStorage();

    function saveToStorage() {
      localStorage.setItem('movie_todos_v1', JSON.stringify(state.todos));
    }

    // عرض الممثلين والأنواع
    function renderActors() {
      actorsList.innerHTML = '';
      if (!state.actors.length) { actorsList.textContent = 'لا يوجد ممثلين مضافين بعد'; return; }
      state.actors.forEach((a,i) => {
        const span = document.createElement('span');
        span.className='chip';
        span.textContent = a;
        const rm = document.createElement('button');
        rm.style.marginLeft='6px';
        rm.textContent='x';
        rm.title='حذف';
        rm.onclick = () => { state.actors.splice(i,1); renderActors(); };
        actorsList.appendChild(span);
        actorsList.appendChild(rm);
      });
    }

    function renderGenres() {
      genresList.innerHTML = '';
      if (!state.genres.length) { genresList.textContent = 'لا يوجد أنواع مضافة بعد'; return; }
      state.genres.forEach((g,i) => {
        const span = document.createElement('span');
        span.className='chip';
        span.textContent = g;
        const rm = document.createElement('button');
        rm.style.marginLeft='6px';
        rm.textContent='x';
        rm.title='حذف';
        rm.onclick = () => { state.genres.splice(i,1); renderGenres(); };
        genresList.appendChild(span);
        genresList.appendChild(rm);
      });
    }

    // أزرار الإضافة
    addActorBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const v = actorInput.value.trim();
      if (!v) return showError('اكتب اسم الممثل قبل الإضافة');
      state.actors.push(v);
      actorInput.value='';
      renderActors();
      clearError();
    });

    addGenreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const v = genreInput.value.trim();
      if (!v) return showError('اكتب نوع الفيلم قبل الإضافة');
      state.genres.push(v);
      genreInput.value='';
      renderGenres();
      clearError();
    });

    // مسح الحقول المحلية
    clearBtn.addEventListener('click', (e) => {
      e.preventDefault();
      movieTitle.value = '';
      actorInput.value = '';
      genreInput.value = '';
      state.actors = [];
      state.genres = [];
      renderActors();
      renderGenres();
      clearError();
    });

    // إرسال الفورم -> خلق تودو
    submitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const title = movieTitle.value.trim();
      if (!title) return showError('اسم الفيلم مطلوب');
      if (!state.actors.length) return showError('أضف ممثل واحد على الأقل');
      if (!state.genres.length) return showError('أضف نوع واحد على الأقل');

      const todo = {
        id: Date.now(),
        title,
        actors: [...state.actors],
        genres: [...state.genres],
        createdAt: new Date().toISOString()
      };

      state.todos.unshift(todo); // أحدث فوق
      saveToStorage();
      renderTodos();

      // مسح الحقول بعد الحفظ
      movieTitle.value = '';
      state.actors = [];
      state.genres = [];
      renderActors();
      renderGenres();
      clearError();
    });

    // عرض التودوز
    function renderTodos() {
      todosContainer.innerHTML = '';
      if (!state.todos.length) {
        todosContainer.textContent = 'لا توجد أفلام محفوظة بعد';
        return;
      }

      state.todos.forEach((t) => {
        const div = document.createElement('div');
        div.className = 'todo';
        const header = document.createElement('div');
        header.className = 'flex-between';
        const title = document.createElement('strong');
        title.textContent = t.title;
        const meta = document.createElement('span');
        meta.className = 'small';
        meta.textContent = new Date(t.createdAt).toLocaleString();
        header.appendChild(title);
        header.appendChild(meta);

        const actorsEl = document.createElement('div');
        actorsEl.innerHTML = '<div class="small" style="margin-top:8px">الممثلين:</div>';
        t.actors.forEach(a => {
          const s = document.createElement('span');
          s.className = 'chip';
          s.textContent = a;
          actorsEl.appendChild(s);
        });

        const genresEl = document.createElement('div');
        genresEl.innerHTML = '<div class="small" style="margin-top:8px">الأنواع:</div>';
        t.genres.forEach(g => {
          const s = document.createElement('span');
          s.className = 'chip';
          s.textContent = g;
          genresEl.appendChild(s);
        });

        const actions = document.createElement('div');
        actions.style.marginTop='8px';
        const delBtn = document.createElement('button');
        delBtn.textContent='حذف';
        delBtn.className='btn-ghost';
        delBtn.onclick = () => { deleteTodo(t.id); };

        actions.appendChild(delBtn);

        div.appendChild(header);
        div.appendChild(actorsEl);
        div.appendChild(genresEl);
        div.appendChild(actions);

        todosContainer.appendChild(div);
      });
    }

    function deleteTodo(id) {
      state.todos = state.todos.filter(x => x.id !== id);
      saveToStorage();
      renderTodos();
    }

    function showError(msg) {
      errorDiv.textContent = msg;
    }
    function clearError() { errorDiv.textContent = ''; }

    // ريندر أولي للقوائم الفارغة
    renderActors();
    renderGenres();
    renderTodos();
