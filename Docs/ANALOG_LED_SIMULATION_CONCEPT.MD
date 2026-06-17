# Konzept: Simulation analoger LED-Streifen

## Zielbild

Analoge LED-Streifen sollen in die bestehende DC-Simulation integriert werden, ohne die bereits implementierte Simulation digitaler LED-Streifen zu beeinflussen. Analoge LED-Streifen unterscheiden sich fundamental von digitalen: Sie haben keine integrierten Controller-ICs, sondern bestehen aus LED-Dioden in Reihenschaltung mit Vorwiderstaenden, gesteuert ueber Low-Side-Switch PWM-Controller.

Die Simulation berechnet DC-Mittelwertstroeme und -spannungen, wobei PWM ueber einen Duty-Cycle-Faktor in RMS-Werte umgerechnet wird.

## Abgrenzung zu digitalen LED-Streifen

| Aspekt | Digital | Analog |
|--------|---------|--------|
| Elementtyp | `digitalLed` | `analogLed` (neu) |
| Strommodell | Sigmoid-Kennlinie pro logischer LED | Shockley-Diode + Rs pro LED |
| Kanäle | Ein Strompfad (alle Farben intern) | Separater Strompfad pro Farbe |
| Terminals | 4 (`supplyIn`, `supplyOut`, `gndIn`, `gndOut`) | 2 + 2*C (C = Anzahl Farben) |
| Segmentierung | `physLengths` + `ledsPerMeter` / `physLedsPerLogicLed` | `physLengths` + `segmentsPerMeter` |
| Steuerung | Integrierte ICs (Datenleitung) | Externe PWM-Controller (Low-Side-Switch) |
| Simulationsoptionen | `ledSimulationOptions` (Dropdown-Auswahl) | `analogLedSimulationOptions`: Widerstände = Zahlenfeld mit Bereich, Kennlinien = Dropdown-Auswahl. Alles ueber Simulations-Dialog. |

## Elektrisches Modell eines Analog-LED-Segments

### Aufbau

Ein Segment eines analogen LED-Streifens enthaelt:
- Einen gemeinsamen +V-Pfad (z.B. 12V, 24V, 48V) mit Leitungswiderstand `Rplus`
- Pro Farbe (R, G, B, W, WW) einen Rueckleitungspfad mit:
  - Vorwiderstand `Rv` (z.B. 240 Ohm, kann pro Farbe unterschiedlich sein)
  - N LEDs in Reihenschaltung (N ist gleich fuer alle Farben)
  - Separate GND-Leitung, die ueber einen Low-Side-Switch PWM-gesteuert wird

### Diodengleichung

Jede LED wird durch folgende nichtlineare Gleichung beschrieben:

```
U = I * Rs + (1/k) * ln(I/Is + 1)
```

Wobei:
- `U` = Spannung ueber die LED (in Volt)
- `I` = Strom durch die LED (in Ampere)
- `Rs` = Serienwiderstand der LED (in Ohm), z.B. 7 Ohm
- `k` = Steilheitsparameter (in 1/V), z.B. 18 1/V
- `Is` = Sattigungsstrom (in Ampere), z.B. 6E-25 A

### Vereinfachte Modellierung: Rs + Shockley-Diode

Die Gleichung laesst sich elegant in zwei Teile zerlegen:

```
U = I * Rs  +  (1/k) * ln(I/Is + 1)
    ^^^^^^^     ^^^^^^^^^^^^^^^^^^^^^
    Teil 1              Teil 2
```

**Teil 1** ist ein linearer Serienwiderstand `Rs`. Er wird direkt in die MNA-Matrix gestempelt — keine Iteration noetig.

**Teil 2** ist die ideale Dioden-Spannung. Umgestellt nach `I` ergibt sich die Shockley-Diodengleichung:

```
V_diode = (1/k) * ln(I/Is + 1)
k * V_diode = ln(I/Is + 1)
exp(k * V_diode) = I/Is + 1

=> I = Is * (exp(k * V_diode) - 1)
```

**Modell pro LED:** Serienwiderstand `Rs` (linear) + Shockley-Diode in Reihe (nichtlinear).

```
        Rs (linear)       Diode (Shockley)
  +--[VVVVVVVV]--+--[>|]--- -
                  |
            V_diode
```

Dieses Zerlegen hat mehrere Vorteile:
- Der Widerstand `Rs` ist linear und wird direkt gestempelt (keine Iteration)
- Die Diodengleichung `I = Is * (exp(k*V) - 1)` ist nach `I` direkt aufloesbar
- Fuer N LEDs in Reihe: N mal `Rs` als ein Gesamtwiderstand `N*Rs` + eine Diode mit `k_eff = k/N` und angepasstem `Is`
- Das bestehende Dioden-Modell im Solver (fuer USB-Dioden) kann wiederverwendet werden

### Solver-Integration der vereinfachten Modellierung

Fuer N LEDs in Reihenschaltung pro Farbkanal:

