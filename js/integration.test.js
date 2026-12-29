// Integration test for scoreboard subscription flow.
// This test verifies that the subscription management module can be
// initialised and its functions called without crashing, using a
// minimal mock of the DB object. It does NOT require a real backend.

// Mock DB configuration (same shape as real DB_CONFIG)
const DB_CONFIG_MOCK = {
  provider: 'pocketbase',
  pocketbase: {
    url: 'http://localhost:8090', // dummy URL – will be ignored by mock
    adminEmail: 'admin@test.local',
    adminPassword: 'password',
    collections: {
      VOLLEYBALL: 'volleyball',
      MATCHES: 'matches',
      USERS: 'users',
      TEMPLATES: 'templates',
      TOURNAMENTS: 'tournaments'
    },
    firebase: {}
  },
  firebase: {}
};

// Mock global DB object that mimics the real interface
global.DB = {
  config: DB_CONFIG_MOCK,
  init: async function() { return Promise.resolve(); },
  scoreboard: {
    subscribe: function(gameId, callback) {
      // Simulate immediate callback with null data (no connection)
      try { callback(null); } catch(e) { console.error('subscribe error:', e); }
    }
  },
  templates: {
    subscribe: function(id, onData, onError) {
      try { onData && onData(null); } catch(e) { console.error('template subscribe error:', e); }
    }
  }
};

// Ensure console exists
global.console = global.console || { log: function() {}, error: function() {} };

// Load the subscription manager module and obtain its exports for Node / tests
const { startScoreboardSubscription, cleanupScoreboardSubscription } = require('./subscriptionManager');

// Load badgeCalculator just to ensure it's evaluated (optional)
require('./badgeCalculator.js');

// Now test the subscription flow using the imported functions
(async () => {
  try {
    // Initialize (mocked) – should not throw
    await global.DB.init();
    console.log('DB initialized (mock)');

    // Start subscription – the mock will call the internal subscribe and callback with null
    startScoreboardSubscription('test1');
    console.log('startScoreboardSubscription called for game_id: test1');

    // Cleanup
    cleanupScoreboardSubscription();
    console.log('cleanupScoreboardSubscription called');

    console.log('Integration test completed without crashes ✅');
  } catch(e) {
    console.error('Integration test failed with error:', e);
    process.exit(1);
  }
})();
