export default {
    types: {
        SPAWN: {
            OBSTACLE: "obstacle",
            COLLECTABLE: "collectable",
        },
        COLLECTABLE: {
            COIN: "coin",
            SLOW_CHARGER: "slowCharger",
            FAST_CHARGER: "fastCharger",
            SOFTWARE_BOOST: "softwareBoost",
        },
    },

    laneData: {
        laneCount: 3,
        laneWidth: 0.85,
        laneIndex: 1,
    },

    car: {
        speed: 10,
        acceleration: 0.09,
        maxSpeed: 17,
        wheelRadius: 0.2,
        scale: 0.065,
        startCharge: 65,
        currentMaxCharge: 100,
        maxCharge: 100,
        minBatteryHealth: 60,
        chargeDecreaseRate: 1,
    },

    spawnValues: {
        startOffset: 50,
        minSpacing: 4,
        maxSpacing: 10,
        segmentLength: 100,
        visibleDistance: 100,
        cleanupDistance: 2,
    },

    phaseConfig: {
        easy: { duration: 30, totalEntities: 14, obstacleRatio: 0.55, collectableRatio: 0.45 },
        medium: { duration: 120, totalEntities: 26, obstacleRatio: 0.65, collectableRatio: 0.35 },
        hard: { duration: Infinity, totalEntities: 34, obstacleRatio: 0.75, collectableRatio: 0.25 },
    },

    collectableSpawnRates: {
        easy: { coin: 65, fastCharger: 10, slowCharger: 15, softwareBoost: 10 },
        medium: { coin: 60, fastCharger: 15, slowCharger: 15, softwareBoost: 10 },
        hard: { coin: 55, fastCharger: 15, slowCharger: 20, softwareBoost: 10 },
    },

    collectableSpawnRates: {
        easy: { coin: 75, fastCharger: 8, slowCharger: 12, softwareBoost: 5 },
        medium: { coin: 65, fastCharger: 12, slowCharger: 15, softwareBoost: 8 },
        hard: { coin: 60, fastCharger: 15, slowCharger: 15, softwareBoost: 10 },
    },


    obstacleConfig: {
        type1: { damage: 30 },
        type2: { damage: 20 },
        type3: { damage: 15 },
        type4: { damage: 20 },
    },

    chargerConfig: {
        slowCharger: { batteryRecoveryAmount: 10 },
        fastCharger: { batteryRecoveryAmount: 25, batteryDepletionValue: 2 },
    },

    softwareBoostConfig: {
        maxSoftwareBoostTime: 15,
    },
};