1. **Serienwiderstand:** `R_leds = N * Rs` wird als einzelner linearer Widerstand gestempelt
2. **Diode:** Eine Shockley-Diode mit Parametern:
   - `Is_eff = Is` (bleibt gleich)
   - `k_eff = k` (bleibt gleich)
   - Die Spannung ueber die Diode ist: `V_diode = V_total - I * R_leds - I * Rv`

Alternativ, wenn der Solver die Diode als Stromquelle `I = f(V)` behandelt:

```
V_diode = V(supplyOut) - V({color}Out) - I * (N*Rs + Rv)
I = Is * (exp(k * V_diode) - 1)
```

Da `I` auf beiden Seiten vorkommt, wird iterativ geloest:
1. Startwert: `I_0 = 0`
2. `V_diode_n = V_total - I_n * (N*Rs + Rv)`
3. `I_{n+1} = Is * (exp(k * V_diode_n) - 1)`
4. Konvergenz bei `|I_{n+1} - I_n| < 0.000005 A`

Diese Iteration konvergiert typisch in 3-5 Schritten, da die Exponentialfunktion bei realen LED-Spannungen schnell steigt.

**Praktisch:** Der Solver stempelt pro Farbkanal und Segment:
- Einen Widerstand `R_total = N * Rs + Rv` (linear, direkt gestempelt)
- Eine nichtlineare Stromsenke `I = Is * (exp(k * V_diode) - 1)` (iterativ)

Wobei `V_diode = V(supplyOut) - V({color}Out) - I * R_total` jeweils nach der linearen Loesung aktualisiert wird.

### Segmentmodell als Mehrtor

Ein Segment wird als Mehrtor mit folgenden Anschlüssen modelliert:

```
Vin+  ----[Rplus]---- Vout+
                        |
                [N*Rs + Rv] (linear) + [Shockley-Diode] (pro Farbe)
                        |
Vout- (pro Farbe) ------+
```

**Terminals pro Segment:**
- `supplyIn` (+V Eingang)
- `supplyOut` (+V Ausgang)
- Pro Farbe `c` (R, G, B, W, WW):
  - `{color}In` (GND/Rueckleitung Eingang)
  - `{color}Out` (GND/Rueckleitung Ausgang)

**Interne Struktur pro Segment:**
- Widerstand `Rplus` zwischen `supplyIn` und `supplyOut`
- Pro Farbe `c`:
  - Zwischen `supplyOut` und `{color}Out`: linearer Widerstand `R_total = N * Rs_c + Rv_c` + Shockley-Diode `I = Is * (exp(k*V) - 1)`
  - Der Widerstand ist linear und wird direkt gestempelt
  - Die Diode wird iterativ als nichtlineare Stromsenke behandelt

**Beispiel RGB-Streifen (8-Tor):**
```
Terminals: supplyIn, supplyOut, R_In, R_Out, G_In, G_Out, B_In, B_Out
Interne Elemente:
  - Rplus: Widerstand supplyIn -> supplyOut
  - R-Pfad: (N*Rs_R + Rv_R) als Widerstand + Shockley-Diode (zwischen supplyOut und R_Out), Serienwiderstand R_In -> R_Out
  - G-Pfad: (N*Rs_G + Rv_G) als Widerstand + Shockley-Diode (zwischen supplyOut und G_Out), Serienwiderstand G_In -> G_Out
  - B-Pfad: (N*Rs_B + Rv_B) als Widerstand + Shockley-Diode (zwischen supplyOut und B_Out), Serienwiderstand B_In -> B_Out
```

**Beispiel einfarbiger Weiß-Streifen (4-Tor):**
```
Terminals: supplyIn, supplyOut, W_In, W_Out
Interne Elemente:
  - Rplus: Widerstand supplyIn -> supplyOut
  - W-Pfad: (N*Rs_W + Rv_W) als Widerstand + Shockley-Diode (zwischen supplyOut und W_Out), Serienwiderstand W_In -> W_Out
```

### Segmentparameter

**Global (fuer alle Farben):**
- `supplyResistanceOhm` (Rplus): Leitungswiderstand des +V-Pfades pro Meter
- `segmentsPerMeter`: Anzahl Segmente pro Meter
- `ledsInSeriesPerSegmentAndColor`: Anzahl LEDs in Reihenschaltung pro Segment und Farbe (N)

**Pro Farbe `c` (R, G, B, W, WW):**
- `Rs_c`: Serienwiderstand der LED-Diode (Ohm)
- `k_c`: Steilheitsparameter (1/V)
- `Is_c`: Sattigungsstrom (A)
- `Rv_c`: Vorwiderstand (Ohm)

## Neuer Elementtyp: `analogLed`

### Definition in `simulationTypes.ts`

