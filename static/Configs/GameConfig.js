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
        acceleration: 0.095,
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
        minSpacing: 5.5,
        maxSpacing: 12,
        segmentLength: 100,
        visibleDistance: 100,
        cleanupDistance: 2,
        yOffset: 0.1,
    },

    phaseConfig: {
        easy: { duration: 30, totalEntities: 150, obstaclePatternPercentage: 50, collectablePatternPercentage: 50 },
        medium: { duration: 30, totalEntities: 155, obstaclePatternPercentage: 50, collectablePatternPercentage: 50 },
        hard: { duration: Infinity, totalEntities: 160, obstaclePatternPercentage: 50, collectablePatternPercentage: 50 },
    },

    collectableSpawnRates: {
        easy: { coin: 60, fastCharger: 10, slowCharger: 10, softwareBoost: 5 },
        medium: { coin: 55, fastCharger: 15, slowCharger: 15, softwareBoost: 5 },
        hard: { coin: 50, fastCharger: 10, slowCharger: 10, softwareBoost: 5 },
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
