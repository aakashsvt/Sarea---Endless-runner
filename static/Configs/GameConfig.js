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
        minSpacing: 2.5,
        maxSpacing: 10,
        segmentLength: 100,
        visibleDistance: 100,
        cleanupDistance: 2,  
    },

    phaseConfig: {
        easy: { duration: 30, totalEntities: 30, obstacleRatio: 0.6, collectableRatio: 0.4 },
        medium: { duration: 120, totalEntities: 42, obstacleRatio: 0.7, collectableRatio: 0.3 },
        hard: { duration: Infinity, totalEntities: 52, obstacleRatio: 0.85, collectableRatio: 0.15 },
    },

    collectableSpawnRates: {
        easy: { coin: 70, fastCharger: 10, slowCharger: 15, softwareBoost: 5 },
        medium: { coin: 60, fastCharger: 15, slowCharger: 15, softwareBoost: 10 },
        hard: { coin: 70, fastCharger: 10, slowCharger: 15, softwareBoost: 5 },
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