```ts
export type AnalogLedColorChannel = "R" | "G" | "B" | "W" | "WW";

export type AnalogLedSimulationElementUse = ComponentSimulationElementBase<
  "analogLed",
  // Terminals: supplyIn, supplyOut, dann pro Farbe {color}In, {color}Out
  Record<string, string>,
  {
    supplyResistanceOhm: SimulationParameterRef;
    segmentsPerMeter: SimulationParameterRef;
    ledsInSeriesPerSegmentAndColor: SimulationParameterRef;
    // Pro Farbe: Rs, k, Is, Rv
    [key: string]: SimulationParameterRef;
  }
>;
```

Die Terminals werden dynamisch aus der Anzahl der Farben erzeugt:
- `supplyIn`, `supplyOut` (immer vorhanden)
- Pro Farbe: `{color}In`, `{color}Out` (z.B. `R_In`, `R_Out`, `G_In`, `G_Out`)

### Parameterstruktur in Komponentendateien

In der Komponentendatei gibt es zwei getrennte Bereiche:
- `"simulation"` — wird in `normalizeComponent.ts` zu `simdata` auf `ComponentDataType`
- `"runtime"` — bleibt als `runtime` auf `ComponentDataType` (Options-Definitionen + aktuelle Werte)

In `simulation.elements[].parameters` wird alles ueber `{analogLedSimulationOptions: "..."}` referenziert. Die Referenzen werden zur Laufzeit ueber `runtime.analogLedSimulationOptionValues` aufgeloest:

```ts
// In simulation.elements[].parameters:
supplyResistanceOhm: { analogLedSimulationOptions: "supplyResistance" },
redCurrentCurve: { analogLedSimulationOptions: "redCurrentCurve" },

// In runtime.analogLedSimulationOptions:
supplyResistance: { minValueOhmPerMeter: 0.05, maxValueOhmPerMeter: 1, recommendedValueOhmPerMeter: 0.11 },
redCurrentCurve: { options: ["red_SMD_LED_2035", "red_SMD_LED_2020"], recommended: "red_SMD_LED_2035" },

// In runtime.analogLedSimulationOptionValues (vom Nutzer gesetzt):
supplyResistance: 0.11,        // Zahl (Ohm/Meter)
redCurrentCurve: "red_SMD_LED_2035"  // String-ID
```

**UI-Verhalten im Simulations-Dialog:**
- **Widerstände**: Zahlen-Eingabefeld mit Validierung gegen min/max aus `runtime.analogLedSimulationOptions`. Empfohlener Wert als Placeholder/Default.
- **Current Curves**: Auswahlliste mit Optionen aus `runtime.analogLedSimulationOptions` (wie bei digitalen Streifen).

## Simulationsdaten in Komponentendefinitionen

Die Komponentendatei enthaelt `"simulation"` (wird zu `simdata`) und `"runtime"` (bleibt als `runtime`).

### Beispiel: Analog RGB 24V 120 LPM

```json
"simulation": {
  "version": 1,
  "elements": [
    {
      "id": "strip-led",
      "type": "analogLed",
      "terminals": {
        "supplyIn": "24V_start",
        "supplyOut": "24V_end",
        "R_In": "R_start",
        "R_Out": "R_end",
        "G_In": "G_start",
        "G_Out": "G_end",
        "B_In": "B_start",
        "B_Out": "B_end"
      },
      "parameters": {
        "supplyResistanceOhm": { "analogLedSimulationOptions": "supplyResistance" },
        "segmentsPerMeter": 6,
        "ledsInSeriesPerSegmentAndColor": 6,
        "redResistanceOhm": { "analogLedSimulationOptions": "redResistance" },
        "greenResistanceOhm": { "analogLedSimulationOptions": "greenResistance" },
        "blueResistanceOhm": { "analogLedSimulationOptions": "blueResistance" },
        "redSeriesResistanceOhm": { "analogLedSimulationOptions": "redSeriesResistance" },
        "greenSeriesResistanceOhm": { "analogLedSimulationOptions": "greenSeriesResistance" },
        "blueSeriesResistanceOhm": { "analogLedSimulationOptions": "blueSeriesResistance" },
        "redCurrentCurve": { "analogLedSimulationOptions": "redCurrentCurve" },
        "greenCurrentCurve": { "analogLedSimulationOptions": "greenCurrentCurve" },
        "blueCurrentCurve": { "analogLedSimulationOptions": "blueCurrentCurve" }
      }
    }
  ]
},
"runtime": {
  "analogLedSimulationOptions": {
    "supplyResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "redResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "greenResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "blueResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "redSeriesResistance": {
      "minValueOhm": 62,
      "maxValueOhm": 2200,
      "recommendedValueOhm": 560
    },
    "greenSeriesResistance": {
      "minValueOhm": 62,
      "maxValueOhm": 2200,
      "recommendedValueOhm": 330
    },
    "blueSeriesResistance": {
      "minValueOhm": 62,
      "maxValueOhm": 2200,
      "recommendedValueOhm": 330
    },
    "redCurrentCurve": {
      "options": ["red_SMD_LED_2035", "red_SMD_LED_2020"],
      "recommended": "red_SMD_LED_2035"
    },
    "greenCurrentCurve": {
      "options": ["green_SMD_LED_2035"],
      "recommended": "green_SMD_LED_2035"
    },
    "blueCurrentCurve": {
      "options": ["blue_SMD_LED_2035"],
      "recommended": "blue_SMD_LED_2035"
    }
  },
  "analogLedSimulationOptionValues": {
    "supplyResistance": 0.11,
    "redResistance": 0.11,
    "greenResistance": 0.11,
    "blueResistance": 0.11,
    "redSeriesResistance": 560,
    "greenSeriesResistance": 330,
    "blueSeriesResistance": 330,
    "redCurrentCurve": "red_SMD_LED_2035",
    "greenCurrentCurve": "green_SMD_LED_2035",
    "blueCurrentCurve": "blue_SMD_LED_2035"
  }
}
```

