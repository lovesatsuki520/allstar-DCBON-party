export const MAX_STAGE = 8;
export const MAX_STARS = 3;
export const MAX_LIVES = 2;

export function createInitialGameState() {
  return {
    currentStage: 1,
    playerLives: MAX_LIVES,
    playerRoster: [],
    playerAugments: [],
    enemyRoster: [],
    seenUlts: new Set(),
    autoBattle: false,
    autoSkipSeenUlts: false,
    battleSpeedMult: 1, // 1 or 2
    isBattling: false,
    isPaused: false,
    isPausedForEvent: false,
    nemesisEventCompleted: false,
    bonusAugmentPending: 0,
    bankruptAvailable: false,
    overdriveActive: false,
    totalActionsCount: 0,
    battleStartTime: 0,
    battleComboLogs: []
  };
}
