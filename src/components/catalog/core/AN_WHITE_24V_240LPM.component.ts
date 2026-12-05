import { defineComponent } from '../defineComponent';

export default defineComponent({
  "schemaVersion": 1,
  "source": {
    "type": "core"
  },
  "component": {
    "id": "AN_WHITE_24V_240LPM",
    "version": 1,
    "display": {
      "name": "compData.AN_WHITE_24V_240LPM.name",
      "descriptionShort": "compData.AN_WHITE_24V_240LPM.descriptionShort",
      "description": "compData.AN_WHITE_24V_240LPM.description",
      "group": "led",
      "showName": true
    },
    "geometry": {
      "image": {
        "url": "./AN_WHITE_24V_240LPM.svg",
        "width": 62,
        "height": 25
      },
      "rotation": 0,
      "rotatable": true,
      "resizableX": true,
      "borderWidth": 2,
      "nodeOrigin": [
        0.5,
        0.5
      ]
    },
    "physical": {
      "lengthStep": 0.025
    },
    "handles": [
      {
        "id": "24V_start",
        "name": "24V pin",
        "description": "24V supply input",
        "type": "source",
        "x": 2.5,
        "y": 21.5,
        "xalign": "start",
        "yalign": "start",
        "width": 5,
        "height": 4,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "red",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "suppl_in"
        ],
        "voltage": {
          "toleranceMin": 20,
          "toleranceMax": 24
        },
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "W_start",
        "name": "W pin",
        "description": "W",
        "type": "source",
        "x": 2.5,
        "y": 4,
        "xalign": "start",
        "yalign": "start",
        "width": 5,
        "height": 4,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "black",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_W"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "24V_end",
        "name": "24V pin",
        "description": "24V supply input",
        "type": "source",
        "x": 2.5,
        "y": 21.5,
        "xalign": "end",
        "yalign": "start",
        "width": 5,
        "height": 4,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "red",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "suppl_in"
        ],
        "voltage": {
          "toleranceMin": 20,
          "toleranceMax": 24
        },
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "W_end",
        "name": "W pin",
        "description": "W",
        "type": "source",
        "x": 2.5,
        "y": 4,
        "xalign": "end",
        "yalign": "start",
        "width": 5,
        "height": 4,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "black",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_W"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "24V_middle",
        "name": "24V pin",
        "description": "24V supply input",
        "type": "source",
        "x": 0,
        "y": 21.5,
        "xalign": "start",
        "yalign": "start",
        "width": 10,
        "height": 4,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "red",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "suppl_in"
        ],
        "voltage": {
          "toleranceMin": 20,
          "toleranceMax": 24
        },
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "repeated": true,
          "repeatAtFirst": false
        }
      },
      {
        "id": "W_middle",
        "name": "W pin",
        "description": "W",
        "type": "source",
        "x": 0,
        "y": 4,
        "xalign": "start",
        "yalign": "start",
        "width": 10,
        "height": 4,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "black",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_W"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "repeated": true,
          "repeatAtFirst": false
        }
      }
    ],
    "simulation": {
      "version": 1,
      "elements": [
        {
          "id": "strip-led",
          "type": "analogLed",
          "terminals": {
            "supplyIn": "24V_start",
            "supplyOut": "24V_end",
            "W_In": "W_start",
            "W_Out": "W_end"
          },
          "parameters": {
            "supplyResistanceOhm": {"analogLedSimulationValue": "supplyResistance"},
            "segmentsPerMeter": {"analogLedSimulationValue": "segmentsPerMeter"},
            "ledsInSeriesPerSegmentAndColor": {"analogLedSimulationValue": "ledsInSeriesPerSegmentAndColor"},
            "whiteResistanceOhm": {"analogLedSimulationValue": "whiteResistance"},
            "whiteSeriesResistanceOhm": {"analogLedSimulationValue": "whiteSeriesResistance"},
            "whiteCurrentCurve": {"analogLedSimulationValue": "whiteCurrentCurve"}
          }
        }
      ]
    },
    "runtime": {
      "analogLedSimulationInputs": {
        "supplyResistance": {"kind": "resistanceOhmPerMeter", "range": {"minValueOhmPerMeter": 0.05, "maxValueOhmPerMeter": 1, "recommendedValueOhmPerMeter": 0.173}},
        "whiteResistance": {"kind": "resistanceOhmPerMeter", "range": {"minValueOhmPerMeter": 0.05, "maxValueOhmPerMeter": 1, "recommendedValueOhmPerMeter": 0.161}},
        "whiteSeriesResistance": {"kind": "resistanceOhm", "range": {"minValueOhm": 62, "maxValueOhm": 2200, "recommendedValueOhm": 330}},
        "whiteCurrentCurve": {"kind": "currentCurve", "options": ["white_SMD_LED_2835"], "recommended": "white_SMD_LED_2835"},
        "segmentsPerMeter": {"kind": "integer", "min": 1, "max": 100, "recommended": 40},
        "ledsInSeriesPerSegmentAndColor": {"kind": "integer", "min": 1, "max": 20, "recommended": 6}
      },
      "analogLedSimulationValues": {
        "supplyResistance": 0.173,
        "whiteResistance": 0.161,
        "whiteSeriesResistance": 330,
        "whiteCurrentCurve": "white_SMD_LED_2835",
        "segmentsPerMeter": 40,
        "ledsInSeriesPerSegmentAndColor": 6
      }
    }
  }
});