### Beispiel: Analog RGB+CCT 48V 90 LPM

```json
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
        "supplyResistanceOhm": { "analogLedSimulationOptions": "supplyResistance" },
        "segmentsPerMeter": 6,
        "ledsInSeriesPerSegmentAndColor": 6,
        "redResistanceOhm": { "analogLedSimulationOptions": "redResistance" },
        "greenResistanceOhm": { "analogLedSimulationOptions": "greenResistance" },
        "blueResistanceOhm": { "analogLedSimulationOptions": "blueResistance" },
        "warmWhiteResistanceOhm": { "analogLedSimulationOptions": "warmWhiteResistance" },
        "whiteResistanceOhm": { "analogLedSimulationOptions": "whiteResistance" },
        "redSeriesResistanceOhm": { "analogLedSimulationOptions": "redSeriesResistance" },
        "greenSeriesResistanceOhm": { "analogLedSimulationOptions": "greenSeriesResistance" },
        "blueSeriesResistanceOhm": { "analogLedSimulationOptions": "blueSeriesResistance" },
        "warmWhiteSeriesResistanceOhm": { "analogLedSimulationOptions": "warmWhiteSeriesResistance" },
        "whiteSeriesResistanceOhm": { "analogLedSimulationOptions": "whiteSeriesResistance" },
        "redCurrentCurve": { "analogLedSimulationOptions": "redCurrentCurve" },
        "greenCurrentCurve": { "analogLedSimulationOptions": "greenCurrentCurve" },
        "blueCurrentCurve": { "analogLedSimulationOptions": "blueCurrentCurve" },
        "warmWhiteCurrentCurve": { "analogLedSimulationOptions": "warmWhiteCurrentCurve" },
        "whiteCurrentCurve": { "analogLedSimulationOptions": "whiteCurrentCurve" }
      }
    }
  ]
},
"runtime": {
  "analogLedSimulationOptions": {
    "supplyResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "redResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "greenResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "blueResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "warmWhiteResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "whiteResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "redSeriesResistance": {
      "minValueOhm": 62,
      "maxValueOhm": 2200,
      "recommendedValueOhm": 560
    },
    "greenSeriesResistance": {
      "minValueOhm": 62,
      "maxValueOhm": 2200,
      "recommendedValueOhm": 330
    },
    "blueSeriesResistance": {
      "minValueOhm": 62,
      "maxValueOhm": 2200,
      "recommendedValueOhm": 330
    },
    "warmWhiteSeriesResistance": {
      "minValueOhm": 62,
      "maxValueOhm": 2200,
      "recommendedValueOhm": 330
    },
    "whiteSeriesResistance": {
      "minValueOhm": 62,
      "maxValueOhm": 2200,
      "recommendedValueOhm": 330
    },
    "redCurrentCurve": {
      "options": ["red_SMD_LED_2035"],
      "recommended": "red_SMD_LED_2035"
    },
    "greenCurrentCurve": {
      "options": ["green_SMD_LED_2035"],
      "recommended": "green_SMD_LED_2035"
    },
    "blueCurrentCurve": {
      "options": ["blue_SMD_LED_2035"],
      "recommended": "blue_SMD_LED_2035"
    },
    "warmWhiteCurrentCurve": {
      "options": ["warmWhite_SMD_LED_2835"],
      "recommended": "warmWhite_SMD_LED_2835"
    },
    "whiteCurrentCurve": {
      "options": ["white_SMD_LED_2835"],
      "recommended": "white_SMD_LED_2835"
    }
  },
  "analogLedSimulationOptionValues": {
    "supplyResistance": 0.11,
    "redResistance": 0.11,
    "greenResistance": 0.11,
    "blueResistance": 0.11,
    "warmWhiteResistance": 0.11,
    "whiteResistance": 0.11,
    "redSeriesResistance": 560,
    "greenSeriesResistance": 330,
    "blueSeriesResistance": 330,
    "warmWhiteSeriesResistance": 330,
    "whiteSeriesResistance": 330,
    "redCurrentCurve": "red_SMD_LED_2035",
    "greenCurrentCurve": "green_SMD_LED_2035",
    "blueCurrentCurve": "blue_SMD_LED_2035",
    "warmWhiteCurrentCurve": "warmWhite_SMD_LED_2835",
    "whiteCurrentCurve": "white_SMD_LED_2835"
  }
}
```

