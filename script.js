tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#eef2ff',
                            100: '#e0e7ff',
                            200: '#c7d2fe',
                            300: '#a5b4fc',
                            400: '#818cf8',
                            500: '#6366f1',
                            600: '#4f46e5',
                            700: '#4338ca',
                            800: '#3730a3',
                            900: '#312e81',
                        }
                    }
                }
            }
        }

/**
         * StudyFlow — Smart Student Study Planner
         * Complete client-side state management, smart scheduler, Pomodoro timer, and analytics.
         */

        const STORAGE_KEY = 'studyflow_planner_v1';

        // Helper to get relative ISO date strings (YYYY-MM-DD) for realistic demo data
        function getRelativeDate(daysOffset) {
            const d = new Date();
            d.setDate(d.getDate() + daysOffset);
            return d.toISOString().split('T')[0];
        }

        // Default Pre-Loaded Student Data
        function getDefaultState() {
            return {
                theme: 'light',
                weeklyGoalHours: 15,
                subjects: [
                    { id: 'sub-1', name: 'Computer Science', color: '#6366f1' },
                    { id: 'sub-2', name: 'Calculus II', color: '#ec4899' },
                    { id: 'sub-3', name: 'Physics', color: '#f59e0b' },
                    { id: 'sub-4', name: 'World History', color: '#10b981' }
                ],
                tasks: [
                    {
                        id: 'task-1',
                        title: 'Implement Binary Search Tree & Traversal Lab',
                        subjectId: 'sub-1',
                        type: 'Project',
                        priority: 'High',
                        dueDate: getRelativeDate(1),
                        duration: 90,
                        loggedMinutes: 45,
                        completed: false,
                        notes: 'Focus on balanced insertion and unit tests.'
                    },
                    {
                        id: 'task-2',
                        title: 'Integration by Parts Practice Sheet',
                        subjectId: 'sub-2',
                        type: 'Assignment',
                        priority: 'High',
                        dueDate: getRelativeDate(2),
                        duration: 60,
                        loggedMinutes: 25,
                        completed: false,
                        notes: 'Complete problems 1–20 in Chapter 7.'
                    },
                    {
                        id: 'task-3',
                        title: 'Midterm Review: Electromagnetism & Gauss Law',
                        subjectId: 'sub-3',
                        type: 'Exam Prep',
                        priority: 'Medium',
                        dueDate: getRelativeDate(4),
                        duration: 75,
                        loggedMinutes: 0,
                        completed: false,
                        notes: 'Summarize key formulas onto index cards.'
                    },
                    {
                        id: 'task-4',
                        title: 'Read Chapters 12–13: Industrial Revolution',
                        subjectId: 'sub-4',
                        type: 'Reading',
                        priority: 'Low',
                        dueDate: getRelativeDate(5),
                        duration: 45,
                        loggedMinutes: 45,
                        completed: true,
                        notes: 'Highlight primary source quotes.'
                    },
                    {
                        id: 'task-5',
                        title: 'Big-O Complexity Quiz Preparation',
                        subjectId: 'sub-1',
                        type: 'Exam Prep',
                        priority: 'Medium',
                        dueDate: getRelativeDate(3),
                        duration: 50,
                        loggedMinutes: 50,
                        completed: true,
                        notes: 'Reviewed Master Theorem cases.'
                    }
                ],
                studyLogs: [
                    { id: 'log-1', taskId: 'task-1', taskTitle: 'Implement Binary Search Tree & Traversal Lab', subjectId: 'sub-1', minutes: 45, timestamp: new Date(Date.now() - 86400000).toISOString() },
                    { id: 'log-2', taskId: 'task-2', taskTitle: 'Integration by Parts Practice Sheet', subjectId: 'sub-2', minutes: 25, timestamp: new Date(Date.now() - 43200000).toISOString() },
                    { id: 'log-3', taskId: 'task-4', taskTitle: 'Read Chapters 12–13: Industrial Revolution', subjectId: 'sub-4', minutes: 45, timestamp: new Date(Date.now() - 172800000).toISOString() },
                    { id: 'log-4', taskId: 'task-5', taskTitle: 'Big-O Complexity Quiz Preparation', subjectId: 'sub-1', minutes: 50, timestamp: new Date(Date.now() - 250000000).toISOString() }
                ],
                timerSettings: {
                    focus: 25,
                    shortBreak: 5,
                    longBreak: 15
                },
                generatedSchedule: []
            };
        }

        // Global App State
        let state = loadState();

        // Filter & UI State
        let currentTab = 'dashboard';
        let taskFilters = {
            status: 'all',
            subject: 'all',
            priority: 'all',
            search: '',
            sortBy: 'dueDate'
        };

        // Pomodoro Timer Runtime State
        let timerState = {
            mode: 'focus', // 'focus' | 'shortBreak' | 'longBreak'
            remainingSeconds: state.timerSettings.focus * 60,
            totalSeconds: state.timerSettings.focus * 60,
            isRunning: false,
            intervalId: null,
            sessionsCompletedToday: 1
        };

        // ==================== PERSISTENCE & INITIALIZATION ====================
        function loadState() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    return { ...getDefaultState(), ...parsed };
                }
            } catch (err) {
                console.error('Error loading state:', err);
            }
            const def = getDefaultState();
            saveState(def);
            return def;
        }

        function saveState(customState = state) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(customState));
            } catch (err) {
                console.error('Error saving state:', err);
            }
        }

        // Initialize UI on DOM Ready
        document.addEventListener('DOMContentLoaded', () => {
            applyTheme(state.theme);
            renderHeaderDate();
            syncSettingsInputs();
            if (!state.generatedSchedule || state.generatedSchedule.length === 0) {
                generateSmartSchedule(false);
            }
            refreshAllViews();
            setupEventListeners();
        });

        function renderHeaderDate() {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            document.getElementById('currentDateDisplay').textContent = new Date().toLocaleDateString('en-US', options);
        }

        function syncSettingsInputs() {
            document.getElementById('customFocusMins').value = state.timerSettings.focus;
            document.getElementById('customShortMins').value = state.timerSettings.shortBreak;
            document.getElementById('customLongMins').value = state.timerSettings.longBreak;
            document.getElementById('weeklyGoalInput').value = state.weeklyGoalHours;
        }

        // ==================== THEME MANAGEMENT ====================
        function applyTheme(theme) {
            const html = document.documentElement;
            if (theme === 'dark') {
                html.classList.add('dark');
                html.classList.remove('light');
            } else {
                html.classList.add('light');
                html.classList.remove('dark');
            }
            state.theme = theme;
            saveState();
        }

        function toggleTheme() {
            applyTheme(state.theme === 'dark' ? 'light' : 'dark');
        }

        // ==================== NAVIGATION & TABS ====================
        const tabTitles = {
            dashboard: 'Dashboard Overview',
            tasks: 'Smart Study Tasks & Courses',
            scheduler: 'Smart Daily Schedule Generator',
            focus: 'Pomodoro Focus Timer',
            analytics: 'Subject Progress & Analytics'
        };

        function switchTab(tabId) {
            currentTab = tabId;
            document.querySelectorAll('.tab-section').forEach(sec => sec.classList.add('hidden'));
            const target = document.getElementById(`tab-${tabId}`);
            if (target) target.classList.remove('hidden');

            document.getElementById('pageTitle').textContent = tabTitles[tabId] || 'StudyFlow';

            // Update sidebar button styling
            document.querySelectorAll('.nav-btn').forEach(btn => {
                const isSelected = btn.dataset.tab === tabId;
                if (isSelected) {
                    btn.className = 'nav-btn w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400';
                } else {
                    btn.className = 'nav-btn w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-all';
                }
            });

            // Close mobile sidebar if open
            closeMobileSidebar();
            refreshAllViews();
        }

        function openMobileSidebar() {
            document.getElementById('sidebar').classList.remove('-translate-x-full');
            document.getElementById('sidebarBackdrop').classList.remove('hidden');
        }

        function closeMobileSidebar() {
            document.getElementById('sidebar').classList.add('-translate-x-full');
            document.getElementById('sidebarBackdrop').classList.add('hidden');
        }

        // ==================== MASTER VIEW REFRESH ====================
        function refreshAllViews() {
            populateSubjectDropdowns();
            renderDashboard();
            renderTasksView();
            renderSmartTimeline();
            renderFocusView();
            renderAnalyticsView();
        }

        function getSubjectById(id) {
            return state.subjects.find(s => s.id === id) || { id: 'unknown', name: 'General', color: '#64748b' };
        }

        function formatDueDate(dateStr) {
            if (!dateStr) return 'No date';
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const due = new Date(dateStr + 'T00:00:00');
            const diffDays = Math.round((due - today) / 86400000);

            if (diffDays < 0) return `Overdue (${Math.abs(diffDays)}d)`;
            if (diffDays === 0) return 'Due Today';
            if (diffDays === 1) return 'Due Tomorrow';
            if (diffDays <= 7) return `In ${diffDays} days`;
            return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }

        function isUrgentDue(dateStr) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const due = new Date(dateStr + 'T00:00:00');
            const diffDays = Math.round((due - today) / 86400000);
            return diffDays <= 3;
        }

        // ==================== 1. DASHBOARD OVERVIEW RENDERING ====================
        function renderDashboard() {
            const total = state.tasks.length;
            const completed = state.tasks.filter(t => t.completed).length;
            const pending = total - completed;
            const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

            // Sidebar badge
            document.getElementById('sidebarPendingBadge').textContent = pending;

            // Total & Completed cards
            document.getElementById('statTotalTasks').textContent = total;
            document.getElementById('statPendingText').textContent = `${pending} pending`;
            document.getElementById('statCompletionPct').textContent = `${completionPct}%`;
            document.getElementById('statCompletionBar').style.width = `${completionPct}%`;

            document.getElementById('statCompletedTasks').textContent = completed;
            const highTasks = state.tasks.filter(t => t.priority === 'High');
            const highDone = highTasks.filter(t => t.completed).length;
            const highPct = highTasks.length > 0 ? Math.round((highDone / highTasks.length) * 100) : 100;
            document.getElementById('statHighPriorityDone').textContent = `${highDone}/${highTasks.length}`;
            document.getElementById('statHighPriorityBar').style.width = `${highPct}%`;

            // Study hours card
            const totalMins = state.studyLogs.reduce((acc, log) => acc + (Number(log.minutes) || 0), 0);
            const totalHours = (totalMins / 60).toFixed(1);
            const goalHours = state.weeklyGoalHours || 15;
            const goalPct = Math.min(100, Math.round(((totalMins / 60) / goalHours) * 100));

            document.getElementById('statStudyHours').textContent = `${totalHours}h`;
            document.getElementById('statStudyMinutes').textContent = `(${totalMins} mins)`;
            document.getElementById('dashGoalTarget').textContent = goalHours;
            document.getElementById('statGoalPct').textContent = `${goalPct}%`;
            document.getElementById('statGoalBar').style.width = `${goalPct}%`;

            // Upcoming deadlines card
            const pendingTasks = state.tasks.filter(t => !t.completed);
            const urgentTasks = pendingTasks.filter(t => isUrgentDue(t.dueDate));
            document.getElementById('statUpcomingCount').textContent = urgentTasks.length;

            const sortedByDue = [...pendingTasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
            if (sortedByDue.length > 0) {
                document.getElementById('statNextDueLabel').textContent = `${formatDueDate(sortedByDue[0].dueDate)}`;
                const urgencyRatio = pendingTasks.length > 0 ? Math.round((urgentTasks.length / pendingTasks.length) * 100) : 0;
                document.getElementById('statUrgencyBar').style.width = `${urgencyRatio}%`;
            } else {
                document.getElementById('statNextDueLabel').textContent = 'All caught up!';
                document.getElementById('statUrgencyBar').style.width = '0%';
            }

            // Priority & Upcoming Tasks List (top 4)
            const priorityWeight = { High: 3, Medium: 2, Low: 1 };
            const topTasks = [...pendingTasks]
                .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || priorityWeight[b.priority] - priorityWeight[a.priority])
                .slice(0, 4);

            const priorityListEl = document.getElementById('dashboardPriorityList');
            if (topTasks.length === 0) {
                priorityListEl.innerHTML = `
                    <div class="text-center py-8 px-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700">
                        <i class="fa-solid fa-party-horn text-2xl text-emerald-500 mb-2"></i>
                        <p class="text-sm font-semibold">All tasks completed!</p>
                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Add a new study task to keep your momentum going.</p>
                    </div>`;
            } else {
                priorityListEl.innerHTML = topTasks.map(task => {
                    const subj = getSubjectById(task.subjectId);
                    const prioColors = {
                        High: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
                        Medium: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
                        Low: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400'
                    };
                    return `
                        <div class="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition border border-slate-200/50 dark:border-slate-700/50">
                            <div class="flex items-center gap-3 min-w-0">
                                <button onclick="toggleTaskComplete('${task.id}')" class="w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-600 hover:border-brand-500 flex items-center justify-center shrink-0 transition" title="Mark completed"></button>
                                <div class="min-w-0">
                                    <p class="text-sm font-semibold truncate">${escapeHtml(task.title)}</p>
                                    <div class="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        <span class="inline-flex items-center gap-1 font-medium" style="color: ${subj.color}">
                                            <span class="w-2 h-2 rounded-full" style="background-color: ${subj.color}"></span>
                                            ${escapeHtml(subj.name)}
                                        </span>
                                        <span>•</span>
                                        <span>${formatDueDate(task.dueDate)}</span>
                                        <span>•</span>
                                        <span>${task.duration}m</span>
                                    </div>
                                </div>
                            </div>
                            <div class="flex items-center gap-2 shrink-0">
                                <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${prioColors[task.priority]}">${task.priority}</span>
                                <button onclick="startFocusWithTask('${task.id}')" class="p-2 rounded-lg bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 hover:bg-brand-100 dark:hover:bg-brand-900 transition" title="Start Pomodoro for this task">
                                    <i class="fa-solid fa-play text-xs"></i>
                                </button>
                            </div>
                        </div>`;
                }).join('');
            }

            // Dashboard Schedule Preview (first 3 study blocks)
            const previewContainer = document.getElementById('dashboardSchedulePreview');
            const studyBlocks = (state.generatedSchedule || []).filter(b => b.type === 'study').slice(0, 3);
            if (studyBlocks.length === 0) {
                previewContainer.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">No pending tasks to schedule today.</p>`;
            } else {
                previewContainer.innerHTML = studyBlocks.map(block => {
                    const subj = getSubjectById(block.subjectId);
                    return `
                        <div class="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border-l-4" style="border-left-color: ${subj.color}">
                            <div class="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 shrink-0">
                                ${block.startTime}
                            </div>
                            <div class="min-w-0 flex-1">
                                <p class="text-xs font-bold truncate">${escapeHtml(block.title)}</p>
                                <p class="text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(subj.name)} • ${block.duration} mins</p>
                            </div>
                        </div>`;
                }).join('');
            }

            // Dashboard Course Progress Bars
            const subjectBarsEl = document.getElementById('dashboardSubjectBars');
            subjectBarsEl.innerHTML = state.subjects.map(subj => {
                const subTasks = state.tasks.filter(t => t.subjectId === subj.id);
                const subDone = subTasks.filter(t => t.completed).length;
                const pct = subTasks.length > 0 ? Math.round((subDone / subTasks.length) * 100) : 0;
                return `
                    <div>
                        <div class="flex justify-between text-xs font-semibold mb-1">
                            <span class="flex items-center gap-1.5">
                                <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${subj.color}"></span>
                                ${escapeHtml(subj.name)}
                            </span>
                            <span class="text-slate-500 dark:text-slate-400">${subDone}/${subTasks.length} (${pct}%)</span>
                        </div>
                        <div class="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-500" style="width: ${pct}%; background-color: ${subj.color}"></div>
                        </div>
                    </div>`;
            }).join('');
        }

        // ==================== 2. SMART STUDY TASK & SCHEDULE MANAGER ====================
        function populateSubjectDropdowns() {
            const filterSelect = document.getElementById('filterSubjectSelect');
            const modalSelect = document.getElementById('taskSubjectInput');
            const currentFilterVal = filterSelect.value;

            filterSelect.innerHTML = `<option value="all">All Subjects</option>` +
                state.subjects.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('');
            if (state.subjects.some(s => s.id === currentFilterVal)) {
                filterSelect.value = currentFilterVal;
            }

            modalSelect.innerHTML = state.subjects.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('');

            // Render subject chips
            const chipsContainer = document.getElementById('subjectChipsContainer');
            chipsContainer.innerHTML = state.subjects.map(s => `
                <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                    <span class="w-2.5 h-2.5 rounded-full" style="background-color: ${s.color}"></span>
                    <span>${escapeHtml(s.name)}</span>
                    ${state.subjects.length > 1 ? `<button onclick="deleteSubject('${s.id}')" class="text-slate-400 hover:text-rose-500 ml-1" title="Remove course"><i class="fa-solid fa-xmark"></i></button>` : ''}
                </span>
            `).join('');
        }

        function renderTasksView() {
            const container = document.getElementById('tasksListContainer');
            const priorityWeight = { High: 3, Medium: 2, Low: 1 };

            let filtered = state.tasks.filter(task => {
                if (taskFilters.status === 'pending' && task.completed) return false;
                if (taskFilters.status === 'completed' && !task.completed) return false;
                if (taskFilters.subject !== 'all' && task.subjectId !== taskFilters.subject) return false;
                if (taskFilters.priority !== 'all' && task.priority !== taskFilters.priority) return false;
                if (taskFilters.search.trim() !== '') {
                    const q = taskFilters.search.toLowerCase();
                    const subjName = getSubjectById(task.subjectId).name.toLowerCase();
                    if (!task.title.toLowerCase().includes(q) && !subjName.includes(q) && !(task.notes || '').toLowerCase().includes(q)) {
                        return false;
                    }
                }
                return true;
            });

            // Sort
            filtered.sort((a, b) => {
                if (a.completed !== b.completed) return a.completed ? 1 : -1;
                if (taskFilters.sortBy === 'priority') {
                    return priorityWeight[b.priority] - priorityWeight[a.priority] || a.dueDate.localeCompare(b.dueDate);
                }
                if (taskFilters.sortBy === 'duration') {
                    return b.duration - a.duration;
                }
                return a.dueDate.localeCompare(b.dueDate) || priorityWeight[b.priority] - priorityWeight[a.priority];
            });

            if (filtered.length === 0) {
                container.innerHTML = `
                    <div class="col-span-full text-center py-14 px-6 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                        <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3 text-xl">
                            <i class="fa-solid fa-clipboard-list"></i>
                        </div>
                        <h4 class="font-bold text-base">No matching study tasks found</h4>
                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">Try adjusting your filters or create a new task to get started.</p>
                        <button onclick="openTaskModal()" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition">
                            + Create New Task
                        </button>
                    </div>`;
                return;
            }

            const prioBadges = {
                High: 'bg-rose-50 text-rose-600 border-rose-200/60 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800/50',
                Medium: 'bg-amber-50 text-amber-600 border-amber-200/60 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800/50',
                Low: 'bg-sky-50 text-sky-600 border-sky-200/60 dark:bg-sky-950/60 dark:text-sky-400 dark:border-sky-800/50'
            };

            const typeIcons = {
                'Assignment': 'fa-file-pen',
                'Exam Prep': 'fa-brain',
                'Reading': 'fa-book-open',
                'Project': 'fa-laptop-code'
            };

            container.innerHTML = filtered.map(task => {
                const subj = getSubjectById(task.subjectId);
                const progressPct = task.duration > 0 ? Math.min(100, Math.round(((task.loggedMinutes || 0) / task.duration) * 100)) : 0;

                return `
                    <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between ${task.completed ? 'opacity-70' : ''}">
                        <div>
                            <div class="flex items-start justify-between gap-3 mb-3">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold text-white" style="background-color: ${subj.color}">
                                        ${escapeHtml(subj.name)}
                                    </span>
                                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                        <i class="fa-solid ${typeIcons[task.type] || 'fa-bookmark'} text-[10px]"></i>
                                        ${escapeHtml(task.type)}
                                    </span>
                                </div>
                                <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold border ${prioBadges[task.priority]}">
                                    ${task.priority}
                                </span>
                            </div>

                            <div class="flex items-start gap-3 mb-2">
                                <button onclick="toggleTaskComplete('${task.id}')" class="mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition ${task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 hover:border-brand-500'}">
                                    ${task.completed ? '<i class="fa-solid fa-check text-[11px]"></i>' : ''}
                                </button>
                                <div class="min-w-0 flex-1">
                                    <h4 class="font-bold text-base leading-snug ${task.completed ? 'line-through text-slate-400' : ''}">${escapeHtml(task.title)}</h4>
                                    ${task.notes ? `<p class="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">${escapeHtml(task.notes)}</p>` : ''}
                                </div>
                            </div>
                        </div>

                        <div class="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800">
                            <!-- Study time progress on task -->
                            <div class="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                                <span>Logged: <strong class="text-slate-700 dark:text-slate-200">${task.loggedMinutes || 0}m</strong> / ${task.duration}m est.</span>
                                <span class="font-semibold ${isUrgentDue(task.dueDate) && !task.completed ? 'text-rose-600 dark:text-rose-400' : ''}">
                                    <i class="fa-regular fa-calendar mr-1"></i>${formatDueDate(task.dueDate)}
                                </span>
                            </div>
                            <div class="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-3.5">
                                <div class="h-full rounded-full transition-all duration-300" style="width: ${progressPct}%; background-color: ${subj.color}"></div>
                            </div>

                            <!-- Action Buttons -->
                            <div class="flex items-center justify-between gap-2">
                                <button onclick="startFocusWithTask('${task.id}')" class="px-3 py-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/70 hover:bg-brand-100 dark:hover:bg-brand-900 text-brand-600 dark:text-brand-400 text-xs font-semibold transition flex items-center gap-1.5">
                                    <i class="fa-solid fa-stopwatch"></i> Focus Now
                                </button>
                                <div class="flex items-center gap-1">
                                    <button onclick="openTaskModal('${task.id}')" class="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition" title="Edit Task">
                                        <i class="fa-solid fa-pen-to-square text-xs"></i>
                                    </button>
                                    <button onclick="deleteTask('${task.id}')" class="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition" title="Delete Task">
                                        <i class="fa-solid fa-trash-can text-xs"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>`;
            }).join('');
        }

        // Task Modal Controls
        function openTaskModal(taskId = null) {
            const modal = document.getElementById('taskModal');
            const form = document.getElementById('taskForm');
            form.reset();

            if (taskId) {
                const task = state.tasks.find(t => t.id === taskId);
                if (!task) return;
                document.getElementById('taskModalTitle').textContent = 'Edit Study Task';
                document.getElementById('taskIdInput').value = task.id;
                document.getElementById('taskTitleInput').value = task.title;
                document.getElementById('taskSubjectInput').value = task.subjectId;
                document.getElementById('taskTypeInput').value = task.type;
                document.getElementById('taskPriorityInput').value = task.priority;
                document.getElementById('taskDueDateInput').value = task.dueDate;
                document.getElementById('taskDurationInput').value = task.duration;
                document.getElementById('taskNotesInput').value = task.notes || '';
            } else {
                document.getElementById('taskModalTitle').textContent = 'Add Study Task';
                document.getElementById('taskIdInput').value = '';
                document.getElementById('taskDueDateInput').value = getRelativeDate(2);
                document.getElementById('taskDurationInput').value = 45;
            }

            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }

        function closeTaskModal() {
            const modal = document.getElementById('taskModal');
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }

        function toggleTaskComplete(taskId) {
            const task = state.tasks.find(t => t.id === taskId);
            if (!task) return;
            task.completed = !task.completed;
            saveState();
            generateSmartSchedule(false);
            refreshAllViews();
            showToast(task.completed ? 'Task marked as completed!' : 'Task reopened.', 'success');
        }

        function deleteTask(taskId) {
            openConfirmModal('Delete Study Task?', 'This task will be permanently removed from your planner.', () => {
                state.tasks = state.tasks.filter(t => t.id !== taskId);
                saveState();
                generateSmartSchedule(false);
                refreshAllViews();
                showToast('Task deleted.', 'info');
            });
        }

        function deleteSubject(subjectId) {
            if (state.subjects.length <= 1) {
                showToast('At least one course must remain.', 'error');
                return;
            }
            openConfirmModal('Remove Course?', 'Tasks under this course will be reassigned to your first remaining course.', () => {
                const fallbackId = state.subjects.find(s => s.id !== subjectId).id;
                state.tasks.forEach(t => {
                    if (t.subjectId === subjectId) t.subjectId = fallbackId;
                });
                state.subjects = state.subjects.filter(s => s.id !== subjectId);
                saveState();
                refreshAllViews();
                showToast('Course removed.', 'info');
            });
        }

        // ==================== 3. SMART DAILY SCHEDULE GENERATOR ====================
        function generateSmartSchedule(notify = true) {
            const startTimeStr = document.getElementById('planStartTime').value || '09:00';
            const availableHours = parseFloat(document.getElementById('planAvailableHours').value) || 4;
            const breakMins = parseInt(document.getElementById('planBreakDuration').value, 10) || 10;

            const totalAvailableMins = Math.round(availableHours * 60);
            const pendingTasks = state.tasks.filter(t => !t.completed);

            if (pendingTasks.length === 0) {
                state.generatedSchedule = [];
                saveState();
                renderSmartTimeline();
                if (notify) showToast('No pending tasks available to schedule!', 'info');
                return;
            }

            // Smart Scoring Algorithm: Combines urgency (days until due) + Priority Weight
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const prioScores = { High: 100, Medium: 55, Low: 25 };

            const scoredTasks = pendingTasks.map(task => {
                const due = new Date(task.dueDate + 'T00:00:00');
                const daysLeft = Math.max(0, Math.round((due - today) / 86400000));
                const urgencyBonus = Math.max(0, 120 - daysLeft * 18);
                const remainingMins = Math.max(15, task.duration - (task.loggedMinutes || 0));
                return {
                    ...task,
                    remainingMins,
                    smartScore: prioScores[task.priority] + urgencyBonus
                };
            }).sort((a, b) => b.smartScore - a.smartScore);

            // Convert HH:MM to minutes from midnight
            const [startH, startM] = startTimeStr.split(':').map(Number);
            let currentCursorMins = startH * 60 + startM;
            let usedStudyMins = 0;
            const schedule = [];

            for (let i = 0; i < scoredTasks.length; i++) {
                if (usedStudyMins >= totalAvailableMins) break;

                const task = scoredTasks[i];
                const remainingCapacity = totalAvailableMins - usedStudyMins;
                // Cap individual continuous focus block at 60 mins for cognitive efficiency
                const blockDuration = Math.min(task.remainingMins, remainingCapacity, 60);

                if (blockDuration < 15) break;

                schedule.push({
                    type: 'study',
                    taskId: task.id,
                    title: task.title,
                    subjectId: task.subjectId,
                    priority: task.priority,
                    taskType: task.type,
                    startTime: formatMinutesToClock(currentCursorMins),
                    endTime: formatMinutesToClock(currentCursorMins + blockDuration),
                    duration: blockDuration
                });

                currentCursorMins += blockDuration;
                usedStudyMins += blockDuration;

                // Insert restorative break if there is still study capacity and more tasks
                if (usedStudyMins < totalAvailableMins && i < scoredTasks.length - 1) {
                    schedule.push({
                        type: 'break',
                        title: breakMins >= 15 ? 'Restorative Long Break (Stretch & Hydrate)' : 'Short Brain Break',
                        startTime: formatMinutesToClock(currentCursorMins),
                        endTime: formatMinutesToClock(currentCursorMins + breakMins),
                        duration: breakMins
                    });
                    currentCursorMins += breakMins;
                }
            }

            state.generatedSchedule = schedule;
            saveState();
            renderSmartTimeline();
            renderDashboard();

            if (notify) {
                showToast(`Generated ${schedule.filter(s => s.type === 'study').length} smart study blocks!`, 'success');
            }
        }

        function formatMinutesToClock(totalMins) {
            const wrapped = totalMins % (24 * 60);
            const hrs = Math.floor(wrapped / 60);
            const mins = wrapped % 60;
            const ampm = hrs >= 12 ? 'PM' : 'AM';
            const displayHr = hrs % 12 === 0 ? 12 : hrs % 12;
            return `${String(displayHr).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${ampm}`;
        }

        function renderSmartTimeline() {
            const container = document.getElementById('smartTimelineContainer');
            const banner = document.getElementById('scheduleSummaryBanner');
            const schedule = state.generatedSchedule || [];

            if (schedule.length === 0) {
                banner.classList.add('hidden');
                container.innerHTML = `
                    <div class="text-center py-14 px-6 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                        <i class="fa-solid fa-calendar-plus text-3xl text-brand-500 mb-3"></i>
                        <h4 class="font-bold text-base">No Schedule Generated Yet</h4>
                        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">Add pending tasks and click "Generate" to build an optimized time-blocked plan.</p>
                        <button onclick="generateSmartSchedule(true)" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition">
                            Generate Smart Plan Now
                        </button>
                    </div>`;
                return;
            }

            const studyBlocks = schedule.filter(s => s.type === 'study');
            const totalStudyMins = studyBlocks.reduce((acc, b) => acc + b.duration, 0);

            banner.classList.remove('hidden');
            document.getElementById('scheduleBannerTitle').textContent = `${studyBlocks.length} Study Blocks Planned (${(totalStudyMins / 60).toFixed(1)} hrs total)`;
            document.getElementById('scheduleBannerSubtitle').textContent = `Starts at ${schedule[0].startTime} • Finishes at ${schedule[schedule.length - 1].endTime}`;

            container.innerHTML = schedule.map(block => {
                if (block.type === 'break') {
                    return `
                        <div class="flex items-center gap-4 px-5 py-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40">
                            <div class="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 w-36 shrink-0">
                                ${block.startTime} – ${block.endTime}
                            </div>
                            <div class="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                <i class="fa-solid fa-mug-hot text-xs"></i>
                            </div>
                            <div class="flex-1">
                                <p class="text-xs font-bold text-emerald-800 dark:text-emerald-300">${escapeHtml(block.title)}</p>
                            </div>
                            <span class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">${block.duration} mins</span>
                        </div>`;
                }

                const subj = getSubjectById(block.subjectId);
                return `
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm border-l-4" style="border-left-color: ${subj.color}">
                        <div class="flex items-start sm:items-center gap-4">
                            <div class="text-xs font-mono font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl shrink-0">
                                ${block.startTime} – ${block.endTime}
                            </div>
                            <div>
                                <div class="flex items-center gap-2 mb-1">
                                    <span class="text-[11px] font-bold px-2 py-0.5 rounded-md text-white" style="background-color: ${subj.color}">${escapeHtml(subj.name)}</span>
                                    <span class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">${block.priority} Priority • ${block.taskType}</span>
                                </div>
                                <h4 class="font-bold text-sm sm:text-base">${escapeHtml(block.title)}</h4>
                            </div>
                        </div>
                        <div class="flex items-center gap-3 self-end sm:self-center">
                            <span class="text-xs font-bold text-slate-500 dark:text-slate-400">${block.duration} mins</span>
                            <button onclick="startFocusWithTask('${block.taskId}')" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition flex items-center gap-1.5">
                                <i class="fa-solid fa-play text-[10px]"></i> Focus
                            </button>
                        </div>
                    </div>`;
            }).join('');
        }

        function copyScheduleToClipboard() {
            const schedule = state.generatedSchedule || [];
            if (!schedule.length) return;
            const lines = schedule.map(b => `${b.startTime} - ${b.endTime}: ${b.title} (${b.duration}m)`);
            const text = `StudyFlow Daily Plan:\n` + lines.join('\n');

            const tempArea = document.createElement('textarea');
            tempArea.value = text;
            document.body.appendChild(tempArea);
            tempArea.select();
            document.execCommand('copy');
            document.body.removeChild(tempArea);
            showToast('Daily schedule copied to clipboard!', 'success');
        }

        // ==================== 4. INTEGRATED POMODORO FOCUS TIMER ====================
        function renderFocusView() {
            // Populate task selector dropdown
            const select = document.getElementById('focusTaskSelect');
            const prevVal = select.value;
            const pendingTasks = state.tasks.filter(t => !t.completed);

            select.innerHTML = `<option value="">General Study Session (No specific task)</option>` +
                pendingTasks.map(t => {
                    const subj = getSubjectById(t.subjectId);
                    return `<option value="${t.id}">[${escapeHtml(subj.name)}] ${escapeHtml(t.title)} (${t.duration}m)</option>`;
                }).join('');

            if (pendingTasks.some(t => t.id === prevVal)) {
                select.value = prevVal;
            }

            updateTimerDisplayUI();
            renderFocusLogs();
        }

        function setTimerMode(mode) {
            if (timerState.isRunning) {
                clearInterval(timerState.intervalId);
                timerState.isRunning = false;
            }
            timerState.mode = mode;
            const mins = state.timerSettings[mode] || 25;
            timerState.totalSeconds = mins * 60;
            timerState.remainingSeconds = mins * 60;

            document.querySelectorAll('.timer-mode-btn').forEach(btn => {
                if (btn.dataset.mode === mode) {
                    btn.className = 'timer-mode-btn px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm transition';
                } else {
                    btn.className = 'timer-mode-btn px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
                }
            });

            const modeLabels = {
                focus: 'Deep Focus',
                shortBreak: 'Short Break',
                longBreak: 'Long Break'
            };
            document.getElementById('timerModeBadge').textContent = modeLabels[mode];
            updateTimerDisplayUI();
        }

        function toggleTimer() {
            if (timerState.isRunning) {
                clearInterval(timerState.intervalId);
                timerState.isRunning = false;
                updateTimerDisplayUI();
            } else {
                timerState.isRunning = true;
                updateTimerDisplayUI();
                timerState.intervalId = setInterval(() => {
                    if (timerState.remainingSeconds > 0) {
                        timerState.remainingSeconds--;
                        updateTimerDisplayUI();
                    } else {
                        handleTimerComplete();
                    }
                }, 1000);
            }
        }

        function resetTimer() {
            clearInterval(timerState.intervalId);
            timerState.isRunning = false;
            const mins = state.timerSettings[timerState.mode] || 25;
            timerState.totalSeconds = mins * 60;
            timerState.remainingSeconds = mins * 60;
            updateTimerDisplayUI();
        }

        function completeSessionEarly() {
            const elapsedSecs = timerState.totalSeconds - timerState.remainingSeconds;
            const elapsedMins = Math.max(1, Math.round(elapsedSecs / 60));
            if (timerState.mode === 'focus') {
                logStudyMinutes(elapsedMins);
                showToast(`Logged ${elapsedMins} focus minutes!`, 'success');
            } else {
                showToast('Break finished! Ready to focus.', 'info');
            }
            resetTimer();
        }

        function handleTimerComplete() {
            clearInterval(timerState.intervalId);
            timerState.isRunning = false;
            playGentleChime();

            if (timerState.mode === 'focus') {
                const completedMins = state.timerSettings.focus;
                logStudyMinutes(completedMins);
                timerState.sessionsCompletedToday++;
                showToast(`Great work! ${completedMins} focus minutes logged.`, 'success');
                setTimerMode('shortBreak');
            } else {
                showToast('Break over! Ready for your next focus block.', 'info');
                setTimerMode('focus');
            }
        }

        function logStudyMinutes(minutes) {
            const taskId = document.getElementById('focusTaskSelect').value;
            let taskTitle = 'General Study Session';
            let subjectId = state.subjects[0]?.id || 'sub-1';

            if (taskId) {
                const task = state.tasks.find(t => t.id === taskId);
                if (task) {
                    task.loggedMinutes = (task.loggedMinutes || 0) + minutes;
                    taskTitle = task.title;
                    subjectId = task.subjectId;
                }
            }

            state.studyLogs.unshift({
                id: 'log-' + Date.now(),
                taskId: taskId || null,
                taskTitle,
                subjectId,
                minutes,
                timestamp: new Date().toISOString()
            });

            saveState();
            refreshAllViews();
        }

        function startFocusWithTask(taskId) {
            switchTab('focus');
            setTimerMode('focus');
            const select = document.getElementById('focusTaskSelect');
            select.value = taskId;
            updateTimerDisplayUI();
            showToast('Task linked to Pomodoro Timer!', 'info');
        }

        function saveTimerSettings() {
            const focus = Math.max(1, Math.min(120, parseInt(document.getElementById('customFocusMins').value, 10) || 25));
            const shortBreak = Math.max(1, Math.min(30, parseInt(document.getElementById('customShortMins').value, 10) || 5));
            const longBreak = Math.max(5, Math.min(60, parseInt(document.getElementById('customLongMins').value, 10) || 15));

            state.timerSettings = { focus, shortBreak, longBreak };
            saveState();
            setTimerMode(timerState.mode);
            showToast('Custom timer durations saved!', 'success');
        }

        function updateTimerDisplayUI() {
            const mins = Math.floor(timerState.remainingSeconds / 60);
            const secs = timerState.remainingSeconds % 60;
            const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

            document.getElementById('timerDisplay').textContent = formatted;
            document.getElementById('miniTimerDisplay').textContent = formatted;
            document.getElementById('timerSessionCount').textContent = `Session #${timerState.sessionsCompletedToday} Today`;

            // Update SVG circle ring
            const circumference = 339.292;
            const ratio = timerState.totalSeconds > 0 ? timerState.remainingSeconds / timerState.totalSeconds : 1;
            const offset = circumference * (1 - ratio);
            document.getElementById('timerProgressRing').style.strokeDashoffset = offset;

            // Update Start/Pause button & sidebar mini status
            const btn = document.getElementById('timerStartPauseBtn');
            const miniStatus = document.getElementById('miniTimerStatus');
            const sidebarDot = document.getElementById('sidebarTimerIndicator');
            const select = document.getElementById('focusTaskSelect');
            const selectedText = select.options[select.selectedIndex]?.text || 'General Study Session';

            document.getElementById('miniTimerTask').textContent = selectedText;

            if (timerState.isRunning) {
                btn.innerHTML = `<i class="fa-solid fa-pause"></i><span>Pause Timer</span>`;
                miniStatus.textContent = 'Active';
                sidebarDot.classList.remove('hidden');
            } else {
                btn.innerHTML = `<i class="fa-solid fa-play"></i><span>${timerState.remainingSeconds < timerState.totalSeconds ? 'Resume' : 'Start'}</span>`;
                miniStatus.textContent = 'Ready';
                sidebarDot.classList.add('hidden');
            }
        }

        function renderFocusLogs() {
            const container = document.getElementById('focusLogsList');
            const totalMins = state.studyLogs.reduce((sum, l) => sum + (Number(l.minutes) || 0), 0);
            document.getElementById('totalLoggedBadge').textContent = `${totalMins} mins total`;

            if (state.studyLogs.length === 0) {
                container.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400 text-center py-6">No focus sessions logged yet. Start the timer to record your study time!</p>`;
                return;
            }

            container.innerHTML = state.studyLogs.slice(0, 12).map(log => {
                const subj = getSubjectById(log.subjectId);
                const dateObj = new Date(log.timestamp);
                const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                return `
                    <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50">
                        <div class="min-w-0">
                            <p class="text-xs font-bold truncate">${escapeHtml(log.taskTitle)}</p>
                            <div class="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                <span class="font-semibold" style="color: ${subj.color}">${escapeHtml(subj.name)}</span>
                                <span>•</span>
                                <span>${timeStr}</span>
                            </div>
                        </div>
                        <span class="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 text-xs font-bold shrink-0">
                            +${log.minutes}m
                        </span>
                    </div>`;
            }).join('');
        }

        // Web Audio API subtle notification chime (no external URLs)
        function playGentleChime() {
            try {
                const ctx = new (window.AudioContext || window.webkitAudioContext)();
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
                osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.35); // A5
                gain.gain.setValueAtTime(0.15, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(ctx.currentTime + 0.8);
            } catch (e) {
                // Audio context blocked or unsupported
            }
        }

        // ==================== 5. SUBJECT PROGRESS & ANALYTICS ====================
        function updateWeeklyGoal() {
            const val = Math.max(1, Math.min(100, parseFloat(document.getElementById('weeklyGoalInput').value) || 15));
            state.weeklyGoalHours = val;
            saveState();
            refreshAllViews();
            showToast(`Weekly goal updated to ${val} hours!`, 'success');
        }

        function renderAnalyticsView() {
            const totalMins = state.studyLogs.reduce((sum, l) => sum + (Number(l.minutes) || 0), 0);
            const loggedHours = totalMins / 60;
            const goalHours = state.weeklyGoalHours || 15;
            const pct = Math.min(100, Math.round((loggedHours / goalHours) * 100));

            document.getElementById('analyticsLoggedHours').textContent = loggedHours.toFixed(1);
            document.getElementById('analyticsGoalHours').textContent = goalHours;
            document.getElementById('analyticsGoalPercent').textContent = `${pct}%`;
            document.getElementById('analyticsGoalProgressBar').style.width = `${pct}%`;

            const remaining = Math.max(0, goalHours - loggedHours).toFixed(1);
            document.getElementById('analyticsGoalMessage').textContent = pct >= 100
                ? 'Congratulations! You have achieved your weekly study target.'
                : `You are ${remaining} hours away from reaching your weekly study goal. Keep going!`;

            // Study Time Per Subject
            const timeChartEl = document.getElementById('subjectTimeChart');
            const maxMins = Math.max(60, ...state.subjects.map(s =>
                state.studyLogs.filter(l => l.subjectId === s.id).reduce((sum, l) => sum + l.minutes, 0)
            ));

            timeChartEl.innerHTML = state.subjects.map(subj => {
                const subMins = state.studyLogs.filter(l => l.subjectId === subj.id).reduce((sum, l) => sum + l.minutes, 0);
                const barWidth = Math.round((subMins / maxMins) * 100);
                return `
                    <div>
                        <div class="flex justify-between text-xs font-semibold mb-1.5">
                            <span class="flex items-center gap-2">
                                <span class="w-3 h-3 rounded-full" style="background-color: ${subj.color}"></span>
                                ${escapeHtml(subj.name)}
                            </span>
                            <span>${(subMins / 60).toFixed(1)} hrs (${subMins}m)</span>
                        </div>
                        <div class="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-500" style="width: ${barWidth}%; background-color: ${subj.color}"></div>
                        </div>
                    </div>`;
            }).join('');

            // Task Completion Per Subject
            const taskChartEl = document.getElementById('subjectTaskChart');
            taskChartEl.innerHTML = state.subjects.map(subj => {
                const subTasks = state.tasks.filter(t => t.subjectId === subj.id);
                const subDone = subTasks.filter(t => t.completed).length;
                const compPct = subTasks.length > 0 ? Math.round((subDone / subTasks.length) * 100) : 0;
                return `
                    <div>
                        <div class="flex justify-between text-xs font-semibold mb-1.5">
                            <span class="flex items-center gap-2">
                                <span class="w-3 h-3 rounded-full" style="background-color: ${subj.color}"></span>
                                ${escapeHtml(subj.name)}
                            </span>
                            <span>${subDone} of ${subTasks.length} completed (${compPct}%)</span>
                        </div>
                        <div class="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div class="h-full rounded-full transition-all duration-500" style="width: ${compPct}%; background-color: ${subj.color}"></div>
                        </div>
                    </div>`;
            }).join('');

            // Workload by Task Type
            const types = [
                { name: 'Assignment', icon: 'fa-file-pen', color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/50' },
                { name: 'Exam Prep', icon: 'fa-brain', color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/50' },
                { name: 'Reading', icon: 'fa-book-open', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/50' },
                { name: 'Project', icon: 'fa-laptop-code', color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/50' }
            ];

            document.getElementById('taskTypeGrid').innerHTML = types.map(tp => {
                const matching = state.tasks.filter(t => t.type === tp.name);
                const mins = matching.reduce((sum, t) => sum + (t.duration || 0), 0);
                return `
                    <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                        <div class="w-9 h-9 rounded-xl ${tp.color} flex items-center justify-center mb-3">
                            <i class="fa-solid ${tp.icon}"></i>
                        </div>
                        <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">${tp.name}</p>
                        <p class="text-xl font-extrabold mt-0.5">${matching.length} <span class="text-xs font-normal text-slate-400">tasks</span></p>
                        <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1">${(mins / 60).toFixed(1)}h est. workload</p>
                    </div>`;
            }).join('');
        }

        // ==================== EVENT LISTENERS & MODALS ====================
        function setupEventListeners() {
            // Navigation
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.addEventListener('click', () => switchTab(btn.dataset.tab));
            });

            // Mobile menu
            document.getElementById('mobileMenuBtn').addEventListener('click', openMobileSidebar);
            document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
            document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

            // Theme toggles
            document.getElementById('desktopThemeToggle').addEventListener('click', toggleTheme);
            document.getElementById('mobileThemeToggle').addEventListener('click', toggleTheme);

            // Add Subject Form
            document.getElementById('addSubjectForm').addEventListener('submit', (e) => {
                e.preventDefault();
                const nameInput = document.getElementById('newSubjectName');
                const colorInput = document.getElementById('newSubjectColor');
                const name = nameInput.value.trim();
                if (!name) return;

                state.subjects.push({
                    id: 'sub-' + Date.now(),
                    name,
                    color: colorInput.value
                });
                nameInput.value = '';
                saveState();
                refreshAllViews();
                showToast(`Added course "${name}"`, 'success');
            });

            // Task Form Submit (Add / Edit)
            document.getElementById('taskForm').addEventListener('submit', (e) => {
                e.preventDefault();
                const id = document.getElementById('taskIdInput').value;
                const taskData = {
                    title: document.getElementById('taskTitleInput').value.trim(),
                    subjectId: document.getElementById('taskSubjectInput').value,
                    type: document.getElementById('taskTypeInput').value,
                    priority: document.getElementById('taskPriorityInput').value,
                    dueDate: document.getElementById('taskDueDateInput').value,
                    duration: parseInt(document.getElementById('taskDurationInput').value, 10) || 45,
                    notes: document.getElementById('taskNotesInput').value.trim()
                };

                if (id) {
                    const idx = state.tasks.findIndex(t => t.id === id);
                    if (idx !== -1) {
                        state.tasks[idx] = { ...state.tasks[idx], ...taskData };
                    }
                    showToast('Study task updated!', 'success');
                } else {
                    state.tasks.unshift({
                        id: 'task-' + Date.now(),
                        ...taskData,
                        loggedMinutes: 0,
                        completed: false
                    });
                    showToast('New study task added!', 'success');
                }

                saveState();
                closeTaskModal();
                generateSmartSchedule(false);
                refreshAllViews();
            });

            // Task Filters & Sorting
            document.querySelectorAll('.status-filter-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    taskFilters.status = btn.dataset.status;
                    document.querySelectorAll('.status-filter-btn').forEach(b => {
                        if (b.dataset.status === taskFilters.status) {
                            b.className = 'status-filter-btn px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-white transition';
                        } else {
                            b.className = 'status-filter-btn px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
                        }
                    });
                    renderTasksView();
                });
            });

            document.getElementById('taskSearchInput').addEventListener('input', (e) => {
                taskFilters.search = e.target.value;
                renderTasksView();
            });

            document.getElementById('filterSubjectSelect').addEventListener('change', (e) => {
                taskFilters.subject = e.target.value;
                renderTasksView();
            });

            document.getElementById('filterPrioritySelect').addEventListener('change', (e) => {
                taskFilters.priority = e.target.value;
                renderTasksView();
            });

            document.getElementById('sortTasksSelect').addEventListener('change', (e) => {
                taskFilters.sortBy = e.target.value;
                renderTasksView();
            });

            // Timer Mode Buttons
            document.querySelectorAll('.timer-mode-btn').forEach(btn => {
                btn.addEventListener('click', () => setTimerMode(btn.dataset.mode));
            });

            document.getElementById('focusTaskSelect').addEventListener('change', updateTimerDisplayUI);

            // Demo Data & Reset Buttons
            document.getElementById('loadSampleBtn').addEventListener('click', () => {
                openConfirmModal('Restore Demo Data?', 'This will replace current tasks and logs with pre-loaded student sample data.', () => {
                    const currentTheme = state.theme;
                    state = getDefaultState();
                    state.theme = currentTheme;
                    saveState();
                    syncSettingsInputs();
                    generateSmartSchedule(false);
                    refreshAllViews();
                    showToast('Demo student data restored!', 'success');
                });
            });

            document.getElementById('clearAllDataBtn').addEventListener('click', () => {
                openConfirmModal('Clear All Planner Data?', 'This will delete all tasks, study logs, and custom schedules.', () => {
                    state.tasks = [];
                    state.studyLogs = [];
                    state.generatedSchedule = [];
                    saveState();
                    refreshAllViews();
                    showToast('All tasks and logs cleared.', 'info');
                });
            });
        }

        // Custom Confirmation Modal
        function openConfirmModal(title, message, onConfirm) {
            const modal = document.getElementById('confirmModal');
            document.getElementById('confirmModalTitle').textContent = title;
            document.getElementById('confirmModalMessage').textContent = message;

            const cancelBtn = document.getElementById('confirmCancelBtn');
            const proceedBtn = document.getElementById('confirmProceedBtn');

            const cleanup = () => {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                cancelBtn.onclick = null;
                proceedBtn.onclick = null;
            };

            cancelBtn.onclick = cleanup;
            proceedBtn.onclick = () => {
                cleanup();
                onConfirm();
            };

            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }

        // Toast Notification System
        function showToast(message, type = 'info') {
            const container = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            const styles = {
                success: 'bg-slate-900 dark:bg-slate-800 text-white border-emerald-500',
                error: 'bg-rose-600 text-white border-rose-400',
                info: 'bg-slate-900 dark:bg-slate-800 text-white border-brand-500'
            };
            const icons = {
                success: 'fa-circle-check text-emerald-400',
                error: 'fa-circle-exclamation text-white',
                info: 'fa-circle-info text-brand-400'
            };

            toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border-l-4 text-xs font-semibold transition-all duration-300 transform translate-y-2 opacity-0 ${styles[type] || styles.info}`;
            toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info} text-sm"></i><span>${escapeHtml(message)}</span>`;

            container.appendChild(toast);
            requestAnimationFrame(() => {
                toast.classList.remove('translate-y-2', 'opacity-0');
            });

            setTimeout(() => {
                toast.classList.add('opacity-0', 'translate-y-2');
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }

        // XSS Sanitizer
        function escapeHtml(str) {
            if (typeof str !== 'string') return '';
            return str
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }
