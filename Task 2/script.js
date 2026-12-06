/* ==========================================================================
   LEVELUP — Your Productivity Adventure
   Core Application Logic (ES6+ Vanilla JavaScript + localStorage)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "levelup_app_state_v1";

  const XP_BY_PRIORITY = {
    Low: 10,
    Medium: 20,
    High: 30,
  };

  const PRIORITY_WEIGHT = {
    High: 3,
    Medium: 2,
    Low: 1,
  };

  const CATEGORIES = ["Work", "Personal", "Study", "Health", "Other"];

  const MOTIVATIONS = [
    "Small consistent quests build legendary momentum.",
    "Every completed task is XP banked toward mastery.",
    "Focus on the next quest—your future self will thank you.",
    "Discipline turns daily goals into epic achievements.",
    "One high-priority win early sets the tone for the whole day.",
    "Consistency beats intensity. Keep your streak alive!",
    "Turn ordinary routines into your productivity adventure.",
  ];

  const LEVELS = [
    { level: 1, title: "Beginner", xpRequired: 0 },
    { level: 2, title: "Explorer", xpRequired: 50 },
    { level: 3, title: "Achiever", xpRequired: 120 },
    { level: 4, title: "Productivity Pro", xpRequired: 220 },
    { level: 5, title: "Productivity Master", xpRequired: 350 },
    { level: 6, title: "Productivity Legend", xpRequired: 520 },
    { level: 7, title: "Productivity Champion", xpRequired: 730 },
    { level: 8, title: "Productivity Hero", xpRequired: 980 },
    { level: 9, title: "Productivity Expert", xpRequired: 1280 },
    { level: 10, title: "Ultimate Legend", xpRequired: 1650 },
  ];

  const ADVENTURE_STAGES = [
    {
      level: 1,
      name: "Starting Village",
      xpRequired: 0,
      icon: "🏡",
      reward: "Traveler's Compass",
      description:
        "Every great adventure starts here. Organize your first quests and take your first confident step forward.",
    },
    {
      level: 2,
      name: "Forest of Focus",
      xpRequired: 50,
      icon: "🌲",
      reward: "Emerald Leaf Crest",
      description:
        "Navigate past distractions beneath ancient emerald canopies where deep concentration flourishes.",
    },
    {
      level: 3,
      name: "Mountain of Discipline",
      xpRequired: 120,
      icon: "⛰️",
      reward: "Summit Climber Banner",
      description:
        "Steep paths test your resolve. Steady daily habits carry you above the clouds.",
    },
    {
      level: 4,
      name: "Crystal Valley",
      xpRequired: 220,
      icon: "💎",
      reward: "Clarity Prism",
      description:
        "A luminous valley where priorities shine crystal clear and wasted effort melts away.",
    },
    {
      level: 5,
      name: "Castle of Consistency",
      xpRequired: 350,
      icon: "🏰",
      reward: "Iron Will Shield",
      description:
        "Fortress walls built brick by brick through reliable daily action and unbroken streaks.",
    },
    {
      level: 6,
      name: "Productivity Kingdom",
      xpRequired: 520,
      icon: "👑",
      reward: "Royal Crown of Flow",
      description:
        "Rule over your schedule with confidence as projects and deadlines align seamlessly.",
    },
    {
      level: 7,
      name: "Legendary Summit",
      xpRequired: 730,
      icon: "🔥",
      reward: "Phoenix Feather Relic",
      description:
        "Stand atop the legendary peak reserved for champions who turn ambitious goals into reality.",
    },
    {
      level: 8,
      name: "Starlight Citadel",
      xpRequired: 980,
      icon: "✨",
      reward: "Astral Astrolabe",
      description:
        "A high-altitude sanctuary illuminated by mastery, foresight, and relentless momentum.",
    },
    {
      level: 9,
      name: "Horizon Sanctuary",
      xpRequired: 1280,
      icon: "🌅",
      reward: "Grandmaster Tome",
      description:
        "Where productivity becomes effortless art and long-term visions take shape.",
    },
    {
      level: 10,
      name: "Eternal Pantheon",
      xpRequired: 1650,
      icon: "🏆",
      reward: "Ultimate Legend Aegis",
      description:
        "The pinnacle of the LEVELUP realm—proof of extraordinary dedication and achievement.",
    },
  ];

  const STREAK_MILESTONES = [
    { days: 3, title: "3-Day Spark", bonusXP: 25, reward: "Bronze Consistency Flame" },
    { days: 7, title: "7-Day Warrior", bonusXP: 50, reward: "Silver Weekly Crest" },
    { days: 14, title: "14-Day Unbroken", bonusXP: 100, reward: "Gold Fortnight Crown" },
    { days: 30, title: "30-Day Titan", bonusXP: 250, reward: "Diamond Eternal Flame" },
  ];

  const ACHIEVEMENTS_DEF = [
    {
      id: "first_step",
      name: "First Step",
      icon: "🚀",
      description: "Complete your very first task and begin your adventure.",
      conditionText: "Complete 1 task",
      target: 1,
      getProgress: (s) => s.lifetimeCompletedTasks,
    },
    {
      id: "getting_started",
      name: "Getting Started",
      icon: "⚡",
      description: "Build momentum by finishing five productive quests.",
      conditionText: "Complete 5 tasks",
      target: 5,
      getProgress: (s) => s.lifetimeCompletedTasks,
    },
    {
      id: "task_warrior",
      name: "Task Warrior",
      icon: "🛡️",
      description: "Conquer ten tasks and prove your commitment.",
      conditionText: "Complete 10 tasks",
      target: 10,
      getProgress: (s) => s.lifetimeCompletedTasks,
    },
    {
      id: "productivity_pro",
      name: "Productivity Pro",
      icon: "💼",
      description: "A true powerhouse—twenty-five completed tasks.",
      conditionText: "Complete 25 tasks",
      target: 25,
      getProgress: (s) => s.lifetimeCompletedTasks,
    },
    {
      id: "unstoppable",
      name: "Unstoppable",
      icon: "🌟",
      description: "Nothing stands in your way after fifty completed tasks.",
      conditionText: "Complete 50 tasks",
      target: 50,
      getProgress: (s) => s.lifetimeCompletedTasks,
    },
    {
      id: "early_bird",
      name: "Early Bird",
      icon: "🌅",
      description: "Finish a task ahead of schedule before its due date.",
      conditionText: "Complete a task before its due date",
      target: 1,
      getProgress: (s) => (s.earlyBirdUnlocked ? 1 : 0),
    },
    {
      id: "consistency_king",
      name: "Consistency King",
      icon: "🔥",
      description: "Complete at least one task for three consecutive days.",
      conditionText: "Maintain a 3-day streak",
      target: 3,
      getProgress: (s) => s.longestStreak,
    },
    {
      id: "perfect_day",
      name: "Perfect Day",
      icon: "🎯",
      description: "Clear every single task scheduled for today.",
      conditionText: "Complete all tasks due today",
      target: 1,
      getProgress: (s) => {
        const todayKey = getLocalDateKey();
        const todays = s.tasks.filter((t) => t.dueDate === todayKey);
        return todays.length > 0 && todays.every((t) => t.completed) ? 1 : 0;
      },
    },
    {
      id: "week_of_focus",
      name: "Week of Focus",
      icon: "📅",
      description: "Stay consistent across an entire seven-day streak.",
      conditionText: "Maintain a 7-day streak",
      target: 7,
      getProgress: (s) => s.longestStreak,
    },
    {
      id: "fortnight_legend",
      name: "Fortnight Legend",
      icon: "⚔️",
      description: "Two full weeks of daily productivity victories.",
      conditionText: "Maintain a 14-day streak",
      target: 14,
      getProgress: (s) => s.longestStreak,
    },
    {
      id: "monthly_master",
      name: "Monthly Master",
      icon: "👑",
      description: "An extraordinary 30-day unbroken streak of focus.",
      conditionText: "Maintain a 30-day streak",
      target: 30,
      getProgress: (s) => s.longestStreak,
    },
    {
      id: "xp_collector",
      name: "XP Collector",
      icon: "💎",
      description: "Amass 500 Experience Points across your quests.",
      conditionText: "Earn 500 Total XP",
      target: 500,
      getProgress: (s) => s.totalXP,
    },
  ];

  // -------------------- Application State --------------------
  function createDefaultPreferences() {
    return {
      theme: "light",
      userName: "Adventurer",
      dailyGoal: 5,
    };
  }

  function createDefaultState() {
    return {
      tasks: [],
      totalXP: 0,
      currentLevel: 1,
      lifetimeCreatedTasks: 0,
      lifetimeCompletedTasks: 0,
      earlyBirdUnlocked: false,
      achievements: {},
      activityDates: {},
      streakMilestonesClaimed: [],
      currentStreak: 0,
      longestStreak: 0,
      preferences: createDefaultPreferences(),
    };
  }

  let state = createDefaultState();

  const ui = {
    activePage: "dashboard",
    statusFilter: "all",
    searchQuery: "",
    categoryFilter: "all",
    priorityFilter: "all",
    sortBy: "dueDate",
    achFilter: "all",
    selectedStageLevel: 1,
    calendarMonthOffset: 0,
    confirmCallback: null,
    lastJustCompletedId: null,
  };

  // -------------------- Date & Utility Helpers --------------------
  function getLocalDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(key) {
    if (!key || typeof key !== "string") return null;
    const parts = key.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function addDaysToKey(key, delta) {
    const dt = parseDateKey(key);
    if (!dt) return getLocalDateKey();
    dt.setDate(dt.getDate() + delta);
    return getLocalDateKey(dt);
  }

  function formatDisplayDate(key) {
    const todayKey = getLocalDateKey();
    const tomorrowKey = addDaysToKey(todayKey, 1);
    const yesterdayKey = addDaysToKey(todayKey, -1);
    if (key === todayKey) return "Today";
    if (key === tomorrowKey) return "Tomorrow";
    if (key === yesterdayKey) return "Yesterday";
    const dt = parseDateKey(key);
    if (!dt) return key || "No date";
    return dt.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  // -------------------- Mandatory Core Functions --------------------

  /**
   * Persist entire application state to browser localStorage.
   */
  function saveToLocalStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("Failed to save state to localStorage:", err);
      showToast("Storage Warning", "Unable to save changes to localStorage.", "info");
    }
  }

  /**
   * Load application state from browser localStorage safely.
   * Handles empty, malformed, or partial data gracefully.
   */
  function loadFromLocalStorage() {
    const defaults = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        state = defaults;
        return;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        state = defaults;
        return;
      }

      const safeTasks = Array.isArray(parsed.tasks)
        ? parsed.tasks
            .filter((t) => t && typeof t === "object" && typeof t.title === "string")
            .map((t) => ({
              id: typeof t.id === "string" ? t.id : generateId(),
              title: t.title.trim().slice(0, 120) || "Untitled Task",
              description: typeof t.description === "string" ? t.description : "",
              category: CATEGORIES.includes(t.category) ? t.category : "Other",
              priority: XP_BY_PRIORITY[t.priority] ? t.priority : "Medium",
              dueDate: parseDateKey(t.dueDate) ? t.dueDate : getLocalDateKey(),
              estimatedTime: typeof t.estimatedTime === "string" ? t.estimatedTime : "",
              completed: Boolean(t.completed),
              xpAwarded: Boolean(t.xpAwarded),
              xpAmountAwarded: Number.isFinite(Number(t.xpAmountAwarded))
                ? Number(t.xpAmountAwarded)
                : 0,
              createdAt: typeof t.createdAt === "string" ? t.createdAt : new Date().toISOString(),
              completedAt: typeof t.completedAt === "string" ? t.completedAt : null,
            }))
        : [];

      const safePrefs =
        parsed.preferences && typeof parsed.preferences === "object"
          ? {
              theme: parsed.preferences.theme === "dark" ? "dark" : "light",
              userName:
                typeof parsed.preferences.userName === "string" &&
                parsed.preferences.userName.trim()
                  ? parsed.preferences.userName.trim().slice(0, 32)
                  : "Adventurer",
              dailyGoal:
                Number.isFinite(Number(parsed.preferences.dailyGoal)) &&
                Number(parsed.preferences.dailyGoal) >= 1
                  ? Math.min(50, Math.round(Number(parsed.preferences.dailyGoal)))
                  : 5,
            }
          : createDefaultPreferences();

      const totalXP = Math.max(0, Math.floor(Number(parsed.totalXP) || 0));
      const lifetimeCompletedTasks = Math.max(
        safeTasks.filter((t) => t.xpAwarded).length,
        Math.floor(Number(parsed.lifetimeCompletedTasks) || 0)
      );
      const lifetimeCreatedTasks = Math.max(
        safeTasks.length,
        Math.floor(Number(parsed.lifetimeCreatedTasks) || 0)
      );

      state = {
        tasks: safeTasks,
        totalXP,
        currentLevel: getLevelInfoForXP(totalXP).current.level,
        lifetimeCreatedTasks,
        lifetimeCompletedTasks,
        earlyBirdUnlocked: Boolean(parsed.earlyBirdUnlocked),
        achievements:
          parsed.achievements && typeof parsed.achievements === "object" && !Array.isArray(parsed.achievements)
            ? parsed.achievements
            : {},
        activityDates:
          parsed.activityDates && typeof parsed.activityDates === "object" && !Array.isArray(parsed.activityDates)
            ? parsed.activityDates
            : {},
        streakMilestonesClaimed: Array.isArray(parsed.streakMilestonesClaimed)
          ? parsed.streakMilestonesClaimed.filter((n) => Number.isFinite(Number(n))).map(Number)
          : [],
        currentStreak: Math.max(0, Math.floor(Number(parsed.currentStreak) || 0)),
        longestStreak: Math.max(0, Math.floor(Number(parsed.longestStreak) || 0)),
        preferences: safePrefs,
      };
    } catch (err) {
      console.warn("Invalid localStorage data detected, falling back to defaults:", err);
      state = defaults;
    }
  }

  /**
   * Calculate XP reward for a given task priority.
   */
  function calculateXP(priority) {
    return XP_BY_PRIORITY[priority] || XP_BY_PRIORITY.Medium;
  }

  function getLevelInfoForXP(xp) {
    let current = LEVELS[0];
    let next = LEVELS[1] || null;
    for (let i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].xpRequired) {
        current = LEVELS[i];
        next = LEVELS[i + 1] || null;
      }
    }
    const baseXP = current.xpRequired;
    const nextXP = next ? next.xpRequired : current.xpRequired;
    const progressPercent = next
      ? Math.min(100, Math.max(0, Math.round(((xp - baseXP) / (nextXP - baseXP)) * 100)))
      : 100;

    return {
      current,
      next,
      progressPercent,
      xpToNext: next ? Math.max(0, nextXP - xp) : 0,
    };
  }

  /**
   * Recalculate user level from totalXP and trigger celebration popup on level up.
   */
  function updateLevel(previousLevel = state.currentLevel, silent = false) {
    const info = getLevelInfoForXP(state.totalXP);
    state.currentLevel = info.current.level;

    if (!silent && info.current.level > previousLevel) {
      const prevObj = LEVELS.find((l) => l.level === previousLevel) || LEVELS[0];
      const stage = ADVENTURE_STAGES.find((s) => s.level === info.current.level);
      ui.selectedStageLevel = info.current.level;
      showLevelUpCelebration(prevObj, info.current, stage);
    }

    return info;
  }

  /**
   * Calculate consecutive daily streak accurately using local calendar dates.
   * Also awards one-time streak milestone rewards (3, 7, 14, 30 days).
   */
  function updateStreak(silent = false) {
    const todayKey = getLocalDateKey();
    const yesterdayKey = addDaysToKey(todayKey, -1);

    const hasActivity = (key) => {
      const entry = state.activityDates[key];
      return Boolean(entry && entry.completedCount > 0);
    };

    let streak = 0;
    let cursor = null;

    if (hasActivity(todayKey)) {
      cursor = todayKey;
    } else if (hasActivity(yesterdayKey)) {
      cursor = yesterdayKey;
    }

    while (cursor && hasActivity(cursor)) {
      streak += 1;
      cursor = addDaysToKey(cursor, -1);
    }

    state.currentStreak = streak;
    if (streak > state.longestStreak) {
      state.longestStreak = streak;
    }

    // Check streak milestone rewards (3, 7, 14, 30 days)
    if (!silent) {
      for (const milestone of STREAK_MILESTONES) {
        if (
          state.longestStreak >= milestone.days &&
          !state.streakMilestonesClaimed.includes(milestone.days)
        ) {
          state.streakMilestonesClaimed.push(milestone.days);
          const prevLv = state.currentLevel;
          state.totalXP += milestone.bonusXP;
          showToast(
            `🔥 ${milestone.days}-Day Streak Reward!`,
            `Unlocked "${milestone.reward}" (+${milestone.bonusXP} Bonus XP)`,
            "achievement"
          );
          launchConfetti(45);
          updateLevel(prevLv, false);
        }
      }
    }
  }

  /**
   * Evaluate all achievement conditions and unlock newly earned badges.
   */
  function checkAchievements(silent = false) {
    let unlockedNow = [];
    for (const ach of ACHIEVEMENTS_DEF) {
      if (state.achievements[ach.id]) continue;
      const progress = ach.getProgress(state);
      if (progress >= ach.target) {
        state.achievements[ach.id] = new Date().toISOString();
        unlockedNow.push(ach);
      }
    }

    if (!silent && unlockedNow.length > 0) {
      launchConfetti(55);
      unlockedNow.forEach((ach) => {
        showToast(
          `🏆 Achievement Unlocked: ${ach.name}`,
          ach.description,
          "achievement"
        );
      });
    }
  }

  /**
   * Render filtered and sorted task cards on the My Tasks page.
   */
  function renderTasks() {
    const container = document.getElementById("taskListContainer");
    const summaryEl = document.getElementById("tasksResultSummary");
    const resetBtn = document.getElementById("resetFiltersBtn");
    if (!container) return;

    const todayKey = getLocalDateKey();
    const query = ui.searchQuery.trim().toLowerCase();

    let filtered = state.tasks.filter((task) => {
      // Status tab
      if (ui.statusFilter === "active" && task.completed) return false;
      if (ui.statusFilter === "completed" && !task.completed) return false;
      if (ui.statusFilter === "today" && task.dueDate !== todayKey) return false;
      if (ui.statusFilter === "upcoming" && (task.completed || task.dueDate <= todayKey)) return false;
      if (ui.statusFilter === "overdue" && (task.completed || task.dueDate >= todayKey)) return false;

      // Search by task title
      if (query && !task.title.toLowerCase().includes(query)) return false;

      // Category filter
      if (ui.categoryFilter !== "all" && task.category !== ui.categoryFilter) return false;

      // Priority filter
      if (ui.priorityFilter !== "all" && task.priority !== ui.priorityFilter) return false;

      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      if (ui.sortBy === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (ui.sortBy === "priority") {
        const diff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
        if (diff !== 0) return diff;
        return a.dueDate.localeCompare(b.dueDate);
      }
      // Default: dueDate ascending, incomplete first
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const dateDiff = a.dueDate.localeCompare(b.dueDate);
      if (dateDiff !== 0) return dateDiff;
      return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
    });

    const hasFilters =
      ui.statusFilter !== "all" ||
      query !== "" ||
      ui.categoryFilter !== "all" ||
      ui.priorityFilter !== "all";
    resetBtn.classList.toggle("hidden", !hasFilters);

    summaryEl.textContent = `Showing ${filtered.length} of ${state.tasks.length} task${
      state.tasks.length === 1 ? "" : "s"
    }`;

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🧭</div>
          <h3>${state.tasks.length === 0 ? "No quests yet!" : "No matching tasks found"}</h3>
          <p>${
            state.tasks.length === 0
              ? "Create your first task to start earning XP and climbing the Adventure Map."
              : "Try adjusting your search or filter settings."
          }</p>
          <button class="btn btn-primary" type="button" id="emptyCreateTaskBtn">+ Create Task</button>
        </div>
      `;
      const emptyBtn = document.getElementById("emptyCreateTaskBtn");
      if (emptyBtn) {
        emptyBtn.addEventListener("click", () => openTaskModal());
      }
      return;
    }

    container.innerHTML = filtered
      .map((task) => {
        const xpVal = calculateXP(task.priority);
        const isOverdue = !task.completed && task.dueDate < todayKey;
        const isToday = task.dueDate === todayKey;
        const dateBadgeClass = isOverdue ? "badge-overdue" : isToday ? "badge-today" : "badge-date";
        const dateLabel = isOverdue
          ? `Overdue • ${formatDisplayDate(task.dueDate)}`
          : formatDisplayDate(task.dueDate);
        const justClass = ui.lastJustCompletedId === task.id ? "just-completed" : "";

        return `
          <article class="task-card ${task.completed ? "completed" : ""} ${justClass}" data-task-id="${escapeHtml(task.id)}">
            <div class="task-card-main">
              <button
                class="task-check-btn ${task.completed ? "checked" : ""}"
                type="button"
                data-action="toggle"
                data-id="${escapeHtml(task.id)}"
                aria-label="${task.completed ? "Reopen task" : "Complete task"}"
                title="${task.completed ? "Mark incomplete (reopen)" : `Complete for +${xpVal} XP`}"
              >
                <svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg>
              </button>

              <div class="task-content">
                <div class="task-title-row">
                  <h3 class="task-title">${escapeHtml(task.title)}</h3>
                  ${
                    task.completed
                      ? `<span class="badge badge-completed-pill">✓ Completed</span>`
                      : ""
                  }
                  ${
                    task.xpAwarded
                      ? `<span class="badge badge-xp-claimed" title="XP already awarded for this task">XP Claimed (+${task.xpAmountAwarded || xpVal})</span>`
                      : ""
                  }
                </div>
                ${
                  task.description
                    ? `<p class="task-desc">${escapeHtml(task.description)}</p>`
                    : ""
                }
                <div class="task-badges">
                  <span class="badge badge-cat-${escapeHtml(task.category)}">${escapeHtml(task.category)}</span>
                  <span class="badge badge-prio-${escapeHtml(task.priority)}">${escapeHtml(task.priority)} • +${xpVal} XP</span>
                  <span class="badge ${dateBadgeClass}">📅 ${escapeHtml(dateLabel)}</span>
                  ${
                    task.estimatedTime
                      ? `<span class="badge badge-date">⏱️ ${escapeHtml(task.estimatedTime)}</span>`
                      : ""
                  }
                </div>
              </div>
            </div>

            <div class="task-actions">
              <button class="icon-btn" type="button" data-action="edit" data-id="${escapeHtml(task.id)}" title="Edit task" aria-label="Edit task">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="icon-btn" type="button" data-action="delete" data-id="${escapeHtml(task.id)}" title="Delete task" aria-label="Delete task">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    ui.lastJustCompletedId = null;
  }

  /**
   * Update Dashboard widgets, sidebar profile, daily progress ring, and focus list.
   */
  function updateDashboard() {
    const todayKey = getLocalDateKey();
    const totalTasks = state.tasks.length;
    const completedTasks = state.tasks.filter((t) => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    const todaysTasks = state.tasks.filter((t) => t.dueDate === todayKey);
    const todaysCompleted = todaysTasks.filter((t) => t.completed).length;

    const dailyPercent =
      todaysTasks.length > 0 ? Math.round((todaysCompleted / todaysTasks.length) * 100) : 0;

    const levelInfo = getLevelInfoForXP(state.totalXP);
    const currentStage = getCurrentAdventureStage();

    // Formatted current date & daily motivational quote
    const now = new Date();
    document.getElementById("dashDate").textContent = now.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const motivationIdx = now.getDate() % MOTIVATIONS.length;
    document.getElementById("dashMotivation").textContent = MOTIVATIONS[motivationIdx];

    // Level & XP Panel
    document.getElementById("dashLevelBadge").textContent = `Level ${levelInfo.current.level}`;
    document.getElementById("dashLevelTitle").textContent = levelInfo.current.title;
    document.getElementById("dashCurrentXp").textContent = `${state.totalXP} XP`;
    document.getElementById("dashNextLevelXp").textContent = levelInfo.next
      ? `/ ${levelInfo.next.xpRequired} XP`
      : "• Max Level!";
    document.getElementById("dashXpBar").style.width = `${levelInfo.progressPercent}%`;
    document.getElementById("dashXpHint").textContent = levelInfo.next
      ? `${levelInfo.xpToNext} XP needed to reach Level ${levelInfo.next.level} — ${levelInfo.next.title}`
      : "Maximum rank reached! You are an Ultimate Legend.";
    document.getElementById("dashWorldBadge").textContent = `Stage ${currentStage.level}: ${currentStage.name}`;

    // Daily Progress Ring (circumference = 2 * pi * 56 ≈ 351.86)
    const circumference = 351.86;
    const offset = circumference - (dailyPercent / 100) * circumference;
    const ringEl = document.getElementById("dailyRingCircle");
    if (ringEl) {
      ringEl.style.strokeDashoffset = String(offset);
    }
    document.getElementById("dailyProgressPercent").textContent = `${dailyPercent}%`;
    document.getElementById("dailyProgressTitle").textContent = `Your daily progress: ${dailyPercent}%`;
    document.getElementById("dailyProgressDetail").textContent =
      todaysTasks.length > 0
        ? `${todaysCompleted} of ${todaysTasks.length} tasks due today completed`
        : "No tasks scheduled for today yet — add one to start!";
    document.getElementById("dailyHorizontalBar").style.width = `${dailyPercent}%`;

    // 6 Stat Cards
    document.getElementById("statTotalTasks").textContent = String(totalTasks);
    document.getElementById("statCompletedTasks").textContent = String(completedTasks);
    document.getElementById("statPendingTasks").textContent = String(pendingTasks);
    document.getElementById("statTodayTasks").textContent = String(todaysTasks.length);
    document.getElementById("statCurrentStreak").textContent = `${state.currentStreak} day${
      state.currentStreak === 1 ? "" : "s"
    }`;
    document.getElementById("statTotalXp").textContent = `${state.totalXP} XP`;

    // Sidebar & Topbar Sync
    document.getElementById("sidebarAvatar").textContent = `L${levelInfo.current.level}`;
    document.getElementById("sidebarUserName").textContent = state.preferences.userName;
    document.getElementById("sidebarLevelTitle").textContent = `Lv. ${levelInfo.current.level} • ${levelInfo.current.title}`;
    document.getElementById("sidebarXpText").textContent = `${state.totalXP} XP`;
    document.getElementById("sidebarNextXpText").textContent = levelInfo.next
      ? `Next: ${levelInfo.next.xpRequired} XP`
      : "Max Rank";
    document.getElementById("sidebarXpBar").style.width = `${levelInfo.progressPercent}%`;
    document.getElementById("sidebarCurrentWorld").innerHTML = `
      <span class="world-dot"></span>
      <span>Stage ${currentStage.level}: ${escapeHtml(currentStage.name)}</span>
    `;
    document.getElementById("navPendingCount").textContent = String(pendingTasks);
    document.getElementById("navAchievementCount").textContent = `${
      Object.keys(state.achievements).length
    }/${ACHIEVEMENTS_DEF.length}`;
    document.getElementById("topbarStreakCount").textContent = `${state.currentStreak}d`;

    // Dashboard Focus Quests (pending tasks sorted by due date + priority)
    const focusContainer = document.getElementById("dashboardFocusList");
    const focusTasks = state.tasks
      .filter((t) => !t.completed)
      .sort((a, b) => {
        const d = a.dueDate.localeCompare(b.dueDate);
        if (d !== 0) return d;
        return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
      })
      .slice(0, 4);

    if (focusTasks.length === 0) {
      focusContainer.innerHTML = `
        <div class="empty-state" style="padding: 24px 16px;">
          <p style="margin-bottom: 12px;">All clear! No pending quests right now.</p>
          <button class="btn btn-primary btn-sm" type="button" id="dashEmptyAddBtn">+ Add New Quest</button>
        </div>
      `;
      const btn = document.getElementById("dashEmptyAddBtn");
      if (btn) btn.addEventListener("click", () => openTaskModal());
    } else {
      focusContainer.innerHTML = focusTasks
        .map((t) => {
          const xp = calculateXP(t.priority);
          return `
            <div class="focus-item">
              <div class="focus-item-left">
                <button class="task-check-btn" type="button" data-focus-toggle="${escapeHtml(t.id)}" aria-label="Complete ${escapeHtml(t.title)}">
                  <svg viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12"/></svg>
                </button>
                <div style="min-width: 0;">
                  <div class="focus-item-title">${escapeHtml(t.title)}</div>
                  <div class="focus-item-meta">${escapeHtml(t.category)} • ${escapeHtml(formatDisplayDate(t.dueDate))}</div>
                </div>
              </div>
              <span class="badge badge-prio-${escapeHtml(t.priority)}">+${xp} XP</span>
            </div>
          `;
        })
        .join("");
    }
  }

  // -------------------- Adventure Map Rendering --------------------
  function getCurrentAdventureStage() {
    let stage = ADVENTURE_STAGES[0];
    for (const s of ADVENTURE_STAGES) {
      if (state.totalXP >= s.xpRequired) {
        stage = s;
      }
    }
    return stage;
  }

  function renderAdventureMap() {
    const container = document.getElementById("adventureMapContainer");
    if (!container) return;

    const currentStage = getCurrentAdventureStage();
    const unlockedCount = ADVENTURE_STAGES.filter((s) => state.totalXP >= s.xpRequired).length;
    const progressPct = Math.round((unlockedCount / ADVENTURE_STAGES.length) * 100);

    document.getElementById("mapCurrentStageName").textContent = currentStage.name;
    document.getElementById("mapUnlockedRatio").textContent = `${unlockedCount} / ${ADVENTURE_STAGES.length}`;
    document.getElementById("mapTotalXp").textContent = `${state.totalXP} XP`;
    document.getElementById("mapProgressPercent").textContent = `${progressPct}%`;
    document.getElementById("mapGlobalProgressBar").style.width = `${progressPct}%`;

    const alignments = ["align-left", "align-center", "align-right", "align-center"];

    container.innerHTML = ADVENTURE_STAGES.map((stage, idx) => {
      const isUnlocked = state.totalXP >= stage.xpRequired;
      const isCurrent = stage.level === currentStage.level;
      const statusClass = isCurrent ? "current" : isUnlocked ? "unlocked" : "locked";
      const statusLabel = isCurrent ? "Current Stage" : isUnlocked ? "Unlocked" : "Locked";
      const chipClass = isCurrent ? "chip-current" : isUnlocked ? "chip-unlocked" : "chip-locked";
      const selectedClass = ui.selectedStageLevel === stage.level ? "selected" : "";
      const alignClass = alignments[idx % alignments.length];

      const connector =
        idx < ADVENTURE_STAGES.length - 1
          ? `<div class="map-connector ${
              state.totalXP >= ADVENTURE_STAGES[idx + 1].xpRequired ? "unlocked" : ""
            }"></div>`
          : "";

      return `
        <div class="map-stage-row ${alignClass}">
          <button
            class="map-stage-node ${statusClass} ${selectedClass}"
            type="button"
            data-stage-level="${stage.level}"
          >
            <div class="stage-emblem">${isUnlocked ? stage.icon : "🔒"}</div>
            <div class="stage-info">
              <div class="stage-top-meta">
                <span>Stage ${stage.level}</span>
                <span>•</span>
                <span>Level ${stage.level} (${stage.xpRequired} XP)</span>
              </div>
              <h4 class="stage-name">${escapeHtml(stage.name)}</h4>
              <div class="stage-reward-line">Reward: ${escapeHtml(stage.reward)}</div>
            </div>
            <span class="stage-status-chip ${chipClass}">${statusLabel}</span>
          </button>
        </div>
        ${connector}
      `;
    }).join("");

    renderStageInspector(ui.selectedStageLevel || currentStage.level);
  }

  function renderStageInspector(level) {
    const stage = ADVENTURE_STAGES.find((s) => s.level === level) || ADVENTURE_STAGES[0];
    const currentStage = getCurrentAdventureStage();
    const isUnlocked = state.totalXP >= stage.xpRequired;
    const isCurrent = stage.level === currentStage.level;

    document.getElementById("inspectorStatusBadge").textContent = isCurrent
      ? "Current Location"
      : isUnlocked
      ? "Stage Unlocked"
      : "Stage Locked";
    document.getElementById("inspectorIcon").textContent = isUnlocked ? stage.icon : "🔒";
    document.getElementById("inspectorTitle").textContent = stage.name;
    document.getElementById("inspectorLevel").textContent = `Level ${stage.level} • ${stage.xpRequired} XP Required`;
    document.getElementById("inspectorDesc").textContent = stage.description;
    document.getElementById("inspectorReward").textContent = stage.reward;

    const pct =
      stage.xpRequired === 0
        ? 100
        : Math.min(100, Math.round((state.totalXP / stage.xpRequired) * 100));
    document.getElementById("inspectorProgressBar").style.width = `${pct}%`;
    document.getElementById("inspectorProgressText").textContent = isUnlocked
      ? `Unlocked! (${state.totalXP} / ${stage.xpRequired} XP)`
      : `${stage.xpRequired - state.totalXP} more XP needed (${state.totalXP} / ${stage.xpRequired} XP)`;
  }

  // -------------------- Achievements Rendering --------------------
  function renderAchievements() {
    const grid = document.getElementById("achievementsGrid");
    if (!grid) return;

    const unlockedCount = Object.keys(state.achievements).length;
    document.getElementById("achUnlockedCount").textContent = `${unlockedCount} / ${ACHIEVEMENTS_DEF.length}`;

    const items = ACHIEVEMENTS_DEF.filter((ach) => {
      const unlocked = Boolean(state.achievements[ach.id]);
      if (ui.achFilter === "unlocked") return unlocked;
      if (ui.achFilter === "locked") return !unlocked;
      return true;
    });

    grid.innerHTML = items
      .map((ach) => {
        const unlockedAt = state.achievements[ach.id];
        const unlocked = Boolean(unlockedAt);
        const progress = Math.min(ach.target, ach.getProgress(state));
        const pct = Math.round((progress / ach.target) * 100);

        return `
          <article class="achievement-card ${unlocked ? "unlocked" : "locked"}">
            <div class="ach-top">
              <div class="ach-badge-icon">${unlocked ? ach.icon : "🔒"}</div>
              <span class="ach-state-pill ${unlocked ? "unlocked" : "locked"}">
                ${unlocked ? "Unlocked" : `${progress} / ${ach.target}`}
              </span>
            </div>
            <h3 class="ach-title">${escapeHtml(ach.name)}</h3>
            <p class="ach-desc">${escapeHtml(ach.description)}</p>
            <div class="progress-track progress-track-sm">
              <div class="progress-fill ${unlocked ? "progress-fill-emerald" : ""}" style="width: ${pct}%"></div>
            </div>
            <div class="ach-condition">
              ${
                unlocked
                  ? `Earned on ${new Date(unlockedAt).toLocaleDateString()}`
                  : `Condition: ${escapeHtml(ach.conditionText)}`
              }
            </div>
          </article>
        `;
      })
      .join("");
  }

  // -------------------- Statistics, Charts & Streak Calendar --------------------
  function renderStatistics() {
    const totalCreated = Math.max(state.lifetimeCreatedTasks, state.tasks.length);
    const currentCompleted = state.tasks.filter((t) => t.completed).length;
    const totalCompleted = Math.max(state.lifetimeCompletedTasks, currentCompleted);
    const completionRate =
      state.tasks.length > 0 ? Math.round((currentCompleted / state.tasks.length) * 100) : 0;

    document.getElementById("analyticsTotalCreated").textContent = String(totalCreated);
    document.getElementById("analyticsActiveTasks").textContent = `${
      state.tasks.length - currentCompleted
    } active in task list`;
    document.getElementById("analyticsTotalCompleted").textContent = String(totalCompleted);
    document.getElementById("analyticsCompletionRate").textContent = `${completionRate}%`;
    document.getElementById("analyticsCompletionBar").style.width = `${completionRate}%`;
    document.getElementById(
      "analyticsStreaks"
    ).textContent = `${state.currentStreak}d / ${state.longestStreak}d`;

    renderWeeklyChart();
    renderCategoryChart();
    renderXpOverTimeChart();
    renderMonthlyChart();
    renderStreakCalendar();
    renderStreakMilestones();
  }

  function renderWeeklyChart() {
    const el = document.getElementById("weeklyChartContainer");
    const todayKey = getLocalDateKey();
    const days = [];
    let maxVal = 1;

    for (let i = 6; i >= 0; i--) {
      const key = addDaysToKey(todayKey, -i);
      const dt = parseDateKey(key);
      const label = dt.toLocaleDateString(undefined, { weekday: "short" });
      const count = state.activityDates[key]?.completedCount || 0;
      if (count > maxVal) maxVal = count;
      days.push({ label, count, key });
    }

    el.innerHTML = days
      .map((d) => {
        const hPct = d.count === 0 ? 3 : Math.max(10, Math.round((d.count / maxVal) * 100));
        return `
          <div class="bar-col" title="${d.key}: ${d.count} task(s) completed">
            <span class="bar-value-label">${d.count}</span>
            <div class="bar-track">
              <div class="bar-fill" style="height: ${hPct}%"></div>
            </div>
            <span class="bar-day-label">${d.label}</span>
          </div>
        `;
      })
      .join("");
  }

  function renderCategoryChart() {
    const el = document.getElementById("categoryChartContainer");
    el.innerHTML = CATEGORIES.map((cat) => {
      const allInCat = state.tasks.filter((t) => t.category === cat);
      const doneInCat = allInCat.filter((t) => t.completed);
      const pct = allInCat.length > 0 ? Math.round((doneInCat.length / allInCat.length) * 100) : 0;
      return `
        <div>
          <div class="cat-row-head">
            <span>${cat}</span>
            <span>${doneInCat.length} / ${allInCat.length} (${pct}%)</span>
          </div>
          <div class="progress-track progress-track-sm">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderXpOverTimeChart() {
    const el = document.getElementById("xpChartContainer");
    const todayKey = getLocalDateKey();
    const points = [];

    for (let i = 13; i >= 0; i--) {
      const key = addDaysToKey(todayKey, -i);
      const xp = state.activityDates[key]?.xpEarned || 0;
      points.push({ key, xp });
    }

    const maxXP = Math.max(30, ...points.map((p) => p.xp));
    const width = 460;
    const height = 175;
    const padX = 20;
    const padTop = 18;
    const padBottom = 26;
    const usableW = width - padX * 2;
    const usableH = height - padTop - padBottom;

    const coords = points.map((p, idx) => {
      const x = padX + (idx / (points.length - 1)) * usableW;
      const y = padTop + usableH - (p.xp / maxXP) * usableH;
      return { ...p, x, y };
    });

    const linePath = coords.map((c, idx) => `${idx === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${padTop + usableH} L${coords[0].x.toFixed(1)},${padTop + usableH} Z`;

    el.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="XP earned over the last 14 days">
        <defs>
          <linearGradient id="xpAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6366F1" stop-opacity="0.42"/>
            <stop offset="100%" stop-color="#6366F1" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${padTop + usableH}" x2="${width - padX}" y2="${padTop + usableH}" stroke="var(--border-strong)" stroke-width="1"/>
        <path d="${areaPath}" fill="url(#xpAreaGrad)"/>
        <path d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        ${coords
          .map(
            (c) => `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="2.5">
            <title>${c.key}: +${c.xp} XP</title>
          </circle>`
          )
          .join("")}
        <text x="${padX}" y="${height - 6}" font-size="10" fill="var(--text-muted)">${points[0].key.slice(5)}</text>
        <text x="${width / 2}" y="${height - 6}" text-anchor="middle" font-size="10" fill="var(--text-muted)">Last 14 Days XP</text>
        <text x="${width - padX}" y="${height - 6}" text-anchor="end" font-size="10" fill="var(--text-muted)">Today</text>
      </svg>
    `;
  }

  function renderMonthlyChart() {
    const el = document.getElementById("monthlyChartContainer");
    const subtitle = document.getElementById("monthlySummarySubtitle");
    const todayKey = getLocalDateKey();

    let totalMonthTasks = 0;
    let totalMonthXP = 0;
    const buckets = [0, 0, 0, 0];

    for (let i = 0; i < 28; i++) {
      const key = addDaysToKey(todayKey, -i);
      const entry = state.activityDates[key];
      if (entry) {
        totalMonthTasks += entry.completedCount || 0;
        totalMonthXP += entry.xpEarned || 0;
        const weekIdx = 3 - Math.floor(i / 7);
        buckets[weekIdx] += entry.completedCount || 0;
      }
    }

    subtitle.textContent = `${totalMonthTasks} tasks completed & +${totalMonthXP} XP in the last 28 days`;

    const labels = ["4 Wks Ago", "3 Wks Ago", "Last Week", "This Week"];
    el.innerHTML = `
      <div class="monthly-weeks-grid">
        ${buckets
          .map(
            (count, idx) => `
          <div class="month-week-box">
            <span>${labels[idx]}</span>
            <strong>${count}</strong>
          </div>
        `
          )
          .join("")}
      </div>
      <div class="inspector-box" style="margin-bottom: 0;">
        <span class="inspector-box-label">28-Day Output</span>
        <strong>${totalMonthTasks} Quests Completed • +${totalMonthXP} XP Earned</strong>
      </div>
    `;
  }

  function renderStreakCalendar() {
    const container = document.getElementById("streakCalendarContainer");
    const monthLabel = document.getElementById("calendarMonthLabel");
    if (!container) return;

    const now = new Date();
    const targetDate = new Date(now.getFullYear(), now.getMonth() + ui.calendarMonthOffset, 1);
    const year = targetDate.getFullYear();
    const month = targetDate.getMonth();
    const todayKey = getLocalDateKey();

    monthLabel.textContent = targetDate.toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });

    const firstWeekday = targetDate.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    let html = weekdays.map((w) => `<div class="cal-weekday">${w}</div>`).join("");

    for (let i = 0; i < firstWeekday; i++) {
      html += `<div class="cal-day empty"></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const count = state.activityDates[key]?.completedCount || 0;
      const lvl = count === 0 ? "" : count === 1 ? "level-1" : count <= 3 ? "level-2" : "level-3";
      const todayClass = key === todayKey ? "today" : "";
      html += `
        <div class="cal-day ${lvl} ${todayClass}" title="${key}: ${count} task${
        count === 1 ? "" : "s"
      } completed">
          ${day}
        </div>
      `;
    }

    container.innerHTML = html;
  }

  function renderStreakMilestones() {
    const container = document.getElementById("streakMilestonesContainer");
    if (!container) return;

    container.innerHTML = STREAK_MILESTONES.map((m) => {
      const achieved = state.longestStreak >= m.days;
      return `
        <div class="milestone-row ${achieved ? "achieved" : ""}">
          <div class="milestone-left">
            <div class="milestone-badge">${m.days}d</div>
            <div>
              <strong>${escapeHtml(m.title)} — ${escapeHtml(m.reward)}</strong>
              <div class="card-subtitle">Reward: +${m.bonusXP} Bonus XP</div>
            </div>
          </div>
          <span class="ach-state-pill ${achieved ? "unlocked" : "locked"}">
            ${achieved ? "Claimed" : `${Math.min(state.longestStreak, m.days)}/${m.days}d`}
          </span>
        </div>
      `;
    }).join("");
  }

  // -------------------- Settings Rendering --------------------
  function renderSettings() {
    const info = getLevelInfoForXP(state.totalXP);
    const completed = state.tasks.filter((t) => t.completed).length;

    document.getElementById("settingsAvatar").textContent = `L${info.current.level}`;
    document.getElementById(
      "settingsLevelText"
    ).textContent = `Level ${info.current.level} — ${info.current.title}`;
    document.getElementById(
      "settingsXpText"
    ).textContent = `${state.totalXP} Total XP • ${completed} Completed Task${
      completed === 1 ? "" : "s"
    }`;

    document.getElementById("prefUserName").value = state.preferences.userName;
    document.getElementById("prefDailyGoal").value = String(state.preferences.dailyGoal);
    document.getElementById("settingsThemeCheckbox").checked = state.preferences.theme === "dark";
  }

  // -------------------- Task CRUD & Completion Logic --------------------
  function addTask(data) {
    const newTask = {
      id: generateId(),
      title: data.title.trim(),
      description: data.description.trim(),
      category: CATEGORIES.includes(data.category) ? data.category : "Other",
      priority: XP_BY_PRIORITY[data.priority] ? data.priority : "Medium",
      dueDate: data.dueDate || getLocalDateKey(),
      estimatedTime: data.estimatedTime.trim(),
      completed: false,
      xpAwarded: false,
      xpAmountAwarded: 0,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };

    state.tasks.unshift(newTask);
    state.lifetimeCreatedTasks += 1;
    saveToLocalStorage();
    refreshAllViews();
    showToast("Quest Added", `"${newTask.title}" is ready to conquer!`, "success");
  }

  function updateTask(id, data) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;

    task.title = data.title.trim();
    task.description = data.description.trim();
    task.category = CATEGORIES.includes(data.category) ? data.category : "Other";
    task.priority = XP_BY_PRIORITY[data.priority] ? data.priority : "Medium";
    task.dueDate = data.dueDate || task.dueDate;
    task.estimatedTime = data.estimatedTime.trim();

    saveToLocalStorage();
    refreshAllViews();
    showToast("Task Updated", `Saved changes to "${task.title}".`, "info");
  }

  function deleteTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    state.tasks = state.tasks.filter((t) => t.id !== id);
    saveToLocalStorage();
    refreshAllViews();
    showToast("Task Deleted", `"${task.title}" was removed.`, "info");
  }

  /**
   * Toggle completion state with strict one-time XP award protection.
   * Reopening and re-completing never awards duplicate XP.
   */
  function toggleTaskCompletion(id, sourceEl = null) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;

    const todayKey = getLocalDateKey();

    if (!task.completed) {
      task.completed = true;
      task.completedAt = new Date().toISOString();
      ui.lastJustCompletedId = task.id;

      if (!task.xpAwarded) {
        const earnedXP = calculateXP(task.priority);
        const prevLevel = state.currentLevel;

        task.xpAwarded = true;
        task.xpAmountAwarded = earnedXP;
        state.totalXP += earnedXP;
        state.lifetimeCompletedTasks += 1;

        // Early Bird check: completed strictly before due date
        if (task.dueDate && todayKey < task.dueDate) {
          state.earlyBirdUnlocked = true;
        }

        // Record today's activity for streak & charts
        if (!state.activityDates[todayKey]) {
          state.activityDates[todayKey] = { completedCount: 0, xpEarned: 0 };
        }
        state.activityDates[todayKey].completedCount += 1;
        state.activityDates[todayKey].xpEarned += earnedXP;

        spawnFloatingXP(`+${earnedXP} XP`, sourceEl);
        showToast(`+${earnedXP} XP Earned! Amazing Work!`, `"${task.title}" completed.`, "xp");

        updateStreak(false);
        updateLevel(prevLevel, false);
        checkAchievements(false);
      } else {
        // Task was previously completed & reopened — no duplicate XP!
        checkAchievements(false);
        showToast(
          "Quest Completed!",
          `"${task.title}" marked complete (XP already claimed earlier).`,
          "success"
        );
      }
    } else {
      // Reopening task: does NOT remove awarded XP or reset xpAwarded flag
      task.completed = false;
      task.completedAt = null;
      showToast("Task Reopened", `"${task.title}" moved back to active tasks.`, "info");
    }

    saveToLocalStorage();
    refreshAllViews();
  }

  // -------------------- UI Feedback: Floating XP, Toasts, Confetti, Modals --------------------
  function spawnFloatingXP(text, targetEl) {
    const container = document.getElementById("floatingXpContainer");
    if (!container) return;

    const badge = document.createElement("div");
    badge.className = "floating-xp";
    badge.textContent = text;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    if (targetEl && typeof targetEl.getBoundingClientRect === "function") {
      const rect = targetEl.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top;
    }

    badge.style.left = `${x}px`;
    badge.style.top = `${y}px`;
    container.appendChild(badge);
    setTimeout(() => badge.remove(), 1400);
  }

  function showToast(title, message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const icons = {
      xp: "✨",
      achievement: "🏆",
      success: "✓",
      info: "ℹ️",
    };

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || "✨"}</div>
      <div class="toast-body">
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(message)}</span>
      </div>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("leaving");
      setTimeout(() => toast.remove(), 260);
    }, 3600);
  }

  function showLevelUpCelebration(oldRank, newRank, unlockedStage) {
    document.getElementById("levelUpCrest").textContent = `LV ${newRank.level}`;
    document.getElementById("levelUpOldRank").textContent = `Level ${oldRank.level} • ${oldRank.title}`;
    document.getElementById("levelUpNewRank").textContent = `Level ${newRank.level} • ${newRank.title}`;
    document.getElementById("levelUpStageMsg").textContent = unlockedStage
      ? `New Adventure Map Stage Unlocked: ${unlockedStage.icon} ${unlockedStage.name}!`
      : "Keep conquering your daily goals!";

    document.getElementById("levelUpModal").classList.remove("hidden");
    launchConfetti(90);
  }

  let confettiAnimId = null;
  function launchConfetti(count = 65) {
    const canvas = document.getElementById("confettiCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#5B5FEF", "#7C3AED", "#10B981", "#F59E0B", "#06B6D4", "#EC4899"];
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: -15 - Math.random() * 120,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 5,
      vy: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
    }));

    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.rot += p.vr;
        if (p.y > canvas.height * 0.78) {
          p.alpha -= 0.03;
        }
        if (p.alpha > 0 && p.y < canvas.height + 30) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (alive) {
        confettiAnimId = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiAnimId = null;
      }
    }

    confettiAnimId = requestAnimationFrame(step);
  }

  // -------------------- Modals --------------------
  function openTaskModal(taskId = null) {
    const modal = document.getElementById("taskModal");
    const titleEl = document.getElementById("taskModalTitle");
    const submitBtn = document.getElementById("saveTaskSubmitBtn");

    if (taskId) {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return;
      titleEl.textContent = "Edit Quest";
      submitBtn.textContent = "Save Changes";
      document.getElementById("taskIdInput").value = task.id;
      document.getElementById("taskTitleInput").value = task.title;
      document.getElementById("taskDescInput").value = task.description;
      document.getElementById("taskCategoryInput").value = task.category;
      document.getElementById("taskPriorityInput").value = task.priority;
      document.getElementById("taskDueDateInput").value = task.dueDate;
      document.getElementById("taskEstTimeInput").value = task.estimatedTime || "";
    } else {
      titleEl.textContent = "Create New Quest";
      submitBtn.textContent = "Create Task";
      document.getElementById("taskIdInput").value = "";
      document.getElementById("taskForm").reset();
      document.getElementById("taskCategoryInput").value = "Work";
      document.getElementById("taskPriorityInput").value = "Medium";
      document.getElementById("taskDueDateInput").value = getLocalDateKey();
    }

    modal.classList.remove("hidden");
    setTimeout(() => document.getElementById("taskTitleInput").focus(), 40);
  }

  function closeTaskModal() {
    document.getElementById("taskModal").classList.add("hidden");
  }

  function openConfirmModal(title, message, confirmLabel, onConfirm) {
    document.getElementById("confirmModalTitle").textContent = title;
    document.getElementById("confirmModalMessage").textContent = message;
    document.getElementById("acceptConfirmBtn").textContent = confirmLabel || "Confirm";
    ui.confirmCallback = onConfirm;
    document.getElementById("confirmModal").classList.remove("hidden");
  }

  function closeConfirmModal() {
    document.getElementById("confirmModal").classList.add("hidden");
    ui.confirmCallback = null;
  }

  // -------------------- Navigation & Theme --------------------
  const PAGE_META = {
    dashboard: { title: "Dashboard", subtitle: "Your Productivity Adventure" },
    tasks: { title: "My Tasks", subtitle: "Organize quests, deadlines & priorities" },
    map: { title: "Adventure Map", subtitle: "Explore worlds unlocked by your XP" },
    achievements: { title: "Achievements", subtitle: "Collectible badges & milestones" },
    stats: { title: "Statistics", subtitle: "Real-time productivity analytics & streaks" },
    settings: { title: "Settings", subtitle: "Theme, preferences & data management" },
  };

  function navigateTo(pageName) {
    if (!PAGE_META[pageName]) return;
    ui.activePage = pageName;

    document.querySelectorAll(".page").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `page-${pageName}`);
    });
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.page === pageName);
    });

    document.getElementById("topbarTitle").textContent = PAGE_META[pageName].title;
    document.getElementById("topbarSubtitle").textContent = PAGE_META[pageName].subtitle;

    closeMobileSidebar();
    refreshAllViews();
  }

  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    state.preferences.theme = resolved;
    document.documentElement.setAttribute("data-theme", resolved);
    const settingsChk = document.getElementById("settingsThemeCheckbox");
    if (settingsChk) settingsChk.checked = resolved === "dark";
  }

  function toggleTheme() {
    const next = state.preferences.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    saveToLocalStorage();
  }

  function openMobileSidebar() {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarBackdrop").classList.add("open");
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");
  }

  function refreshAllViews() {
    updateDashboard();
    renderTasks();
    renderAdventureMap();
    renderAchievements();
    renderStatistics();
    renderSettings();
  }

  function loadSampleQuests() {
    const today = getLocalDateKey();
    const tomorrow = addDaysToKey(today, 1);
    const nextWeek = addDaysToKey(today, 4);
    const yesterday = addDaysToKey(today, -1);

    const samples = [
      {
        title: "Review sprint priorities & project roadmap",
        description: "Align deliverables and flag key milestones for the week.",
        category: "Work",
        priority: "High",
        dueDate: today,
        estimatedTime: "45 min",
      },
      {
        title: "Deep study: JavaScript ES6+ async patterns",
        description: "Practice Promises, async/await, and clean error handling.",
        category: "Study",
        priority: "Medium",
        dueDate: today,
        estimatedTime: "1 hr",
      },
      {
        title: "30-minute evening walk & hydration check",
        description: "Step away from screens and recharge.",
        category: "Health",
        priority: "Low",
        dueDate: tomorrow,
        estimatedTime: "30 min",
      },
      {
        title: "Organize weekly budget & personal goals",
        description: "Update savings tracker and plan weekend errands.",
        category: "Personal",
        priority: "Medium",
        dueDate: nextWeek,
        estimatedTime: "25 min",
      },
      {
        title: "Follow up on pending email replies",
        description: "Clear inbox before end of day.",
        category: "Other",
        priority: "Low",
        dueDate: yesterday,
        estimatedTime: "15 min",
      },
    ];

    samples.forEach((s) => {
      state.tasks.unshift({
        id: generateId(),
        ...s,
        completed: false,
        xpAwarded: false,
        xpAmountAwarded: 0,
        createdAt: new Date().toISOString(),
        completedAt: null,
      });
      state.lifetimeCreatedTasks += 1;
    });

    saveToLocalStorage();
    refreshAllViews();
    showToast("Sample Quests Loaded", "Added 5 sample tasks across categories.", "success");
    navigateTo("tasks");
  }

  // -------------------- Event Bindings --------------------
  function bindEvents() {
    // Sidebar navigation
    document.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.page));
    });

    document.querySelectorAll("[data-go-page]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.goPage));
    });

    document.getElementById("openSidebarBtn").addEventListener("click", openMobileSidebar);
    document.getElementById("closeSidebarBtn").addEventListener("click", closeMobileSidebar);
    document.getElementById("sidebarBackdrop").addEventListener("click", closeMobileSidebar);

    // Theme toggles
    document.getElementById("themeToggleBtn").addEventListener("click", toggleTheme);
    document.getElementById("settingsThemeCheckbox").addEventListener("change", (e) => {
      applyTheme(e.target.checked ? "dark" : "light");
      saveToLocalStorage();
    });

    // Add Task buttons
    document.getElementById("topbarAddTaskBtn").addEventListener("click", () => openTaskModal());
    document.getElementById("qaAddTask").addEventListener("click", () => openTaskModal());

    // Task Modal
    document.getElementById("closeTaskModalBtn").addEventListener("click", closeTaskModal);
    document.getElementById("cancelTaskModalBtn").addEventListener("click", closeTaskModal);
    document.getElementById("taskModal").addEventListener("click", (e) => {
      if (e.target.id === "taskModal") closeTaskModal();
    });

    document.getElementById("taskForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("taskIdInput").value;
      const title = document.getElementById("taskTitleInput").value.trim();
      if (!title) {
        showToast("Validation", "Please enter a task title.", "info");
        return;
      }

      const payload = {
        title,
        description: document.getElementById("taskDescInput").value,
        category: document.getElementById("taskCategoryInput").value,
        priority: document.getElementById("taskPriorityInput").value,
        dueDate: document.getElementById("taskDueDateInput").value,
        estimatedTime: document.getElementById("taskEstTimeInput").value,
      };

      if (id) {
        updateTask(id, payload);
      } else {
        addTask(payload);
      }
      closeTaskModal();
    });

    // Task List delegation (toggle, edit, delete)
    document.getElementById("taskListContainer").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;

      if (action === "toggle") {
        toggleTaskCompletion(id, btn);
      } else if (action === "edit") {
        openTaskModal(id);
      } else if (action === "delete") {
        const task = state.tasks.find((t) => t.id === id);
        openConfirmModal(
          "Delete Task",
          `Are you sure you want to delete "${task ? task.title : "this task"}"? This cannot be undone.`,
          "Delete",
          () => deleteTask(id)
        );
      }
    });

    // Dashboard Focus List quick complete
    document.getElementById("dashboardFocusList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-focus-toggle]");
      if (!btn) return;
      toggleTaskCompletion(btn.dataset.focusToggle, btn);
    });

    // Task Filters & Search
    document.getElementById("taskStatusTabs").addEventListener("click", (e) => {
      const tab = e.target.closest(".filter-tab");
      if (!tab) return;
      ui.statusFilter = tab.dataset.filter;
      document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderTasks();
    });

    document.getElementById("taskSearchInput").addEventListener("input", (e) => {
      ui.searchQuery = e.target.value;
      renderTasks();
    });

    document.getElementById("categoryFilterSelect").addEventListener("change", (e) => {
      ui.categoryFilter = e.target.value;
      renderTasks();
    });

    document.getElementById("priorityFilterSelect").addEventListener("change", (e) => {
      ui.priorityFilter = e.target.value;
      renderTasks();
    });

    document.getElementById("sortSelect").addEventListener("change", (e) => {
      ui.sortBy = e.target.value;
      renderTasks();
    });

    document.getElementById("resetFiltersBtn").addEventListener("click", () => {
      ui.statusFilter = "all";
      ui.searchQuery = "";
      ui.categoryFilter = "all";
      ui.priorityFilter = "all";
      document.getElementById("taskSearchInput").value = "";
      document.getElementById("categoryFilterSelect").value = "all";
      document.getElementById("priorityFilterSelect").value = "all";
      document.querySelectorAll(".filter-tab").forEach((t) => {
        t.classList.toggle("active", t.dataset.filter === "all");
      });
      renderTasks();
    });

    // Adventure Map stage click
    document.getElementById("adventureMapContainer").addEventListener("click", (e) => {
      const node = e.target.closest("[data-stage-level]");
      if (!node) return;
      ui.selectedStageLevel = Number(node.dataset.stageLevel);
      renderAdventureMap();
    });

    // Achievements filter
    document.getElementById("achFilterPills").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-ach-filter]");
      if (!chip) return;
      ui.achFilter = chip.dataset.achFilter;
      document.querySelectorAll("#achFilterPills .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      renderAchievements();
    });

    // Calendar navigation
    document.getElementById("calPrevBtn").addEventListener("click", () => {
      ui.calendarMonthOffset -= 1;
      renderStreakCalendar();
    });
    document.getElementById("calNextBtn").addEventListener("click", () => {
      ui.calendarMonthOffset += 1;
      renderStreakCalendar();
    });

    // Settings
    document.getElementById("preferencesForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("prefUserName").value.trim() || "Adventurer";
      const goal = Math.max(1, Math.min(50, Number(document.getElementById("prefDailyGoal").value) || 5));
      state.preferences.userName = name.slice(0, 32);
      state.preferences.dailyGoal = goal;
      saveToLocalStorage();
      refreshAllViews();
      showToast("Preferences Saved", `Welcome, ${state.preferences.userName}!`, "success");
    });

    document.getElementById("restoreDefaultsBtn").addEventListener("click", () => {
      openConfirmModal(
        "Restore Default Preferences",
        "Reset theme, adventurer name, and daily goal to default values? Your tasks, XP, and achievements will be kept.",
        "Restore",
        () => {
          state.preferences = createDefaultPreferences();
          applyTheme(state.preferences.theme);
          saveToLocalStorage();
          refreshAllViews();
          showToast("Preferences Restored", "Default preferences applied.", "info");
        }
      );
    });

    document.getElementById("loadDemoTasksBtn").addEventListener("click", loadSampleQuests);

    document.getElementById("clearTasksBtn").addEventListener("click", () => {
      openConfirmModal(
        "Clear All Tasks",
        "Delete every task from your list? Your earned XP, level, streaks, and achievements will remain intact.",
        "Clear Tasks",
        () => {
          state.tasks = [];
          saveToLocalStorage();
          refreshAllViews();
          showToast("Tasks Cleared", "All tasks removed from your list.", "info");
        }
      );
    });

    document.getElementById("resetAllBtn").addEventListener("click", () => {
      openConfirmModal(
        "Reset All Progress",
        "This will permanently delete all tasks, XP, levels, Adventure Map progress, achievements, and streaks. Continue?",
        "Reset Everything",
        () => {
          state = createDefaultState();
          ui.selectedStageLevel = 1;
          applyTheme(state.preferences.theme);
          saveToLocalStorage();
          refreshAllViews();
          showToast("Application Reset", "Fresh adventure started at Level 1.", "info");
        }
      );
    });

    // Confirm Modal buttons
    document.getElementById("closeConfirmModalBtn").addEventListener("click", closeConfirmModal);
    document.getElementById("cancelConfirmBtn").addEventListener("click", closeConfirmModal);
    document.getElementById("confirmModal").addEventListener("click", (e) => {
      if (e.target.id === "confirmModal") closeConfirmModal();
    });
    document.getElementById("acceptConfirmBtn").addEventListener("click", () => {
      const cb = ui.confirmCallback;
      closeConfirmModal();
      if (typeof cb === "function") cb();
    });

    // Level-Up Modal
    document.getElementById("closeLevelUpBtn").addEventListener("click", () => {
      document.getElementById("levelUpModal").classList.add("hidden");
    });

    // Keyboard Escape closes open modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeTaskModal();
        closeConfirmModal();
        document.getElementById("levelUpModal").classList.add("hidden");
      }
    });
  }

  // -------------------- Bootstrap --------------------
  function init() {
    loadFromLocalStorage();
    applyTheme(state.preferences.theme);
    updateStreak(true);
    updateLevel(state.currentLevel, true);
    checkAchievements(true);
    ui.selectedStageLevel = getCurrentAdventureStage().level;
    saveToLocalStorage();
    bindEvents();
    refreshAllViews();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