### Beispiel: Analog Weiß 24V 240 LPM

```json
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
        "supplyResistanceOhm": { "analogLedSimulationOptions": "supplyResistance" },
        "segmentsPerMeter": 12,
        "ledsInSeriesPerSegmentAndColor": 6,
        "whiteResistanceOhm": { "analogLedSimulationOptions": "whiteResistance" },
        "whiteSeriesResistanceOhm": { "analogLedSimulationOptions": "whiteSeriesResistance" },
        "whiteCurrentCurve": { "analogLedSimulationOptions": "whiteCurrentCurve" }
      }
    }
  ]
},
"runtime": {
  "analogLedSimulationOptions": {
    "supplyResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "whiteResistance": {
      "minValueOhmPerMeter": 0.05,
      "maxValueOhmPerMeter": 1,
      "recommendedValueOhmPerMeter": 0.11
    },
    "whiteSeriesResistance": {
      "minValueOhm": 62,
      "maxValueOhm": 2200,
      "recommendedValueOhm": 330
    },
    "whiteCurrentCurve": {
      "options": ["white_SMD_LED_2835"],
      "recommended": "white_SMD_LED_2835"
    }
  },
  "analogLedSimulationOptionValues": {
    "supplyResistance": 0.11,
    "whiteResistance": 0.11,
    "whiteSeriesResistance": 330,
    "whiteCurrentCurve": "white_SMD_LED_2835"
  }
}
```

## Analoge LED-Simulationsoptionen

### Neue Datei: `analogLedSimulationOptions.ts`

Analog zu `ledStripSimulationOptions.ts` wird eine neue Datei fuer analoge LED-Optionen erstellt.

**Grundsaetzlicher Unterschied zu digitalen LED-Streifen:**
- **LED-Kennlinien** (Rs, k, Is): Auswaehlbare Optionen wie bei digitalen Streifen
- **Widerstände** (Rplus, Rv): Bereich (min/max) + empfohlener Wert + freie Zahlen-Eingabe durch den Nutzer

**Typen:**

```ts
export type AnalogLedCurrentCurveParameters = {
  rs: number;    // Serienwiderstand (Ohm), z.B. 7
  k: number;     // Steilheitsparameter (1/V), z.B. 18
  is: number;    // Sattigungsstrom (A), z.B. 6e-25
};

// Widerstands-Bereichsdefinition (Ohm/Meter oder Ohm absolut)
export type AnalogLedResistanceRange = {
  minValueOhmPerMeter: number;   // oder minValueOhm fuer absolute Werte
  maxValueOhmPerMeter: number;   // oder maxValueOhm
  recommendedValueOhmPerMeter: number; // oder recommendedValueOhm
};

// Aktuelle Optionstypen
export type AnalogLedSimulationOptionKey =
  | "redCurrentCurve" | "greenCurrentCurve" | "blueCurrentCurve"
  | "warmWhiteCurrentCurve" | "whiteCurrentCurve";

export type AnalogLedCurrentCurveOption = {
  id: string;
  name: string;
  description: string;
  parameters: AnalogLedCurrentCurveParameters;
};
```

**Optionsdefinitionen fuer LED-Kennlinien (auswaehlbar):**

```ts
export const ANALOG_LED_CURRENT_CURVE_OPTIONS: Record<string, AnalogLedCurrentCurveOption> = {
  red_SMD_LED_2035: {
    id: "red_SMD_LED_2035",
    name: "analogLedSimulationOptions.currentCurve.red_SMD_LED_2035.name",
    description: "...",
    parameters: { rs: 7, k: 18, is: 6e-25 },
  },
  red_SMD_LED_2020: {
    id: "red_SMD_LED_2020",
    parameters: { rs: 5, k: 15, is: 1e-24 },
    ...
  },
  green_SMD_LED_2035: {
    id: "green_SMD_LED_2035",
    parameters: { rs: 8, k: 20, is: 5e-25 },
    ...
  },
  blue_SMD_LED_2035: {
    id: "blue_SMD_LED_2035",
    parameters: { rs: 9, k: 22, is: 4e-25 },
    ...
  },
  white_SMD_LED_2835: {
    id: "white_SMD_LED_2835",
    parameters: { rs: 6, k: 16, is: 8e-25 },
    ...
  },
  warmWhite_SMD_LED_2835: {
    id: "warmWhite_SMD_LED_2835",
    parameters: { rs: 6, k: 16, is: 8e-25 },
    ...
  },
};
```

**Widerstände werden NICHT als Optionen definiert, sondern als Bereiche mit empfohlenem Wert. Der Nutzer gibt den Wert frei per Zahlenfeld ein.**

