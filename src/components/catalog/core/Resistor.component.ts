import { defineComponent } from '../defineComponent';

export default defineComponent({
  "schemaVersion": 1,
  "source": {
    "type": "core"
  },
  "component": {
    "id": "Resistor",
    "version": 1,
    "display": {
      "name": "compData.Resistor.name",
      "descriptionShort": "compData.Resistor.descriptionShort",
      "description": "compData.Resistor.description",
      "group": "electronics"
    },
    "geometry": {
      "image": {
        "url": "./Resistor.svg",
        "width": 74,
        "height": 26
      },
      "rotation": 0,
      "rotatable": true,
      "resizableX": false,
      "borderWidth": 2,
      "nodeOrigin": [
        0.5,
        0.5
      ]
    },
    "handles": [
      {
        "id": "1",
        "name": "1",
        "description": "Terminal 1",
        "type": "source",
        "x": 5.5,
        "y": 13,
        "xalign": "start",
        "yalign": "start",
        "width": 10,
        "height": 4,
        "postype": "left",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "passive"
        ],
        "voltage": {
          "out": 0,
          "toleranceMin": 0,
          "toleranceMax": 250
        },
        "behavior": {
          "mustBeConnected": true,
          "preferredLineWidth": 1
        }
      },
      {
        "id": "2",
        "name": "2",
        "description": "Terminal 2",
        "type": "source",
        "x": 69,
        "y": 13,
        "xalign": "start",
        "yalign": "start",
        "width": 10,
        "height": 4,
        "postype": "right",
        "position": "left",
        "border": {
          "type": "dotted",
          "color": "green",
          "lineWidth": 0.8,
          "radius": "30%"
        },
        "functions": [
          "passive"
        ],
        "voltage": {
          "out": 0,
          "toleranceMin": 0,
          "toleranceMax": 250
        },
        "behavior": {
          "mustBeConnected": true,
          "preferredLineWidth": 1
        }
      }
    ],
    "fields": [
      {
        "id": "NominalValue",
        "type": "select",
        "name": "R",
        "selectedValue": 100,
        "unit": "Ohm",
        "options": [
          {
            "value": 1,
            "label": "1.0 Ohm",
            "image": {
              "url": "./resistor-bands/R_10_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1.2,
            "label": "1.2 Ohm",
            "image": {
              "url": "./resistor-bands/R_12_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1.5,
            "label": "1.5 Ohm",
            "image": {
              "url": "./resistor-bands/R_15_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1.8,
            "label": "1.8 Ohm",
            "image": {
              "url": "./resistor-bands/R_18_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 2.2,
            "label": "2.2 Ohm",
            "image": {
              "url": "./resistor-bands/R_22_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 2.7,
            "label": "2.7 Ohm",
            "image": {
              "url": "./resistor-bands/R_27_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 3.3,
            "label": "3.3 Ohm",
            "image": {
              "url": "./resistor-bands/R_33_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 3.9,
            "label": "3.9 Ohm",
            "image": {
              "url": "./resistor-bands/R_39_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 4.7,
            "label": "4.7 Ohm",
            "image": {
              "url": "./resistor-bands/R_47_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 5.6,
            "label": "5.6 Ohm",
            "image": {
              "url": "./resistor-bands/R_56_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 6.8,
            "label": "6.8 Ohm",
            "image": {
              "url": "./resistor-bands/R_68_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 8.2,
            "label": "8.2 Ohm",
            "image": {
              "url": "./resistor-bands/R_82_m1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 10,
            "label": "10 Ohm",
            "image": {
              "url": "./resistor-bands/R_10_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 12,
            "label": "12 Ohm",
            "image": {
              "url": "./resistor-bands/R_12_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 15,
            "label": "15 Ohm",
            "image": {
              "url": "./resistor-bands/R_15_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 18,
            "label": "18 Ohm",
            "image": {
              "url": "./resistor-bands/R_18_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 22,
            "label": "22 Ohm",
            "image": {
              "url": "./resistor-bands/R_22_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 27,
            "label": "27 Ohm",
            "image": {
              "url": "./resistor-bands/R_27_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 33,
            "label": "33 Ohm",
            "image": {
              "url": "./resistor-bands/R_33_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 39,
            "label": "39 Ohm",
            "image": {
              "url": "./resistor-bands/R_39_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 47,
            "label": "47 Ohm",
            "image": {
              "url": "./resistor-bands/R_47_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 56,
            "label": "56 Ohm",
            "image": {
              "url": "./resistor-bands/R_56_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 68,
            "label": "68 Ohm",
            "image": {
              "url": "./resistor-bands/R_68_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 82,
            "label": "82 Ohm",
            "image": {
              "url": "./resistor-bands/R_82_0.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 100,
            "label": "100 Ohm",
            "image": {
              "url": "./resistor-bands/R_10_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 120,
            "label": "120 Ohm",
            "image": {
              "url": "./resistor-bands/R_12_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 150,
            "label": "150 Ohm",
            "image": {
              "url": "./resistor-bands/R_15_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 180,
            "label": "180 Ohm",
            "image": {
              "url": "./resistor-bands/R_18_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 220,
            "label": "220 Ohm",
            "image": {
              "url": "./resistor-bands/R_22_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 270,
            "label": "270 Ohm",
            "image": {
              "url": "./resistor-bands/R_27_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 330,
            "label": "330 Ohm",
            "image": {
              "url": "./resistor-bands/R_33_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 390,
            "label": "390 Ohm",
            "image": {
              "url": "./resistor-bands/R_39_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 470,
            "label": "470 Ohm",
            "image": {
              "url": "./resistor-bands/R_47_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 560,
            "label": "560 Ohm",
            "image": {
              "url": "./resistor-bands/R_56_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 680,
            "label": "680 Ohm",
            "image": {
              "url": "./resistor-bands/R_68_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 820,
            "label": "820 Ohm",
            "image": {
              "url": "./resistor-bands/R_82_1.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1000,
            "label": "1.0 kOhm",
            "image": {
              "url": "./resistor-bands/R_10_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1200,
            "label": "1.2 kOhm",
            "image": {
              "url": "./resistor-bands/R_12_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1500,
            "label": "1.5 kOhm",
            "image": {
              "url": "./resistor-bands/R_15_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1800,
            "label": "1.8 kOhm",
            "image": {
              "url": "./resistor-bands/R_18_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 2200,
            "label": "2.2 kOhm",
            "image": {
              "url": "./resistor-bands/R_22_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 2700,
            "label": "2.7 kOhm",
            "image": {
              "url": "./resistor-bands/R_27_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 3300,
            "label": "3.3 kOhm",
            "image": {
              "url": "./resistor-bands/R_33_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 3900,
            "label": "3.9 kOhm",
            "image": {
              "url": "./resistor-bands/R_39_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 4700,
            "label": "4.7 kOhm",
            "image": {
              "url": "./resistor-bands/R_47_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 5600,
            "label": "5.6 kOhm",
            "image": {
              "url": "./resistor-bands/R_56_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 6800,
            "label": "6.8 kOhm",
            "image": {
              "url": "./resistor-bands/R_68_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 8200,
            "label": "8.2 kOhm",
            "image": {
              "url": "./resistor-bands/R_82_2.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 10000,
            "label": "10 kOhm",
            "image": {
              "url": "./resistor-bands/R_10_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 12000,
            "label": "12 kOhm",
            "image": {
              "url": "./resistor-bands/R_12_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 15000,
            "label": "15 kOhm",
            "image": {
              "url": "./resistor-bands/R_15_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 18000,
            "label": "18 kOhm",
            "image": {
              "url": "./resistor-bands/R_18_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 22000,
            "label": "22 kOhm",
            "image": {
              "url": "./resistor-bands/R_22_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 27000,
            "label": "27 kOhm",
            "image": {
              "url": "./resistor-bands/R_27_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 33000,
            "label": "33 kOhm",
            "image": {
              "url": "./resistor-bands/R_33_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 39000,
            "label": "39 kOhm",
            "image": {
              "url": "./resistor-bands/R_39_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 47000,
            "label": "47 kOhm",
            "image": {
              "url": "./resistor-bands/R_47_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 56000,
            "label": "56 kOhm",
            "image": {
              "url": "./resistor-bands/R_56_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 68000,
            "label": "68 kOhm",
            "image": {
              "url": "./resistor-bands/R_68_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 82000,
            "label": "82 kOhm",
            "image": {
              "url": "./resistor-bands/R_82_3.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 100000,
            "label": "100 kOhm",
            "image": {
              "url": "./resistor-bands/R_10_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 120000,
            "label": "120 kOhm",
            "image": {
              "url": "./resistor-bands/R_12_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 150000,
            "label": "150 kOhm",
            "image": {
              "url": "./resistor-bands/R_15_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 180000,
            "label": "180 kOhm",
            "image": {
              "url": "./resistor-bands/R_18_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 220000,
            "label": "220 kOhm",
            "image": {
              "url": "./resistor-bands/R_22_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 270000,
            "label": "270 kOhm",
            "image": {
              "url": "./resistor-bands/R_27_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 330000,
            "label": "330 kOhm",
            "image": {
              "url": "./resistor-bands/R_33_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 390000,
            "label": "390 kOhm",
            "image": {
              "url": "./resistor-bands/R_39_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 470000,
            "label": "470 kOhm",
            "image": {
              "url": "./resistor-bands/R_47_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 560000,
            "label": "560 kOhm",
            "image": {
              "url": "./resistor-bands/R_56_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 680000,
            "label": "680 kOhm",
            "image": {
              "url": "./resistor-bands/R_68_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 820000,
            "label": "820 kOhm",
            "image": {
              "url": "./resistor-bands/R_82_4.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1000000,
            "label": "1.0 MOhm",
            "image": {
              "url": "./resistor-bands/R_10_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1200000,
            "label": "1.2 MOhm",
            "image": {
              "url": "./resistor-bands/R_12_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1500000,
            "label": "1.5 MOhm",
            "image": {
              "url": "./resistor-bands/R_15_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 1800000,
            "label": "1.8 MOhm",
            "image": {
              "url": "./resistor-bands/R_18_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 2200000,
            "label": "2.2 MOhm",
            "image": {
              "url": "./resistor-bands/R_22_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 2700000,
            "label": "2.7 MOhm",
            "image": {
              "url": "./resistor-bands/R_27_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 3300000,
            "label": "3.3 MOhm",
            "image": {
              "url": "./resistor-bands/R_33_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 3900000,
            "label": "3.9 MOhm",
            "image": {
              "url": "./resistor-bands/R_39_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 4700000,
            "label": "4.7 MOhm",
            "image": {
              "url": "./resistor-bands/R_47_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 5600000,
            "label": "5.6 MOhm",
            "image": {
              "url": "./resistor-bands/R_56_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 6800000,
            "label": "6.8 MOhm",
            "image": {
              "url": "./resistor-bands/R_68_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 8200000,
            "label": "8.2 MOhm",
            "image": {
              "url": "./resistor-bands/R_82_5.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 10000000,
            "label": "10 MOhm",
            "image": {
              "url": "./resistor-bands/R_10_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 12000000,
            "label": "12 MOhm",
            "image": {
              "url": "./resistor-bands/R_12_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 15000000,
            "label": "15 MOhm",
            "image": {
              "url": "./resistor-bands/R_15_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 18000000,
            "label": "18 MOhm",
            "image": {
              "url": "./resistor-bands/R_18_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 22000000,
            "label": "22 MOhm",
            "image": {
              "url": "./resistor-bands/R_22_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 27000000,
            "label": "27 MOhm",
            "image": {
              "url": "./resistor-bands/R_27_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 33000000,
            "label": "33 MOhm",
            "image": {
              "url": "./resistor-bands/R_33_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 39000000,
            "label": "39 MOhm",
            "image": {
              "url": "./resistor-bands/R_39_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 47000000,
            "label": "47 MOhm",
            "image": {
              "url": "./resistor-bands/R_47_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 56000000,
            "label": "56 MOhm",
            "image": {
              "url": "./resistor-bands/R_56_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 68000000,
            "label": "68 MOhm",
            "image": {
              "url": "./resistor-bands/R_68_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 82000000,
            "label": "82 MOhm",
            "image": {
              "url": "./resistor-bands/R_82_6.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 100000000,
            "label": "100 MOhm",
            "image": {
              "url": "./resistor-bands/R_10_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 120000000,
            "label": "120 MOhm",
            "image": {
              "url": "./resistor-bands/R_12_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 150000000,
            "label": "150 MOhm",
            "image": {
              "url": "./resistor-bands/R_15_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 180000000,
            "label": "180 MOhm",
            "image": {
              "url": "./resistor-bands/R_18_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 220000000,
            "label": "220 MOhm",
            "image": {
              "url": "./resistor-bands/R_22_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 270000000,
            "label": "270 MOhm",
            "image": {
              "url": "./resistor-bands/R_27_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 330000000,
            "label": "330 MOhm",
            "image": {
              "url": "./resistor-bands/R_33_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 390000000,
            "label": "390 MOhm",
            "image": {
              "url": "./resistor-bands/R_39_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 470000000,
            "label": "470 MOhm",
            "image": {
              "url": "./resistor-bands/R_47_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 560000000,
            "label": "560 MOhm",
            "image": {
              "url": "./resistor-bands/R_56_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 680000000,
            "label": "680 MOhm",
            "image": {
              "url": "./resistor-bands/R_68_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          },
          {
            "value": 820000000,
            "label": "820 MOhm",
            "image": {
              "url": "./resistor-bands/R_82_7.svg",
              "width": 74,
              "height": 26
            },
            "x": 0,
            "y": 0
          }
        ],
        "ui": {
          "displayName": false,
          "customImage": true,
          "color": "black",
          "fieldWidth": 100,
          "hide": false,
          "showNameIfSelected": false
        }
      }
    ],
    "simulation": {
      "version": 1,
      "elements": [
        {
          "id": "resistor",
          "type": "resistor",
          "terminals": {
            "a": "1",
            "b": "2"
          },
          "parameters": {
            "resistanceOhm": {
              "select": "NominalValue"
            }
          }
        }
      ]
    },
    "runtime": {
      "inputFieldsBox": {
        "x": 37,
        "y": 32,
        "borderType": "transparent",
        "borderColor": "black",
        "borderLineWidth": 0,
        "borderRadius": "0%",
        "backgroundColor": "transparent",
        "rotate180only": true
      }
    }
  }
});
