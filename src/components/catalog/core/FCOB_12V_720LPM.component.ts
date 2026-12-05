import { defineComponent } from '../defineComponent';

export default defineComponent({
  "schemaVersion": 1,
  "source": {
    "type": "core"
  },
  "component": {
    "id": "FCOB_12V_720LPM",
    "version": 1,
    "display": {
      "name": "compData.FCOB_12V_720LPM.name",
      "descriptionShort": "compData.FCOB_12V_720LPM.descriptionShort",
      "description": "compData.FCOB_12V_720LPM.description",
      "group": "led",
      "showName": true
    },
    "geometry": {
      "image": {
        "url": "./FCOB_12V_720LPM.svg",
        "width": 107,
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
      "lengthStep": 0.05
    },
    "handles": [
      {
        "id": "12V_start",
        "name": "12V pin",
        "description": "12V supply input",
        "type": "source",
        "x": 2.7,
        "y": 2,
        "xalign": "start",
        "yalign": "start",
        "width": 5.5,
        "height": 3.2,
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
          "toleranceMin": 10,
          "toleranceMax": 12
        },
        "Imax": 10,
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "DATA_start",
        "name": "DATA input",
        "description": "",
        "type": "source",
        "x": 2.7,
        "y": 19,
        "xalign": "start",
        "yalign": "start",
        "width": 5.5,
        "height": 3.2,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "dig_in"
        ],
        "voltage": {
          "toleranceMin": 4.5,
          "toleranceMax": 5.2
        },
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "mustBeConnected": true,
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "GND_start",
        "name": "GND pin",
        "description": "",
        "type": "source",
        "x": 2.7,
        "y": 22.8,
        "xalign": "start",
        "yalign": "start",
        "width": 5.5,
        "height": 3.2,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "black",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "gnd"
        ],
        "voltage": {},
        "Imax": 10,
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "12V_end",
        "name": "12V pin",
        "description": "12V supply input",
        "type": "source",
        "x": 2.7,
        "y": 2,
        "xalign": "end",
        "yalign": "start",
        "width": 5.5,
        "height": 3.2,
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
          "toleranceMin": 10,
          "toleranceMax": 12
        },
        "Imax": 10,
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "DATA_end",
        "name": "DATA output",
        "description": "",
        "type": "source",
        "x": 2.7,
        "y": 19,
        "xalign": "end",
        "yalign": "start",
        "width": 5.5,
        "height": 3.2,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "dig_out"
        ],
        "voltage": {
          "out": 5,
          "toleranceMin": 4.5,
          "toleranceMax": 5.2
        },
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "GND_end",
        "name": "GND pin",
        "description": "",
        "type": "source",
        "x": 2.7,
        "y": 22.8,
        "xalign": "end",
        "yalign": "start",
        "width": 5.5,
        "height": 3.2,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "black",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "gnd"
        ],
        "voltage": {},
        "Imax": 10,
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "12V_middle",
        "name": "12V pin",
        "description": "12V supply input",
        "type": "source",
        "x": 0,
        "y": 2,
        "xalign": "start",
        "yalign": "start",
        "width": 11,
        "height": 3.2,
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
          "toleranceMin": 10,
          "toleranceMax": 12
        },
        "Imax": 10,
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "repeated": true,
          "repeatAtFirst": false
        }
      },
      {
        "id": "DATA_middle",
        "name": "DATA",
        "description": "",
        "type": "source",
        "x": 0,
        "y": 19,
        "xalign": "start",
        "yalign": "start",
        "width": 11,
        "height": 3.2,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "not_connected"
        ],
        "voltage": {
          "toleranceMin": 4.5,
          "toleranceMax": 5.2
        },
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "repeated": true,
          "repeatAtFirst": false
        }
      },
      {
        "id": "GND_middle",
        "name": "GND pin",
        "description": "GND",
        "type": "source",
        "x": 0,
        "y": 22.8,
        "xalign": "start",
        "yalign": "start",
        "width": 11,
        "height": 3.2,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "black",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "gnd"
        ],
        "voltage": {},
        "Imax": 10,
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
          "type": "digitalLed",
          "terminals": {
            "supplyIn": "12V_start",
            "supplyOut": "12V_end",
            "gndIn": "GND_start",
            "gndOut": "GND_end"
          },
          "parameters": {
            "supplyResistanceOhm": {
              "ledSimulationOption": "supplyResistance"
            },
            "gndResistanceOhm": {
              "ledSimulationOption": "gndResistance"
            },
            "ledType": "FCOB_12V_RGB",
            "ledsPerMeter": 240,
            "physLedsPerLogicLed": 12,
            "currentCurve": {
              "ledSimulationOption": "currentCurve"
            }
          }
        }
      ]
    },
    "runtime": {
      "ledSimulationOptions": {
        "supplyResistance": {
          "options": [
            "narrow_fcob_path_good",
            "narrow_fcob_path_typical",
            "narrow_fcob_path_bad",
            "bright_fcob_path_good",
            "bright_fcob_path_typical",
            "bright_fcob_path_bad"
          ],
          "recommended": "bright_fcob_path_good"
        },
        "gndResistance": {
          "options": [
            "narrow_fcob_path_good",
            "narrow_fcob_path_typical",
            "narrow_fcob_path_bad",
            "bright_fcob_path_good",
            "bright_fcob_path_typical",
            "bright_fcob_path_bad"
          ],
          "recommended": "narrow_fcob_path_good"
        },
        "currentCurve": {
          "options": [
            "ws28xx_fcob_rgb_12v_720lpm_typical"
          ],
          "recommended": "ws28xx_fcob_rgb_12v_720lpm_typical"
        }
      },
      "ledSimulationOptionValues": {
        "supplyResistance": "bright_fcob_path_good",
        "gndResistance": "narrow_fcob_path_good",
        "currentCurve": "ws28xx_fcob_rgb_12v_720lpm_typical"
      }
    }
  }
});