## Segmentierung und Modellaufbau

### Berechnung der Segmentanzahl

Analog zu digitalen LED-Streifen wird die Segmentanzahl aus der physischen Laenge berechnet:

```
segmentCount = round(lengthM * segmentsPerMeter)
```

Wobei `lengthM` die Gesamtlaenge des Streifens aus `physLengths` ist.

### Erweiterung des Modells

Fuer jedes Segment wird ein `analogLed`-Element in das Simulationsmodell eingefuegt. Die Segmente werden in Reihe geschaltet:

```
[Segment 1] --[Segment 2]-- ... --[Segment n]
```

**Interne Verkabelung pro Segment:**
- `supplyOut` von Segment `i` wird mit `supplyIn` von Segment `i+1` verbunden
- Fuer jede Farbe: `{color}Out` von Segment `i` wird mit `{color}In` von Segment `i+1` verbunden

**Widerstandsverteilung pro Segment:**
- `Rplus_segment = supplyResistanceOhmPerMeter / segmentsPerMeter`
- `Rv_segment_c` = direkter Wert aus Vorwiderstands-Option (nicht laengenabhaengig)
- LED-Parameter (Rs, k, Is) sind pro LED gleich

### VirtualPins fuer analoge LED-Streifen

Analog zu digitalen LED-Streifen werden Start-, End- und Middle-Pins als `SimulationVirtualPin` erzeugt:

- `supplyIn` / `supplyOut` -> VirtualPin fuer +V-Spannung
- Pro Farbe: `{color}In` / `{color}Out` -> VirtualPin fuer Farbkanal-Spannung

Middle-Pins werden nur erzeugt, wenn ein passender `physLengths`-Eintrag existiert.

## Solver-Integration

### Stempelung des `analogLed`-Elements

Das `analogLed`-Element wird nicht als einzelnes Element gestempelt, sondern in der `buildSimulationModel`-Phase in seine atomaren Bestandteile zerlegt:

**Pro Segment werden erzeugt:**
1. Ein `resistor`-Element fuer `Rplus` (zwischen `supplyIn` und `supplyOut`)
2. Pro Farbe `c`:
   - Ein `resistor`-Element fuer `R_total_c = N * Rs_c + Rv_c` (Serienwiderstand aller LEDs + Vorwiderstand, linear)
   - Eine nichtlineare Shockley-Dioden-Stromsenke zwischen dem Knoten nach `R_total_c` und `{color}Out`

### Stempelung pro Farbkanal

Der lineare Teil wird direkt in die MNA-Matrix gestempelt:

```
[supplyOut] --[R_total = N*Rs + Rv]-- [Knoten_A] --[Diode]-- [{color}Out]
```

- `R_total` = `N * Rs + Rv` (linearer Widerstand, direkt gestempelt)
- Diode: `I = Is * (exp(k * V_diode) - 1)` (iterative Stromsenke)

Wobei `V_diode = V(Knoten_A) - V({color}Out)`.

### Iteratives Loesungsverfahren

Fuer jeden Farbkanal pro Segment und Solver-Iteration:

1. Lineares System loesen (mit aktuellen Diodenstrom-Werten)
2. Diodenstroeme aktualisieren:
   - `V_diode = V(Knoten_A) - V({color}Out)` aus der aktuellen Loesung
   - `I_new = Is * (exp(k * V_diode) - 1)`
   - Relaxation: `I = 0.35 * I_new + 0.65 * I_old` (wie bei anderen nichtlinearen Elementen)
3. Stromsenke fuer naechste Iteration stempeln

Die Exponentialfunktion konvergiert typisch in 3-5 Schritten fuer realistische LED-Spannungen.

### Nichtlineare Solver-Iteration

Der analoge LED-Strom wird in die bestehende Solver-Iteration integriert:

1. Lineares System loesen (mit aktuellen Stromsenken-Werten)
2. Elemente aktualisieren:
   - PSU-Degradation (bestehend)
   - DCDC-Eingangsstrom (bestehend)
   - Digitale LED-Stroeme (bestehend)
   - **Analoge LED-Stroeme** (neu): Shockley-Diodenstrom fuer jeden Farbkanal jedes Segments
3. Konvergenz pruefen:
   - Maximale Spannungsdifferenz < 0.00005 V (bestehend)
   - Maximale Stromdifferenz digitaler LEDs < 0.000005 A (bestehend)
   - **Maximale Stromdifferenz analoger LEDs < 0.000005 A** (neu)
   - Maximale Stromdifferenz DCDC < 0.000005 A (bestehend)

## Beruecksichtigung der Brightness-Einstellung

### PWM-Duty-Cycle-Berechnung

In der Realitaet wird die Helligkeit analoger LED-Streifen ueber PWM (Pulsweitenmodulation) gesteuert. Die Simulation berechnet DC-Mittelwerte bei 100% Duty Cycle und skaliert die Ergebnisse anschliessend mit dem tatsaechlichen Duty Cycle.

