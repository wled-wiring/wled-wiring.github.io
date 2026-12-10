import { defineComponent } from '../defineComponent';

export default defineComponent({
  "schemaVersion": 1,
  "source": {
    "type": "core"
  },
  "component": {
    "id": "WS2815_12V_96LPM",
    "version": 1,
    "display": {
      "name": "compData.WS2815_12V_96LPM.name",
      "descriptionShort": "compData.WS2815_12V_96LPM.descriptionShort",
      "description": "compData.WS2815_12V_96LPM.description",
      "group": "led",
      "showName": true
    },
    "geometry": {
      "image": {
        "url": "./WS2815_12V_96LPM.svg",
        "width": 26,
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
      "lengthStep": 0.010417
    },
    "handles": [
      {
        "id": "12V_start",
        "name": "12V pin",
        "description": "12V supply input",
        "type": "source",
        "x": 2.25,
        "y": 22.4,
        "xalign": "start",
        "yalign": "start",
        "width": 4.5,
        "height": 3.8,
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
          "toleranceMin": 8,
          "toleranceMax": 12
        },
        "Imax": 10,
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "left"
        }
      },
      {
        "id": "BACKUP_start",
        "name": "Backup input",
        "description": "Must be tied to GND",
        "type": "source",
        "x": 2.25,
        "y": 9.2,
        "xalign": "start",
        "yalign": "start",
        "width": 4.5,
        "height": 3.8,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "dig_backup_in"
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
        "id": "DATA_start",
        "name": "DATA input",
        "description": "",
        "type": "source",
        "x": 2.25,
        "y": 15.6,
        "xalign": "start",
        "yalign": "start",
        "width": 4.5,
        "height": 3.8,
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
        "x": 2.25,
        "y": 2.6,
        "xalign": "start",
        "yalign": "start",
        "width": 4.5,
        "height": 3.8,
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
        "x": 2.25,
        "y": 22.4,
        "xalign": "end",
        "yalign": "start",
        "width": 4.5,
        "height": 3.8,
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
          "toleranceMin": 8,
          "toleranceMax": 12
        },
        "Imax": 10,
        "maxCrossSectionAbsolute": 0.75,
        
        "behavior": {
          "preferredLineDirection": "right"
        }
      },
      {
        "id": "BACKUP_end",
        "name": "Backup output",
        "description": "",
        "type": "source",
        "x": 2.25,
        "y": 9.2,
        "xalign": "end",
        "yalign": "start",
        "width": 4.5,
        "height": 3.8,
        "postype": "centered",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "dig_backup_out"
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
        "id": "DATA_end",
        "name": "DATA output",
        "description": "",
        "type": "source",
        "x": 2.25,
        "y": 15.6,
        "xalign": "end",
        "yalign": "start",
        "width": 4.5,
        "height": 3.8,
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
        "x": 2.25,
        "y": 2.6,
        "xalign": "end",
        "yalign": "start",
        "width": 4.5,
        "height": 3.8,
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
        "y": 22.4,
        "xalign": "start",
        "yalign": "start",
        "width": 9,
        "height": 3.8,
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
          "toleranceMin": 8,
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
        "id": "BACKUP_middle",
        "name": "Backup",
        "description": "Must be tied to GND",
        "type": "source",
        "x": 0,
        "y": 9.2,
        "xalign": "start",
        "yalign": "start",
        "width": 9,
        "height": 3.8,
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
        "id": "DATA_middle",
        "name": "DATA",
        "description": "",
        "type": "source",
        "x": 0,
        "y": 15.6,
        "xalign": "start",
        "yalign": "start",
        "width": 9,
        "height": 3.8,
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
        "y": 2.6,
        "xalign": "start",
        "yalign": "start",
        "width": 9,
        "height": 3.8,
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
            "ledType": "WS2815_12V",
            "ledsPerMeter": 96,
            "physLedsPerLogicLed": 1,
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
            "medium_10mm",
            "typical_10mm",
            "poor_10mm"
          ],
          "recommended": "medium_10mm"
        },
        "gndResistance": {
          "options": [
            "medium_10mm",
            "typical_10mm",
            "poor_10mm"
          ],
          "recommended": "medium_10mm"
        },
        "currentCurve": {
          "options": [
            "ws2815_12v_typical"
          ],
          "recommended": "ws2815_12v_typical"
        }
      },
      "ledSimulationOptionValues": {
        "supplyResistance": "medium_10mm",
        "gndResistance": "medium_10mm",
        "currentCurve": "ws2815_12v_typical"
      }
    }
  }
});
