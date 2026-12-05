import { defineComponent } from '../defineComponent';

export default defineComponent({
  "schemaVersion": 1,
  "source": {
    "type": "core"
  },
  "component": {
    "id": "AN_RGB_CCT_48V_90LPM",
    "version": 1,
    "display": {
      "name": "compData.AN_RGB_CCT_48V_90LPM.name",
      "descriptionShort": "compData.AN_RGB_CCT_48V_90LPM.descriptionShort",
      "description": "compData.AN_RGB_CCT_48V_90LPM.description",
      "group": "led",
      "showName": true
    },
    "geometry": {
      "image": {
        "url": "./AN_RGB_CCT_48V_90LPM.svg",
        "width": 417,
        "height": 30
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
      "lengthStep": 0.16667
    },
    "handles": [
      {
        "id": "48V_start",
        "name": "48V (+)",
        "description": "+48V supply",
        "type": "source",
        "x": 2.75,
        "y": 3,
        "xalign": "start",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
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
          "toleranceMin": 40,
          "toleranceMax": 48
        },
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "R_start",
        "name": "RED",
        "description": "RED (-)",
        "type": "source",
        "x": 2.75,
        "y": 8,
        "xalign": "start",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_R"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "G_start",
        "name": "GREEN",
        "description": "GREEN (-)",
        "type": "source",
        "x": 2.75,
        "y": 13,
        "xalign": "start",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_G"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "B_start",
        "name": "BLUE",
        "description": "BLUE (-)",
        "type": "source",
        "x": 2.75,
        "y": 17,
        "xalign": "start",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_B"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "WW_start",
        "name": "Warm White",
        "description": "Warm White (-)",
        "type": "source",
        "x": 2.75,
        "y": 22,
        "xalign": "start",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_WW"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "W_start",
        "name": "White",
        "description": "White (-)",
        "type": "source",
        "x": 2.75,
        "y": 27,
        "xalign": "start",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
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
        "id": "48V_end",
        "name": "48V (+)",
        "description": "+48V supply",
        "type": "source",
        "x": 2.75,
        "y": 3,
        "xalign": "end",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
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
          "toleranceMin": 40,
          "toleranceMax": 48
        },
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "R_end",
        "name": "RED",
        "description": "RED (-)",
        "type": "source",
        "x": 2.75,
        "y": 8,
        "xalign": "end",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_R"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "G_end",
        "name": "GREEN",
        "description": "GREEN (-)",
        "type": "source",
        "x": 2.75,
        "y": 13,
        "xalign": "end",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_G"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "B_end",
        "name": "BLUE",
        "description": "BLUE (-)",
        "type": "source",
        "x": 2.75,
        "y": 17,
        "xalign": "end",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_B"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "WW_end",
        "name": "Warm White",
        "description": "Warm White (-)",
        "type": "source",
        "x": 2.75,
        "y": 22,
        "xalign": "end",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_WW"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "W_end",
        "name": "White",
        "description": "White (-)",
        "type": "source",
        "x": 2.75,
        "y": 27,
        "xalign": "end",
        "yalign": "start",
        "width": 5.5,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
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
        "id": "48V_middle",
        "name": "48V (+)",
        "description": "+48V supply",
        "type": "source",
        "x": 0,
        "y": 3,
        "xalign": "start",
        "yalign": "start",
        "width": 11,
        "height": 3,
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
          "toleranceMin": 40,
          "toleranceMax": 48
        },
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "repeated": true,
          "repeatAtFirst": false
        }
      },
      {
        "id": "R_middle",
        "name": "RED",
        "description": "RED (-)",
        "type": "source",
        "x": 0,
        "y": 8,
        "xalign": "start",
        "yalign": "start",
        "width": 11,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_R"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "repeated": true,
          "repeatAtFirst": false
        }
      },
      {
        "id": "G_middle",
        "name": "GREEN",
        "description": "GREEN (-)",
        "type": "source",
        "x": 0,
        "y": 13,
        "xalign": "start",
        "yalign": "start",
        "width": 11,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_G"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "repeated": true,
          "repeatAtFirst": false
        }
      },
      {
        "id": "B_middle",
        "name": "BLUE",
        "description": "BLUE (-)",
        "type": "source",
        "x": 0,
        "y": 17,
        "xalign": "start",
        "yalign": "start",
        "width": 11,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_B"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "repeated": true,
          "repeatAtFirst": false
        }
      },
      {
        "id": "WW_middle",
        "name": "Warm White",
        "description": "Warm White (-)",
        "type": "source",
        "x": 0,
        "y": 22,
        "xalign": "start",
        "yalign": "start",
        "width": 11,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "pwm_in_WW"
        ],
        "voltage": {},
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "repeated": true,
          "repeatAtFirst": false
        }
      },
      {
        "id": "W_middle",
        "name": "White",
        "description": "White (-)",
        "type": "source",
        "x": 0,
        "y": 27,
        "xalign": "start",
        "yalign": "start",
        "width": 11,
        "height": 3,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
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
            "supplyIn": "48V_start",
            "supplyOut": "48V_end",
            "R_In": "R_start",
            "R_Out": "R_end",
            "G_In": "G_start",
            "G_Out": "G_end",
            "B_In": "B_start",
            "B_Out": "B_end",
            "WW_In": "WW_start",
            "WW_Out": "WW_end",
            "W_In": "W_start",
            "W_Out": "W_end"
          },
          "parameters": {
            "supplyResistanceOhm": {"analogLedSimulationValue": "supplyResistance"},
            "segmentsPerMeter": {"analogLedSimulationValue": "segmentsPerMeter"},
            "ledsInSeriesPerSegmentAndColor": {"analogLedSimulationValue": "ledsInSeriesPerSegmentAndColor"},
            "redResistanceOhm": {"analogLedSimulationValue": "redResistance"},
            "greenResistanceOhm": {"analogLedSimulationValue": "greenResistance"},
            "blueResistanceOhm": {"analogLedSimulationValue": "blueResistance"},
            "warmWhiteResistanceOhm": {"analogLedSimulationValue": "warmWhiteResistance"},
            "whiteResistanceOhm": {"analogLedSimulationValue": "whiteResistance"},
            "redSeriesResistanceOhm": {"analogLedSimulationValue": "redSeriesResistance"},
            "greenSeriesResistanceOhm": {"analogLedSimulationValue": "greenSeriesResistance"},
            "blueSeriesResistanceOhm": {"analogLedSimulationValue": "blueSeriesResistance"},
            "warmWhiteSeriesResistanceOhm": {"analogLedSimulationValue": "warmWhiteSeriesResistance"},
            "whiteSeriesResistanceOhm": {"analogLedSimulationValue": "whiteSeriesResistance"},
            "redCurrentCurve": {"analogLedSimulationValue": "redCurrentCurve"},
            "greenCurrentCurve": {"analogLedSimulationValue": "greenCurrentCurve"},
            "blueCurrentCurve": {"analogLedSimulationValue": "blueCurrentCurve"},
            "warmWhiteCurrentCurve": {"analogLedSimulationValue": "warmWhiteCurrentCurve"},
            "whiteCurrentCurve": {"analogLedSimulationValue": "whiteCurrentCurve"}
          }
        }
      ]
    },
    "runtime": {
      "analogLedSimulationInputs": {
        "supplyResistance": {"kind": "resistanceOhmPerMeter", "range": {"minValueOhmPerMeter": 0.05, "maxValueOhmPerMeter": 1, "recommendedValueOhmPerMeter": 0.18}},
        "redResistance": {"kind": "resistanceOhmPerMeter", "range": {"minValueOhmPerMeter": 0.05, "maxValueOhmPerMeter": 1, "recommendedValueOhmPerMeter": 0.195}},
        "greenResistance": {"kind": "resistanceOhmPerMeter", "range": {"minValueOhmPerMeter": 0.05, "maxValueOhmPerMeter": 1, "recommendedValueOhmPerMeter": 0.195}},
        "blueResistance": {"kind": "resistanceOhmPerMeter", "range": {"minValueOhmPerMeter": 0.05, "maxValueOhmPerMeter": 1, "recommendedValueOhmPerMeter": 0.195}},
        "warmWhiteResistance": {"kind": "resistanceOhmPerMeter", "range": {"minValueOhmPerMeter": 0.05, "maxValueOhmPerMeter": 1, "recommendedValueOhmPerMeter": 0.18}},
        "whiteResistance": {"kind": "resistanceOhmPerMeter", "range": {"minValueOhmPerMeter": 0.05, "maxValueOhmPerMeter": 1, "recommendedValueOhmPerMeter": 0.195}},
        "redSeriesResistance": {"kind": "resistanceOhm", "range": {"minValueOhm": 62, "maxValueOhm": 2200, "recommendedValueOhm": 1360}},
        "greenSeriesResistance": {"kind": "resistanceOhm", "range": {"minValueOhm": 62, "maxValueOhm": 2200, "recommendedValueOhm": 240}},
        "blueSeriesResistance": {"kind": "resistanceOhm", "range": {"minValueOhm": 62, "maxValueOhm": 2200, "recommendedValueOhm": 240}},
        "warmWhiteSeriesResistance": {"kind": "resistanceOhm", "range": {"minValueOhm": 62, "maxValueOhm": 2200, "recommendedValueOhm": 240}},
        "whiteSeriesResistance": {"kind": "resistanceOhm", "range": {"minValueOhm": 62, "maxValueOhm": 2200, "recommendedValueOhm": 240}},
        "redCurrentCurve": {"kind": "currentCurve", "options": ["red_SMD_RGBWW_LED_5050"], "recommended": "red_SMD_RGBWW_LED_5050"},
        "greenCurrentCurve": {"kind": "currentCurve", "options": ["green_SMD_RGBWW_LED_5050"], "recommended": "green_SMD_RGBWW_LED_5050"},
        "blueCurrentCurve": {"kind": "currentCurve", "options": ["blue_SMD_RGBWW_LED_5050"], "recommended": "blue_SMD_RGBWW_LED_5050"},
        "warmWhiteCurrentCurve": {"kind": "currentCurve", "options": ["warmWhite_SMD_RGBWW_LED_5050"], "recommended": "warmWhite_SMD_RGBWW_LED_5050"},
        "whiteCurrentCurve": {"kind": "currentCurve", "options": ["white_SMD_RGBWW_LED_5050"], "recommended": "white_SMD_RGBWW_LED_5050"},
        "segmentsPerMeter": {"kind": "integer", "min": 1, "max": 100, "recommended": 6},
        "ledsInSeriesPerSegmentAndColor": {"kind": "integer", "min": 1, "max": 20, "recommended": 14}
      },
      "analogLedSimulationValues": {
        "supplyResistance": 0.18,
        "redResistance": 0.195,
        "greenResistance": 0.195,
        "blueResistance": 0.195,
        "warmWhiteResistance": 0.18,
        "whiteResistance": 0.195,
        "redSeriesResistance": 1360,
        "greenSeriesResistance": 240,
        "blueSeriesResistance": 240,
        "warmWhiteSeriesResistance": 240,
        "whiteSeriesResistance": 240,
        "redCurrentCurve": "red_SMD_RGBWW_LED_5050",
        "greenCurrentCurve": "green_SMD_RGBWW_LED_5050",
        "blueCurrentCurve": "blue_SMD_RGBWW_LED_5050",
        "warmWhiteCurrentCurve": "warmWhite_SMD_RGBWW_LED_5050",
        "whiteCurrentCurve": "white_SMD_RGBWW_LED_5050",
        "segmentsPerMeter": 6,
        "ledsInSeriesPerSegmentAndColor": 14
      }
    }
  }
});