**Umrechnungsformel:**

```
BRI = brightness * 255 / 100

Wenn BRI < 21:
  dutyCycle = BRI / 2300
Sonst:
  dutyCycle = ((BRI + 41) / 296)^3
```

**Beispielwerte:**
| Brightness (%) | BRI | Duty Cycle |
|----------------|-----|------------|
| 0 | 0.00 | 0.000 |
| 1 | 2.55 | 0.001 |
| 10 | 25.50 | 0.011 |
| 50 | 127.50 | 0.184 |
| 100 | 255.00 | 1.000 |

### RMS-Werte

Die Simulation liefert DC-Werte bei 100% Duty Cycle (Spitzenwerte). Fuer die Anzeige werden RMS-Werte berechnet, da PWM ein Rechtecksignal erzeugt:

```
V_rms = V_dc * sqrt(dutyCycle)
I_rms = I_dc * sqrt(dutyCycle)
P_avg = V_dc * I_dc * dutyCycle  (durchschnittliche Leistung)
```

Fuer ein Rechtecksignal gilt: RMS = Spitzenwert * sqrt(Duty Cycle). Das trifft auf Spannung und Strom gleichermaßen zu, da die Last (LED + Widerstand) waehrend der ON-Phase ohmsch reagiert.

### Umsetzung in der Simulation

1. Die Simulation laeuft immer mit `brightness = 100%` (volle Helligkeit)
2. Nach Konvergenz werden alle Strom- und Spannungswerte mit dem berechneten `dutyCycle` skaliert
3. Die Anzeige zeigt immer die skalierten RMS/Mittelwert-Werte
4. Die Brightness-Einstellung wird aus `SimulationSettings.brightnessPercent` uebernommen

## Abhangigkeiten und Abgrenzungen

### Bestehende Elemente, die nicht geandert werden

- `digitalLed`-Elementtyp: Unveraendert
- `ledStripSimulationOptions.ts`: Unveraendert
- `ledCurrentLookups.ts`: Unveraendert
- Solver-Logik fuer digitale LEDs: Unveraendert
- Bestehende `LedSimulationColorMode`: Unveraendert

### Neue Elemente

- `analogLed`-Elementtyp in `simulationTypes.ts`
- `analogLedSimulationOptions.ts` (neue Datei)
- Erweiterung von `buildSimulationModel.ts` fuer analoge LED-Segmentierung
- Erweiterung von `runSimulation.ts` fuer analoge LED-Stromberechnung
- Neue Simulation-Checks fuer analoge LED-Streifen

### Kompatibilitat mit bestehenden Komponenten

Die bestehenden analogen LED-Komponenten (`AN_RGB_24V_120LPM`, `AN_RGB_CCT_48V_90LPM`, `AN_WHITE_24V_240LPM`) erhalten neue `simdata`-Eintraege. Bestehende Handles und Funktionen bleiben unveraendert.

### Erweiterung von `SimulationParameterRef`

Ein neuer Parameter-Referenztyp wird fuer analoge LED-Optionen benoetigt:

```ts
| { analogLedSimulationOptions: string }
```

Dieser verweist auf die in der Komponenteninstanz gespeicherten Werte aus `analogLedSimulationOptionValues`. Er wird sowohl fuer Widerstaende (Zahlenwerte) als auch fuer Current Curves (String-IDs) verwendet. Die Aufloesung erfolgt analog zu `{ledSimulationOption: "..."}` bei digitalen Streifen.

## Erweiterung von `SimulationSettings`

Die bestehenden Einstellungen bleiben unveraendert. Fuer analoge LED-Streifen wird `brightnessPercent` wiederverwendet. Die PWM-Duty-Cycle-Berechnung erfolgt intern.

## Zuordnung LED-Farbmodus zu analogen Kanälen

Die Sidebar-Einstellung "LED-Farbwahl" (`SimulationSettings.ledColorMode`) bestimmt, welche Farbkanäle des analogen Streifens simuliert werden:

| `ledColorMode` | Simulierte Kanäle |
|---|---|
| `R` | Nur R-Kanal |
| `G` | Nur G-Kanal |
| `B` | Nur B-Kanal |
| `RGB_WHITE` | Alle vorhandenen R, G, B Kanäle |
| `SEPARATE_WHITE` | W-Kanal; falls nicht vorhanden, WW-Kanal; falls keiner vorhanden, Kanal ignorieren |
| `SEPARATE_AND_RGB_WHITE` | Alle vorhandenen R, G, B Kanäle + W; falls W nicht vorhanden aber WW vorhanden, dann WW |

**Nicht simulierte Kanäle:** Werden als offener Strompfad behandelt (kein Strom). Die zugehörigen Segmente erhalten fuer diesen Kanal keine Stromsenke.

