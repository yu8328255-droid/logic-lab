(function (global) {
  'use strict';
  const LogicLab = (global.LogicLab = global.LogicLab || {});
  const STORAGE_KEY = 'logiclab_v1_state';

  const DEFAULT_STATE = {
    theme: 'dark',
    soundMuted: false,
    totalSolved: 0,
    streakDays: 0,
    lastPlayDate: null,
    tutorialSeen: {},
    games: {}
    // games[id] = { solvedCount: 0, completedLevels: {}, bestMeta: null }
  };

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function yesterdayStr() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function load() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(raw);
      return {
        ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
        ...parsed,
        tutorialSeen: parsed.tutorialSeen || {},
        games: parsed.games || {}
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function save(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota / private mode errors
    }
  }

  let state = load();

  LogicLab.Storage = {
    getState() {
      return state;
    },
    getTheme() {
      return state.theme === 'light' ? 'light' : 'dark';
    },
    setTheme(theme) {
      state.theme = theme === 'light' ? 'light' : 'dark';
      save(state);
    },
    isMuted() {
      return !!state.soundMuted;
    },
    setMuted(muted) {
      state.soundMuted = !!muted;
      save(state);
    },
    hasSeenTutorial(gameId) {
      return !!state.tutorialSeen[gameId];
    },
    markTutorialSeen(gameId) {
      state.tutorialSeen[gameId] = true;
      save(state);
    },
    getGameStats(gameId) {
      if (!state.games[gameId]) {
        state.games[gameId] = { solvedCount: 0, completedLevels: {} };
      }
      return state.games[gameId];
    },
    isLevelCompleted(gameId, levelKey) {
      const g = this.getGameStats(gameId);
      return !!(levelKey && g.completedLevels && g.completedLevels[levelKey]);
    },
    recordWin(gameId, levelKey) {
      const g = this.getGameStats(gameId);
      g.solvedCount = (g.solvedCount || 0) + 1;
      if (levelKey) {
        g.completedLevels = g.completedLevels || {};
        g.completedLevels[levelKey] = true;
      }
      state.totalSolved = (state.totalSolved || 0) + 1;

      const today = todayStr();
      const yest = yesterdayStr();
      if (state.lastPlayDate !== today) {
        state.streakDays = state.lastPlayDate === yest ? (state.streakDays || 0) + 1 : 1;
        state.lastPlayDate = today;
      }
      save(state);
      return {
        totalSolved: state.totalSolved,
        streakDays: state.streakDays,
        gameSolved: g.solvedCount
      };
    },
    resetAll() {
      state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      save(state);
    }
  };
})(window);
