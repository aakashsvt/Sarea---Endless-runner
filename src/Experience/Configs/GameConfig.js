export default {
    laneData: {
        laneCount: 3,
        laneWidth: 0.85,
        laneIndex: 1
    },
    
    car: {
        speed: 8,
        acceleration: 0.07,
        maxSpeed: 15,
        wheelRadius: 0.2,
        scale: 0.065,
        startCharge: 65,
        currentMaxCharge: 100,
        maxCharge: 100,
        minBatteryHealth: 60,
        chargeDecreaseRate: 0.8,
    },
    
    spawnValues: {
        startOffset: 25,        
        minSpacing: 15,       
        maxSpacing: 40,       
        initialCount: 5,      
    },
    
    obstacleConfig: {
        damage: 10,
    },

    chargerConfig: {
        slowCharger : {
            batteryRecoveryAmount: 10,
        },
        
        fastCharger : {
            batteryRecoveryAmount: 10,
            batteryDepletionValue: 2,
        }
    },

    softwareBoostConfig: {
        maxSoftwareBoostTime: 30,
    }
}