**Beispiele:**
- RGB-Streifen mit Modus `SEPARATE_WHITE`: Kein W/WW vorhanden → alle Kanäle ignoriert, kein Strom
- RGBW-Streifen mit Modus `RGB_WHITE`: Nur R, G, B aktiv, W ignoriert
- RGBWW-Streifen mit Modus `SEPARATE_WHITE`: WW wird verwendet (da kein W vorhanden)
- RGBW-Streifen mit Modus `SEPARATE_AND_RGB_WHITE`: R, G, B und W aktiv

## Ergebnisdarstellung

### Pin-Ergebnisse

Fuer jeden angeschlossenen Pin (Start, End, Middle) werden Spannungen angezeigt:
- `V(supplyPin)` gegen GND-Referenz
- `V({color}Pin)` gegen GND-Referenz

Zusaetzlich wird — analog zu digitalen LED-Streifen — ein Spannungspfeil vom Supply-Pin zum GND-Pin gezeichnet. Am Pfeil werden die Differenzspannungen aller simulierten Farbkanäle zusammen angezeigt, z.B.:

```
V_R=2.15V  V_G=3.02V  V_B=2.98V
```

Fuer nicht simulierte Kanäle (wegen Farbmodus) wird kein Wert angezeigt. Bei einfarbigen Streifen (z.B. nur W) steht nur ein Wert am Pfeil.

### LED-Streifen-Ergebnisse

Fuer jeden simulierten Farbkanal:
- `V_{color},min`: Minimale LED-Spannung ueber alle Segmente

Spannungsplot: Alle simulierten Farbkanäle werden als separate Kurven in einem gemeinsamen Plot dargestellt (X = Streifenlaenge, Y = Differenzspannung pro Kanal). Kurvenfarben: R rot, G gruen, B blau, W grau, WW gelb-orange.

### Anzeigeformat

- Supply-Spannung: `V+ = 23.45 V`
- Farbkanal-Spannung: `V_R = 2.15 V`, `V_G = 3.02 V`, `V_B = 2.98 V`
- Min-Spannung: `V_R,min = 1.85 V`

## Implementierungsreihenfolge

1. [ ] Typen fuer `analogLed` in `simulationTypes.ts` definieren
2. [ ] `ComponentSimulationElementType` um `"analogLed"` erweitern
3. [ ] `SimulationParameterRef` um `{ analogLedSimulationOptions: string }` erweitern (nur fuer Current Curves)
4. [ ] `analogLedSimulationOptions.ts` erstellen mit Current-Curve-Optionen, Widerstands-Bereichen und Resolvern
5. [ ] `buildSimulationModel.ts` um analoge LED-Segmentierung erweitern
6. [ ] `runSimulation.ts` um nichtlineare analoge LED-Stromberechnung erweitern
7. [ ] Simdata fuer `AN_RGB_24V_120LPM` erstellen
8. [ ] Simdata fuer `AN_RGB_CCT_48V_90LPM` erstellen
9. [ ] Simdata fuer `AN_WHITE_24V_240LPM` erstellen
10. [ ] Ergebnisdarstellung fuer analoge LED-Kanaele implementieren
12. [ ] PWM-Duty-Cycle-Skalierung implementieren
13. [ ] Uebersetzungen in `en.json`, `de.json`, `zh.json` ergaenzen
14. [ ] LTspice-Referenzfaelle fuer analoge LED-Streifen erstellen
15. [ ] Dokumentation in `SIMUL_CONCEPT.MD` und `SOLVER.MD` aktualisieren

## Offene Fragen

1. **LED-Kennlinien-Kalibrierung:** Die Parameter Rs, k, Is muessen fuer reale LED-Typen kalibriert werden. Erste Werte kommen aus Datenblaettern; fuer genauere Ergebnisse sind Messungen erforderlich.

2. **Temperaturabhaengigkeit:** Das aktuelle Modell beruecksichtigt keine Temperaturabhaengigkeit der LED-Parameter. Das ist fuer eine DC-Mittelwertsimulation akzeptabel, sollte aber als Einschraenkung dokumentiert werden.

3. **Leckstrom bei gesperrter PWM:** Wenn ein Farbkanal per PWM auf 0% gesetzt ist, fließt kein Strom. Das Modell behandelt diesen Fall natuerlich, da `dutyCycle = 0` alle Stroeme auf null skaliert.

4. **Interaktion mit MHC_PWMBoard:** Der MHC_PWMBoard hat aktuell nur ein Fuse-Element in seiner Simdata. Fuer eine vollstaendige Simulation der PWM-Steuerung muesste das Board-Modell erweitert werden (z.B. Leistungsaufnahme des Controllers, Durchlasswiderstand der Low-Side-Switches). Das kann in einer spaeteren Phase erfolgen.

5. **Segment-Kompression:** Fuer sehr lange analoge LED-Streifen koennen mehrere Segmente zu einem Solver-Block zusammengefasst werden, aehnlich wie bei digitalen LEDs. Das ist fuer die erste Version nicht vorgesehen.
