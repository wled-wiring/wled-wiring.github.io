# Konzept: Simulation analoger LED-Streifen

## Zielbild

Analoge LED-Streifen sollen als eigener Simulationselementtyp in die bestehende DC-Simulation integriert werden, ohne das Modell digitaler LED-Streifen zu veraendern.

Analoge Streifen besitzen keine integrierten Pixel-Controller. Sie bestehen aus wiederholten Segmenten mit gemeinsamer Plus-Schiene und einem getrennten, PWM-geschalteten Low-Side-Rueckleiter pro Farbkanal. Die Simulation berechnet den elektrischen Arbeitspunkt waehrend der PWM-On-Zeit und leitet daraus Mittelwerte und thermisch relevante RMS-Werte ab.

Wichtig: Die erste Version bleibt eine DC-Arbeitspunkt-Simulation. Sie simuliert keine PWM-Zeitverlaeufe, keine Schaltflanken, keine MOSFET-Gates und keine Temperaturdrift.

## Abgrenzung zu digitalen LED-Streifen

| Aspekt | Digital | Analog |
|---|---|---|
| Elementtyp | `digitalLed` | `analogLed` |
| Strommodell | Kennlinie pro logischer LED-Gruppe | Shockley-Diode plus Serienwiderstand pro Segment und Farbe |
| Kanaele | Ein simulierter Lastpfad je aktivem Farbmodus | Separater Lastpfad pro aktivem Farbkanal |
| Terminals | `supplyIn`, `supplyOut`, `gndIn`, `gndOut` | `supplyIn`, `supplyOut`, je Farbe `{color}In`, `{color}Out` |
| Segmentierung | `physLengths`, `ledsPerMeter`, `physLedsPerLogicLed` | `physLengths`, `segmentsPerMeter` |
| Steuerung | Pixel-ICs, Datenleitung wird elektrisch nicht simuliert | Externe Low-Side-PWM-Kanaele |
| Simulationseinstellung | `ledSimulationOptions` mit Preset-Auswahl | LED-Kennlinien als Preset-Auswahl, Widerstaende als freie Zahlenwerte mit min/max/recommended |

## Begriffe

- **Segment:** Wiederholungseinheit eines analogen Streifens, z.B. 6 Segmente pro Meter bei 24 V.
- **Farbkanal:** Rueckleiterpfad fuer `R`, `G`, `B`, `W` oder `WW`.
- **On-Arbeitspunkt:** DC-Zustand waehrend der PWM eingeschaltet ist.
- **Mittelwert:** Zeitlicher Durchschnitt ueber den PWM-Zyklus, z.B. Quellstrom und LED-Leistung.
- **RMS-Wert:** Effektivwert fuer Leiter- und Widerstandserwaermung, z.B. PWM-gepulster Kanalstrom.

## Elektrisches Segmentmodell

Ein analoges Segment besteht aus:

- einem Plus-Leiterwiderstand `RplusSegment` zwischen `supplyIn` und `supplyOut`
- pro Farbkanal einem Rueckleiterwiderstand `RreturnSegment_c` zwischen `{color}In` und `{color}Out`
- pro aktivem Farbkanal einem LED-Zweig zwischen `supplyOut` und `{color}Out`

Der LED-Zweig eines Farbkanals enthaelt:

- Vorwiderstand `Rv_c`
- `N` LEDs in Reihe
- pro LED einen linearen Serienwiderstand `Rs_c`
- pro LED eine Shockley-Diode mit `k_c` und `Is_c`

Als MNA-taugliches Ersatzmodell pro Segment und Farbe:

```text
supplyOut --[ Rv_c + N*Rs_c ]-- midNode --[ I = Is*(exp(k*V)-1) ]-- {color}Out
            (linearer Resistor)              (Stromquelle)
```

Der lineare Widerstand `Rv_c + N*Rs_c` wird direkt in die MNA-Matrix gestempelt. Die Shockley-Diode wird als reine Stromquelle `I = Is * (exp(k * V) - 1)` zwischen `midNode` und `{color}Out` modelliert, mit Relaxation (0.35) und Strombegrenzung (max 1A).

Der Rueckleiterwiderstand des Kupferpfads ist nicht Teil dieses LED-Zweigs, sondern liegt entlang des Streifens:

```text
{color}In --[ RreturnSegment_c ]-- {color}Out
```

Damit bleiben Leiterverlust und LED-/Vorwiderstandsverlust getrennt auswertbar.

## Diodenmodell

Fuer eine einzelne LED gilt:

```text
U_led = I * Rs + (1 / k) * ln(I / Is + 1)
```

Fuer `N` identische LEDs in Reihe:

```text
U_diode_stack = N * (1 / k) * ln(I / Is + 1)
I = Is * (exp((k / N) * U_diode_stack) - 1)
```

Daraus folgt fuer den Solver:

- `R_linear_c = Rv_c + N * Rs_c` (separater linearer Widerstand)
- `I_diode = Is * (exp(k * V_diode) - 1)` (nichtlineare Stromquelle)

**Implementierung:** Die Diode wird NICHT als linearisiertes MNA-Element (Leitwert + Stromquelle) modelliert, sondern als reine Stromquelle `I = Is * (exp(k * V) - 1)`, die pro Iteration direkt berechnet wird. Der Serienwiderstand `R_linear` wird als separater linearer Resistor gestempelt und liefert die Leitfaehigkeit fuer die MNA-Matrix.

Numerische Schutzregeln:

- Rueckwaerts- oder negative Diodenspannung erzeugt keinen Strom (`I = 0`).
- Der Exponentialterm wird gegen numerischen Overflow begrenzt (`k * V <= 500`).
- Der Strom wird auf maximal 1 A pro Diode geklemmt, um Solver-Oszillationen zu verhindern.
- Relaxation mit Faktor 0.35 auf die Stroeme verhindert Ueberschwinger.

## Terminals

### Pflichtterminals

- `supplyIn`
- `supplyOut`

### Farbterminals

Pro vorhandener Farbe:

- `{color}In`
- `{color}Out`

Erlaubte Farben:

```ts
export type AnalogLedColorChannel = "R" | "G" | "B" | "W" | "WW";
```

Beispiele:

```text
RGB:      supplyIn, supplyOut, R_In, R_Out, G_In, G_Out, B_In, B_Out
RGB+CCT:  supplyIn, supplyOut, R_In, R_Out, G_In, G_Out, B_In, B_Out, W_In, W_Out, WW_In, WW_Out
White:    supplyIn, supplyOut, W_In, W_Out
```

## Parameter

### Globale Parameter

- `supplyResistanceOhmPerMeter`: Plus-Leiterwiderstand pro Meter
- `segmentsPerMeter`: Segmentanzahl pro Meter
- `ledsInSeriesPerSegment`: Anzahl LEDs in Reihe pro Segment und Farbe

### Parameter pro Farbkanal

- `{color}ReturnResistanceOhmPerMeter`: Rueckleiterwiderstand dieses Farbkanals pro Meter
- `{color}SeriesResistanceOhm`: Vorwiderstand `Rv_c` pro Segment
- `{color}CurrentCurve`: ID einer LED-Kennlinie mit `rs`, `k`, `is`

Die LED-Kennlinie beschreibt eine einzelne LED. Die Umrechnung auf `N` LEDs in Reihe erfolgt beim Modellaufbau.

## Datenmodell

Die bestehende Komponentenstruktur soll beibehalten werden. In den Komponentenpaketen werden elektrische Definitionen unter `simulation` gepflegt und Laufzeit-/UI-Simulationsdaten unter `runtime`. `normalizeComponent.ts` erzeugt daraus zur Laufzeit `ComponentDataType.simdata = definition.simulation` und uebernimmt `definition.runtime` direkt auf `ComponentDataType`.

Digitale LED-Streifen verwenden dadurch im normalisierten `ComponentDataType` bereits `ledSimulationOptions` und `ledSimulationOptionValues`. Analoge Streifen sollen einen aehnlichen Dialog in der Toolbox bekommen (`LED Simulation einstellen`), aber mit einem wichtigen Unterschied:

- LED-Kennlinien sind echte Optionen/Presets und werden per Select gewaehlt.
- Modell-Widerstaende sind keine Optionen und keine Komponentenfelder. Die Komponentenpakete geben nur `min`, `max` und `recommended` vor; der Nutzer gibt den konkreten Zahlenwert im Simulationsdialog ein.

Vorgeschlagene Runtime-Felder:

```ts
type AnalogLedResistanceInputDefinition = {
  minValueOhmPerMeter?: number;
  maxValueOhmPerMeter?: number;
  recommendedValueOhmPerMeter?: number;
  minValueOhm?: number;
  maxValueOhm?: number;
  recommendedValueOhm?: number;
};

type AnalogLedCurrentCurveSelection = {
  options: string[];
  recommended: string;
};

type AnalogLedSimulationInputs = {
  resistances: Record<string, AnalogLedResistanceInputDefinition>;
  currentCurves: Record<string, AnalogLedCurrentCurveSelection>;
};

type AnalogLedSimulationValues = Record<string, number | string>;
```

`SimulationParameterRef` wird erweitert:

```ts
| {analogLedSimulationValue: string}
```

Der Ref verweist auf den aktuell gesetzten Simulationswert. Fuer Widerstaende ist das ein frei eingegebener Zahlenwert innerhalb des erlaubten Bereichs. Fuer LED-Kennlinien ist es die ID eines ausgewaehlten Presets. Der Resolver validiert den erwarteten Typ anhand des aufrufenden Parameters.

### Beispiel: RGB 24 V

Im Komponentenpaket:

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
        "supplyResistanceOhmPerMeter": {"analogLedSimulationValue": "supplyResistance"},
        "segmentsPerMeter": 6,
        "ledsInSeriesPerSegment": 6,
        "RReturnResistanceOhmPerMeter": {"analogLedSimulationValue": "redReturnResistance"},
        "GReturnResistanceOhmPerMeter": {"analogLedSimulationValue": "greenReturnResistance"},
        "BReturnResistanceOhmPerMeter": {"analogLedSimulationValue": "blueReturnResistance"},
        "RSeriesResistanceOhm": {"analogLedSimulationValue": "redSeriesResistance"},
        "GSeriesResistanceOhm": {"analogLedSimulationValue": "greenSeriesResistance"},
        "BSeriesResistanceOhm": {"analogLedSimulationValue": "blueSeriesResistance"},
        "RCurrentCurve": {"analogLedSimulationValue": "redCurrentCurve"},
        "GCurrentCurve": {"analogLedSimulationValue": "greenCurrentCurve"},
        "BCurrentCurve": {"analogLedSimulationValue": "blueCurrentCurve"}
      }
    }
  ]
},
"runtime": {
  "analogLedSimulationInputs": {
    "resistances": {
      "supplyResistance": {
        "minValueOhmPerMeter": 0.02,
        "maxValueOhmPerMeter": 1,
        "recommendedValueOhmPerMeter": 0.11
      },
      "redReturnResistance": {
        "minValueOhmPerMeter": 0.02,
        "maxValueOhmPerMeter": 1,
        "recommendedValueOhmPerMeter": 0.11
      },
      "greenReturnResistance": {
        "minValueOhmPerMeter": 0.02,
        "maxValueOhmPerMeter": 1,
        "recommendedValueOhmPerMeter": 0.11
      },
      "blueReturnResistance": {
        "minValueOhmPerMeter": 0.02,
        "maxValueOhmPerMeter": 1,
        "recommendedValueOhmPerMeter": 0.11
      },
      "redSeriesResistance": {
        "minValueOhm": 10,
        "maxValueOhm": 2200,
        "recommendedValueOhm": 560
      },
      "greenSeriesResistance": {
        "minValueOhm": 10,
        "maxValueOhm": 2200,
        "recommendedValueOhm": 330
      },
      "blueSeriesResistance": {
        "minValueOhm": 10,
        "maxValueOhm": 2200,
        "recommendedValueOhm": 330
      }
    },
    "currentCurves": {
      "redCurrentCurve": {
        "options": ["red_smd_2835_typical"],
        "recommended": "red_smd_2835_typical"
      },
      "greenCurrentCurve": {
        "options": ["green_smd_2835_typical"],
        "recommended": "green_smd_2835_typical"
      },
      "blueCurrentCurve": {
        "options": ["blue_smd_2835_typical"],
        "recommended": "blue_smd_2835_typical"
      }
    }
  },
  "analogLedSimulationValues": {
    "supplyResistance": 0.11,
    "redReturnResistance": 0.11,
    "greenReturnResistance": 0.11,
    "blueReturnResistance": 0.11,
    "redSeriesResistance": 560,
    "greenSeriesResistance": 330,
    "blueSeriesResistance": 330,
    "redCurrentCurve": "red_smd_2835_typical",
    "greenCurrentCurve": "green_smd_2835_typical",
    "blueCurrentCurve": "blue_smd_2835_typical"
  }
}
```

Nach der Normalisierung liegt `simulation` als `data.simdata` vor; `analogLedSimulationInputs` und `analogLedSimulationValues` liegen direkt auf `data`.

## Datei fuer analoge Simulationswerte

Neue Datei:

```text
src/simulation/analogLedSimulationInputs.ts
```

Aufgaben:

- LED-Kennlinien-Presets zentral definieren.
- Default-Werte fuer fehlende `analogLedSimulationValues` aus `recommended` erzeugen.
- Widerstandswerte gegen `min`/`max` validieren.
- Kennlinienwerte gegen die erlaubten Preset-IDs validieren.
- `resolveAnalogLedSimulationValueParameter()` bereitstellen.
- Nutzerverstaendliche Fehler-Issues fuer fehlende, falsche oder veraltete Simulationswerte erzeugen.

Vorgeschlagene Typen:

```ts
export type AnalogLedCurrentCurveParameters = {
  rs: number;
  k: number;
  is: number;
};

export type AnalogLedCurrentCurveOption = {
  id: string;
  name: string;
  description: string;
  parameters: AnalogLedCurrentCurveParameters;
};
```

Erste Kennlinien duerfen als kalibrierbare Startwerte dokumentiert werden. Sie sollen nicht als messtechnisch exakt bezeichnet werden, solange keine Referenzmessungen oder LTspice-Abgleiche vorliegen.

## Segmentierung

Die Segmentanzahl wird aus den physischen Abschnittslaengen gebildet:

```text
segmentsInSection = max(1, round(section.lengthM * segmentsPerMeter))
```

Fuer jeden Abschnitt aus `physLengths` werden interne Segmente erzeugt. Dadurch koennen Start-, End- und Middle-Pins an denselben Abschnittsgrenzen wie bei digitalen LED-Streifen angezeigt werden.

Pro Segment:

```text
segmentLengthM = section.lengthM / segmentsInSection
RplusSegment = supplyResistanceOhmPerMeter * segmentLengthM
RreturnSegment_c = colorReturnResistanceOhmPerMeter_c * segmentLengthM
```

Der Vorwiderstand `Rv_c` ist ein Segmentbauteil und wird nicht mit Laenge multipliziert.

## Modellaufbau

`buildSimulationModel.ts` expandiert ein `analogLed`-Element in interne atomare Elemente oder in eigene interne `SimulationModelElement`-Eintraege, die `runSimulation.ts` direkt stempeln kann.

Pro Segment werden erzeugt:

1. ein Widerstand `supplyIn -> supplyOut` mit `RplusSegment`
2. pro vorhandener Farbe ein Widerstand `{color}In -> {color}Out` mit `RreturnSegment_c`
3. pro aktivem Farbkanal ein LED-Zweig:
   - Widerstand `supplyNode -> midNode` mit `R_linear_c = Rv_c + N * Rs_c` (linear)
   - Stromquelle `midNode -> {color}Out` mit `I = Is * (exp(k * V) - 1)` (nichtlinear, mit Relaxation)

Nicht aktive Farbkanaele behalten ihre Rueckleiterwiderstaende, erhalten aber keinen LED-Zweig. Dadurch bleiben angeschlossene, aber ausgeschaltete Kanaele elektrisch offen gegen Plus.

Interne Knoten muessen stabile IDs enthalten, z.B.:

```text
nodeId:analogLed:<componentId>:<elementId>:section:<sectionIndex>:segment:<segmentIndex>:<color>:diode
```

## Farbmodus

`SimulationSettings.ledColorMode` bestimmt, welche analogen Kanaele eingeschaltet sind.

| `ledColorMode` | Aktive analoge Kanaele |
|---|---|
| `R` | `R` |
| `G` | `G` |
| `B` | `B` |
| `RGB_WHITE` | alle vorhandenen `R`, `G`, `B` |
| `SEPARATE_WHITE` | `W`, sonst `WW`, sonst kein Kanal |
| `SEPARATE_AND_RGB_WHITE` | alle vorhandenen `R`, `G`, `B` plus `W`, sonst `WW` |

Fehlende Kanaele werden nicht geraten. Wenn der gewaehlte Modus keinen vorhandenen Kanal aktiviert, entsteht kein LED-Strom; die Simulation darf weiterlaufen und kann ein Info-Issue anzeigen.

## PWM und Helligkeit

Die Simulation loest den On-Arbeitspunkt bei 100 % PWM-On-Zeit. Danach werden abgeleitete Ergebniswerte gebildet.

### Duty-Cycle

Fuer analoge Streifen wird zunaechst dieselbe nutzerseitige Helligkeit `brightnessPercent` verwendet wie bei digitalen Streifen. Die erste Implementierung soll eine explizite Hilfsfunktion verwenden, damit die spaetere WLED-spezifische Kurve austauschbar bleibt.

Startformel:

```text
duty = clamp(brightnessPercent / 100, 0, 1)
```

Eine WLED-kompatible Brightness-Kurve wird dann implementiert:

BRI = brightnessPercent * 255 / 100
BRI < 21:  duty = BRI / 2300
BRI >= 21: duty = ((BRI + 41) / 296)^3

### Ergebnisarten

Fuer einen On-Strom `I_on` und eine On-Spannung `V_on`:

```text
I_avg = I_on * duty
I_rms = I_on * sqrt(duty)
P_avg = V_on * I_on * duty
```

Verwendung:

- Quellenstrom und Energie-/Leistungsanzeige: Mittelwert `I_avg`, `P_avg`
- Leiter- und Sicherungserwaermung bei PWM-Kanaelen: RMS-Strom `I_rms`
- Spannungsabfall waehrend der On-Zeit: `V_on`, weil Unterspannung waehrend aktiver PWM bewertet wird

Diese Trennung muss in Ergebnis- und Check-Code sichtbar bleiben. Ein globales Skalieren aller Stroeme mit `sqrt(duty)` waere fachlich falsch.

## Solver-Integration

Die analoge LED-Diode wird in den bestehenden Iterationsrahmen als reine Stromquelle integriert. Keine Newton-Raphson-Linearisierung, kein Leitwert-Stempel.

**Pro Iteration:**

1. Aktuelle Spannung an der Diode ablesen: `V = V(positive) - V(negative)`
2. Strom direkt berechnen: `I = max(0, min(Is * (exp(min(k*V, 500)) - 1), 1.0))`
3. Strom als feste Stromquelle in den RHS-Vektor stempeln
4. Relaxation: `I_new = 0.35 * I_computed + 0.65 * I_old`

Der Serienwiderstand `R_linear = Rv + N*Rs` wird separat als linearer Resistor gestempelt und liefert die Leitfaehigkeit fuer die MNA-Matrix. Die Diode selbst traegt keine Leitfaehigkeit bei — sie wird nur als Stromquelle behandelt.

**Warum kein linearisiertes Diodenmodell (Gd + Ieq)?**

Die Shockley-Gleichung `I = Is * (exp(k*V) - 1)` erzeugt bei moderaten Spannungen (ab ~2V) extrem grosse Leitwerte (`Gd = Is * k * exp(k*V)`), die die MNA-Matrix numerisch instabil machen. Der reine Stromquellen-Ansatz mit Relaxation ist robuster fuer diese Schaltungstopologie.

Konvergenzkriterien:

- maximale Aenderung analoger Diodenstroeme < `0.000005 A`
- maximale Aenderung relevanter nichtlinearer Zielspannungen < `0.00005 V`
- bestehende PSU-, DCDC- und digitale LED-Kriterien bleiben unveraendert
- maximale Iterationszahl wie im bestehenden Solver, Nichtkonvergenz als Fehler

## Ergebnisdarstellung

### Pin- und Virtual-Pin-Werte

Analog zu digitalen LED-Streifen werden Start-, End- und Middle-VirtualPins erzeugt:

- `supplyIn` / `supplyOut` fuer Plus
- `{color}In` / `{color}Out` fuer Farbkanal-Rueckleiter

Angezeigt werden:

- Plus-Spannung gegen Referenz: `V+ = 23.45 V`
- Farb-Rueckleiter gegen Referenz: `V_R = 0.12 V`
- Differenzspannung zwischen Plus und aktivem Farbkanal: `V_R(load) = 21.80 V`

### LED-Streifen-Ergebnisse

Fuer jeden aktiven Kanal:

- minimale On-Differenzspannung ueber alle Segmente
- maximale und mittlere On-Stromstaerke pro Segment
- Gesamtleistung als Mittelwert ueber PWM
- optional RMS-Kanalstrom fuer thermische Checks

Der Spannungsplot soll pro aktivem Kanal eine eigene Kurve verwenden:

- `R`: rot
- `G`: gruen
- `B`: blau
- `W`: hellgrau
- `WW`: warmgelb/orange

## Simulation-Checks

Neue oder erweiterte Checks:

- fehlende oder ungueltige analoge Simulationswerte
- nicht vorhandener Farbkanal fuer gewaehlten Farbmodus als Info, wenn dadurch kein Kanal aktiv ist
- Unterspannung am Streifenende pro aktivem Kanal
- auffaellig hoher Strom pro Segment oder Kanal, sobald Grenzwerte in den Komponentendaten verfuegbar sind
- Ampacity-Bewertung fuer PWM-Kanaele mit RMS-Strom, nicht mit Mittelwert

Grenzwerte fuer LED-Unterspannung sollten in einer spaeteren Iteration als explizite Komponentendaten gepflegt werden. Ohne solche Grenzwerte darf die Simulation anzeigen, aber keine harten Fehler aus geratenen Schwellen erzeugen.

## UI fuer analoge Simulationswerte

Die Eingabe der Modell-Widerstaende erfolgt nicht ueber normale Komponentenfelder (`inputFields`) und nicht ueber die Eigenschaften des Bauteils. Sie erfolgt ueber einen Dialog in der Toolbox, analog zum bestehenden Dialog `LED Simulation einstellen` fuer digitale LED-Streifen.

Der Dialog zeigt:

- Zahlen-Eingabefelder fuer Plus-Leiter-, Rueckleiter- und Segment-Vorwiderstaende.
- Je Zahlenfeld den erlaubten Bereich und den empfohlenen Wert aus `analogLedSimulationInputs.resistances`.
- Eine Aktion zum Zuruecksetzen auf empfohlene Werte.
- Select-Felder nur fuer LED-Kennlinien aus `analogLedSimulationInputs.currentCurves`.

Die konkreten Nutzerwerte werden in `analogLedSimulationValues` gespeichert. Dadurch bleiben die technischen Eingabe-/Select-Felder einer Komponente frei von Simulations-Kalibrierwerten.

## Komponenteneditor und lokale Komponenten

Analoge LED-Simulationsdaten betreffen sowohl das Komponentenpaket als auch platzierte Diagramm-Nodes. Deshalb muessen Editor, Normalisierung, lokale Komponenten und `Aus Diagramm uebernehmen` denselben Datenfluss verwenden.

### Komponentenpaket als Quelle

Im Komponentenpaket gelten diese Zustaendigkeiten:

- `component.simulation`: elektrische Struktur des analogen Streifens, also `analogLed`-Elemente, Terminals und Parameter-Refs auf Simulationswerte.
- `component.runtime.analogLedSimulationInputs`: Eingabedefinitionen fuer den Toolbox-Dialog, getrennt in `resistances` und `currentCurves`.
- `component.runtime.analogLedSimulationValues`: empfohlene bzw. aktuell gespeicherte Default-Werte der Vorlage.
- `component.fields`: normale Bauteilfelder. Analoge Modell-Widerstaende duerfen hier nicht abgelegt werden.

Nach `normalizeComponent.ts` liegt `component.simulation` als `data.simdata` vor. Die Runtime-Felder liegen direkt auf `ComponentDataType`, z.B. `data.analogLedSimulationInputs` und `data.analogLedSimulationValues`.

### Schema und Validator

`src/components/catalog/componentSchema.ts` muss `ComponentRuntimeDefinition` um die analogen Runtime-Felder erweitern. Da `ComponentRuntimeDefinition` aktuell per `Pick<ComponentDataType, ...>` definiert ist, muessen zuerst die entsprechenden Felder in `ComponentDataType` typisiert werden.

Der Validator muss pruefen:

- `analogLedSimulationInputs.resistances` enthaelt fuer jeden referenzierten Widerstand einen Zahlenbereich und einen empfohlenen Wert.
- `min <= recommended <= max`.
- Ohm-pro-Meter-Definitionen (`minValueOhmPerMeter`, etc.) und absolute Ohm-Definitionen (`minValueOhm`, etc.) werden nicht innerhalb desselben Eintrags gemischt.
- `analogLedSimulationInputs.currentCurves` enthaelt nur bekannte Kennlinien-IDs und eine `recommended`-ID, die in `options` enthalten ist.
- `analogLedSimulationValues` enthaelt fuer jeden referenzierten Key einen Wert passenden Typs.
- Widerstandswerte in `analogLedSimulationValues` liegen innerhalb des definierten Bereichs.
- Parameter-Refs `{analogLedSimulationValue: "..."}` verweisen auf vorhandene Keys in `analogLedSimulationInputs`.

Der Validator darf fehlende Widerstandswerte nicht aus Komponentenfeldern ableiten. Falls ein Wert fehlt, ist das ein Validierungs- oder Modellaufbau-Issue.

### Editor-UI

Der bestehende Komponenten-Editor hat getrennte Tabs fuer `simulation` und `runtime`. Fuer analoge LED-Streifen sollen folgende Aenderungen geplant werden:

- Im Simulation-Tab kann ein `analogLed`-Element angelegt werden.
- Der Parameter-Editor kennt den Ref-Typ `{analogLedSimulationValue: string}`.
- Die Terminals `supplyIn`, `supplyOut` und dynamische Farbterminals koennen gepflegt werden.
- Im Runtime-Tab sollen `analogLedSimulationInputs` und `analogLedSimulationValues` zumindest per JSON bearbeitbar sein.
- Eine komfortable Editor-Oberflaeche fuer `analogLedSimulationInputs` ist optional, aber wuenschenswert: Tabellen fuer Widerstandseingaben und Kennlinien-Auswahlbereiche.

Fuer die erste Implementierung ist akzeptabel, die komplexen analogen Runtime-Daten im Runtime-JSON zu pflegen, solange Validierung und Fehlermeldungen klar sind. Normale Komponentenfelder duerfen nicht als Ersatz-UI fuer diese Simulationswerte verwendet werden.

### Toolbox-Dialog fuer platzierte Komponenten

Der vorhandene digitale Dialog `LED Simulation einstellen` soll analog-faehig werden:

- Wenn `data.ledSimulationOptions` existiert, bleibt das digitale Verhalten unveraendert.
- Wenn `data.analogLedSimulationInputs` existiert, zeigt derselbe Einstieg analoge Simulationswerte.
- Widerstaende werden als Zahlenfelder angezeigt.
- Kennlinien werden als Selects angezeigt.
- Beim Aendern werden nur `data.analogLedSimulationValues` der platzierten Node aktualisiert.
- Die Ursprungsvorlage wird dadurch nicht automatisch veraendert.

Damit kann ein Nutzer pro platzierter Komponente andere reale Leiter-/Vorwiderstandswerte eintragen, ohne die lokale oder Core-Vorlage zu bearbeiten.

### Lokale Komponenten und Template-Updates

Wenn eine lokale Komponenten-Vorlage bearbeitet wird, gehoeren `simulation`, `runtime.analogLedSimulationInputs` und `runtime.analogLedSimulationValues` zur Vorlage. Nach dem Speichern gilt das normale Update-Verhalten lokaler Komponenten:

- Neu gezogene Instanzen verwenden die aktualisierte Vorlage.
- Bereits platzierte Instanzen werden nicht automatisch geaendert.
- Bei nutzerbestaetigtem Template-Update muessen `data.simdata`, `data.analogLedSimulationInputs` und die Default-`data.analogLedSimulationValues` aus der neuen Vorlage uebernommen werden.
- Wenn eine platzierte Instanz eigene `analogLedSimulationValues` besitzt, muss die Update-Logik entscheiden:
  - Werte fuer weiterhin vorhandene Keys bleiben erhalten, sofern sie zum neuen Bereich passen.
  - Neue Keys werden mit `recommended` initialisiert.
  - Entfernte Keys werden geloescht.
  - Werte ausserhalb neuer min/max-Bereiche werden markiert oder auf `recommended` zurueckgesetzt; keine stillen Heuristiken ohne Nutzerhinweis.

Diese Merge-Regeln verhindern, dass nutzerspezifische Kalibrierwerte beim Aktualisieren einer Vorlage unbemerkt verloren gehen.

### Komponente aus Diagramm uebernehmen

`Aus Diagramm uebernehmen` konvertiert eine platzierte `ComponentDataType`-Node zurueck in ein `ComponentPackage`. Fuer analoge LED-Streifen muss diese Konvertierung erweitert werden:

- `data.simdata` wird wie bisher nach `component.simulation` uebernommen.
- `data.analogLedSimulationInputs` wird nach `component.runtime.analogLedSimulationInputs` uebernommen.
- `data.analogLedSimulationValues` wird nach `component.runtime.analogLedSimulationValues` uebernommen.
- Die Werte duerfen nicht in `component.fields` umgewandelt werden.
- Falls die platzierte Node nutzerspezifisch geaenderte `analogLedSimulationValues` enthaelt, wird genau dieser Stand in die neue lokale Komponente uebernommen. Das ist beabsichtigt: Die aus dem Diagramm erzeugte Komponente soll den dort sichtbaren Simulationszustand reproduzieren.
- Falls `analogLedSimulationInputs` fehlt, aber `simdata` bereits `{analogLedSimulationValue: ...}` referenziert, muss die uebernommene Komponente als ungueltig erkannt werden.

Der bestehende Helfer `src/sidebar/diagramToPackage.ts` muss also `extractRuntimeDefinition()` um die analogen Runtime-Felder erweitern.

### Import/Export und lokale Speicherung

Diagramm-Export/Import speichert platzierte Nodes inklusive normalisierter Runtime-Daten. Deshalb muessen `analogLedSimulationInputs` und `analogLedSimulationValues` Teil des Node-Snapshots bleiben.

Fuer `.component.json` Import/Export lokaler Komponenten gilt:

- `component.simulation` bleibt die Quelle fuer die elektrische Struktur.
- `component.runtime.analogLedSimulationInputs` und `component.runtime.analogLedSimulationValues` muessen mit exportiert werden.
- Beim Import wird validiert, dass alle referenzierten analogen Simulationswerte definiert sind.

## Kompatibilitaet und Migration

- Bestehende digitale LED-Streifen bleiben unveraendert.
- `ledStripSimulationOptions.ts` und `ledCurrentLookups.ts` bleiben fuer digitale Streifen zustaendig.
- Analoge Streifen erhalten eigene Eingabedefinitionen, Kennlinienoptionen und Resolver.
- Komponenten ohne `analogLedSimulationValues` werden beim Platzieren oder Laden auf empfohlene Werte ergaenzt, analog zu digitalen LED-Optionen.
- Alte Diagramme mit analogen Komponenten ohne normalisiertes `data.simdata` bleiben ladbar, erzeugen aber bis zur Migration weiterhin fehlende Simulationsdaten.

## Zu aktualisierende Kernkomponenten

Erste Zielkomponenten:

- `AN_RGB_24V_120LPM`
- `AN_RGB_CCT_48V_90LPM`
- `AN_WHITE_24V_240LPM`

Fuer jede Komponentenpaket-Definition muessen `simulation`, `runtime.analogLedSimulationInputs`, `runtime.analogLedSimulationValues` und Uebersetzungstexte gepflegt werden. `simdata` wird daraus erst bei der Normalisierung erzeugt.

### MHC_PWMBoard

Der `MHC_PWMBoard` erhaelt `simdata` mit vier Fuse-Elementen. Das Board ist ein Low-Side-Switch-PWM-Controller: Die PWM-Ausgänge schalten die GND-Seite, die Versorgungsspannung (VIN) wird durchgeschleift.

**Schaltbild:**
```
VIN ---[Fuse]--- VOUT                  (Versorgungssicherung)
GND ---[Fuse1]--- PWMOUT1              (GND-Rückweg Kanal 1)
GND ---[Fuse2]--- PWMOUT2              (GND-Rückweg Kanal 2)
GND ---[Fuse3]--- PWMOUT3              (GND-Rückweg Kanal 3)
```

**simdata:**

```json
"simulation": {
  "version": 1,
  "elements": [
    {
      "id": "fuse-supply",
      "type": "fuse",
      "terminals": { "a": "VIN", "b": "VOUT" },
      "parameters": {
        "resistanceOhm": {
          "table": {
            "2": 0.105,
            "3": 0.071,
            "4": 0.05,
            "5": 0.045,
            "7.5": 0.038,
            "10": 0.0308,
            "15": 0.0265
          },
          "by": { "select": "Fuse" },
          "default": 0.0265
        },
        "nominalCurrentA": { "select": "Fuse" }
      }
    },
    {
      "id": "fuse-pwm1",
      "type": "fuse",
      "terminals": { "a": "GND", "b": "PWMOUT1" },
      "parameters": {
        "resistanceOhm": {
          "table": {
            "2": 0.105,
            "3": 0.071,
            "4": 0.05,
            "5": 0.045
          },
          "by": { "select": "Fuse1" },
          "default": 0.045
        },
        "nominalCurrentA": { "select": "Fuse1" }
      }
    },
    {
      "id": "fuse-pwm2",
      "type": "fuse",
      "terminals": { "a": "GND", "b": "PWMOUT2" },
      "parameters": {
        "resistanceOhm": {
          "table": {
            "2": 0.105,
            "3": 0.071,
            "4": 0.05,
            "5": 0.045
          },
          "by": { "select": "Fuse2" },
          "default": 0.045
        },
        "nominalCurrentA": { "select": "Fuse2" }
      }
    },
    {
      "id": "fuse-pwm3",
      "type": "fuse",
      "terminals": { "a": "GND", "b": "PWMOUT3" },
      "parameters": {
        "resistanceOhm": {
          "table": {
            "2": 0.105,
            "3": 0.071,
            "4": 0.05,
            "5": 0.045
          },
          "by": { "select": "Fuse3" },
          "default": 0.045
        },
        "nominalCurrentA": { "select": "Fuse3" }
      }
    }
  ]
}
```

**Hinweise:**
- `Fuse` (Versorgung) ist der groessere Fuse (Standard 15 A), `Fuse1`/`Fuse2`/`Fuse3` (Kanaele) sind kleiner (Standard 5 A).
- `resistanceOhm` verwendet eine Lookup-Tabelle `{table, by, default}`: Der aktuelle Select-Wert (z.B. `5` fuer 5 A) wird als Schluessel in die Tabelle geschlagen, um den zugehoerigen Widerstandswert zu erhalten. `default` greift bei nicht vorhandenen Schluesseln.
- `nominalCurrentA` verweist direkt auf den Select-Wert `{select: "FuseX"}` — der numerische Wert des ausgewaehlten Fuse-Typs ist gleichzeitig der Nennstrom.
- Die Widerstandswerte in den Tabellen entsprechen den realen miniOTO-Sicherungswiderstaenden (wie bei `MHC_SwitchBoard` und `MHC_V43`).
- Die bestehenden `internalConnections` bleiben als Diagramm-Metadaten erhalten; die elektrische Simulation nutzt die expliziten `fuse`-Elemente in `simdata`.
- `PWMIN1`/`PWMIN2`/`PWMIN3` (dig_in) werden fuer die Simulation nicht modelliert — sie sind reine Steuersignale ohne simulierten Stromfluss.

## Implementierungsplan

### Phase 1: Typen und Validierung

1. [x] `AnalogLedColorChannel`, `AnalogLedCurrentCurveParameters` und `AnalogLedSimulationElementUse` in `src/simulation/simulationTypes.ts` ergaenzen.
2. [x] `ComponentSimulationElementType` um `"analogLed"` erweitern.
3. [x] `SimulationParameterRef` um `{analogLedSimulationValue: string}` erweitern.
4. [x] `SimulationModelElement` um `analogLedPosition` fuer Segment-/Kanalinformationen erweitert.
5. [x] `src/simulation/elementaryElements.ts` um Metadaten fuer `analogLed` erweitern.
6. [x] `src/components/catalog/validateComponent.ts` um `analogLed` in `KNOWN_SIMULATION_ELEMENT_TYPES` erweitern.
7. [x] `analogLedSimulationInputs` und `analogLedSimulationValues` in `ComponentDataType` ergaenzt (`types.ts`).
8. [x] `ComponentDataType` um analoge Runtime-Felder erweitert.

### Phase 2: Eingabedefinitionen und UI

9. [x] `src/simulation/analogLedSimulationOptions.ts` erstellt (Typen, Current-Curve-Optionen, Resolver).
10. [x] Current-Curve-Presets fuer `R`, `G`, `B`, `W`, `WW` definiert (6 Optionen: white_SMD_LED_2835, red/green/blue/white/warmWhite_SMD_RGBWW_LED_5050).
11. [x] Resolver fuer frei eingegebene Widerstandswerte und Kennlinien-IDs implementiert (`resolveAnalogLedSimulationValue`).
12. [x] Default-Erzeugung aus `recommended` implementiert (`createDefaultAnalogLedSimulationValues`).
13. [x] Toolbox-Dialog in `GeneralComponent.tsx` erweitert: Zahlenfelder fuer Widerstaende (min/max/recommended), Selects fuer Kennlinien.
14. [x] Widerstandseingaben gegen min/max validiert (in `resolveAnalogLedSimulationValue`).
15. [x] Uebersetzungen in `en.json`, `de.json`, `zh.json` ergaenzt.

### Phase 3: Komponenteneditor und lokale Workflows

16. [x] `EditorApp.tsx` um `analogLed` in `SIMULATION_ELEMENT_TYPES` und `SIMULATION_ELEMENT_DEFINITIONS` erweitert.
17. [x] Simulation-Tab um `analogLed`-Elementmetadaten, 12 Terminals (supply + 5 Farben in/out) und 3 Basisparameter erweitert.
18. [x] `componentSchema.ts` um `analogLedSimulationInputs` und `analogLedSimulationValues` als bekannte Runtime-Keys ergaenzt.
19. [x] `diagramToPackage.ts`/`extractRuntimeDefinition()` um analoge Runtime-Felder erweitert.
20. [x] Template-Update-Merge fuer platzierte `analogLedSimulationValues` implementiert (`withUpdatedAnalogLedSimulationDefaults`): Aktueller Wert == Default → neuen Default verwenden; Wert != Default → Nutzerwert beibehalten.
21. [x] Import/Export lokaler Komponenten mit analogen Runtime-Daten funktioniert (durch `...definition.runtime` Spread in `normalizeComponent.ts`).

### Phase 4: Modellaufbau

22. [x] `buildSimulationModel.ts` um `collectAnalogLedElementPlans` erweitert.
23. [x] Aktive Farbkanaele aus `SimulationSettings.ledColorMode` gefiltert.
24. [x] `physLengths` in Abschnitte und Segmentzahlen umgerechnet.
25. [x] Pro Segment Plus- und Rueckleiterwiderstaende erzeugt (plus: `supplyRPerMeter/spm`, rueckleiter: `colorRPerMeter/spm`).
26. [x] Pro aktivem Kanal: Widerstand `supplyNode -> midNode` (R_total = N*Rs + Rv) + Stromquelle `midNode -> {color}Out` erzeugt.
27. [x] `SimulationVirtualPin`s fuer Start- und End-Boundaries erzeugt.
28. [x] Modellfehler fuer fehlende Terminals, fehlende Simulationswerte und ungueltige Kennlinien ausgegeben.

### Phase 5: Solver

29. [x] `computeAnalogLedCurrentsFromVoltages` in `runSimulation.ts` implementiert.
30. [x] Shockley-Diode als reine Stromquelle `I = Is * (exp(min(k*V, 500)) - 1)` mit Strombegrenzung (max 1A) und Relaxation (0.35).
31. [x] Analoge Diodenstroeme werden nach jeder Iteration aktualisiert (in Solver-Loop integriert).
32. [x] Konvergenzkriterium `ANALOG_LED_CURRENT_CONVERGENCE_A = 0.000005 A` ergaenzt.
33. [x] Nichtkonvergenz wird als Simulationsfehler gemeldet (bestehender Mechanismus).
34. [x] Ergebnisableitung fuer analoge Segmentstroeme und Kanalspannungen (`createAnalogLedChannelVoltageResults`).
35. [x] PWM-Duty-Cycle-Berechnung implementiert (`calculateAnalogLedDutyCycle`), wird im Result gespeichert.

### Phase 6: Ergebnisdarstellung und Checks

36. [x] `SimulationAnalogLedChannelVoltageResult` und `SimulationAnalogLedChannelVoltagePoint` Typen ergaenzt.
37. [x] `SimulationOverlay.tsx` um Kanal-Spannungslabels erweitert (`V_R=2.15 V` mit tiefgestelltem Farbbuchstaben).
38. [x] Analog LED Voltage Plot implementiert (separate Kurven pro Kanal, farbkodiert).
39. [x] Min-Voltage-Label pro Node mit Plot-Button implementiert.
40. [ ] Simulation-Checks fuer Unterspannung pro aktivem Kanal — **OFFEN**: Noch nicht implementiert.
41. [ ] Ampacity-Checks fuer PWM-Kanaele — **OFFEN**: Aktuell werden ON-Stroeme verwendet, keine RMS-Skalierung.
42. [x] PWM-Info-Check implementiert: Bei Brightness < 100% wird Info-Issue mit Duty-Cycle-Formel angezeigt.

### Phase 7: Komponentendaten

43. [ ] `AN_RGB_24V_120LPM` mit `simulation` und `runtime` ausgestattet. **Korrektur 2026-12-11:** Der Block wurde in b092bfd ("Correct analogue strips data; validated") wieder entfernt; die Komponente hat derzeit keine Simulationsdaten (siehe `Docs/TODO.MD`, Review 2026-12-11).
44. [x] `AN_RGB_CCT_48V_90LPM` mit `simulation` und `runtime` ausgestattet.
45. [x] `AN_WHITE_24V_240LPM` mit `simulation` und `runtime` ausgestattet.
46. [x] `MHC_PWMBoard` mit `simdata` (4 Fuse-Elemente: VIN→VOUT, GND→PWMOUT1/2/3) ausgestattet.
47. [x] Migration/Default-Ergaenzung fuer bereits platzierte analoge Komponenten: `initializeAnalogLedSimulationValues` in `App.tsx`, `ComponentPage.tsx` und `LocalComponentPage.tsx` eingehaengt. Bei jedem Komponenten-Platzieren oder -Laden werden fehlende Default-Werte ergaenzt.

### Phase 8: Tests und Referenzen

48. [ ] Analytische Solver-Tests fuer Diode mit Serienwiderstand — **OFFEN**.
49. [x] `analog_white_1m` LTspice-Fixture erstellt (example6, SEPARATE_WHITE, 1m Weiss-Streifen).
50. [x] `analog_rgb_cct_1m` LTspice-Fixture erstellt (example7, RGB_WHITE, 1m RGB+CCT-Streifen).
51. [ ] Fixture fuer ausgeschaltete/nicht vorhandene Kanaele — **OFFEN**.
52. [ ] PWM-Ableitung testen (I_avg, I_rms, P_avg) — **OFFEN**.
53. [x] `npm run test:ltspice` besteht (20/20 Tests, davon 2 analoge LED-Fixtures).

### Phase 9: Dokumentation

54. [x] `Docs/SIMUL_CONCEPT.MD` aktualisiert (Verweis auf Analog-LED-Konzept).
55. [x] `Docs/SOLVER.MD` aktualisiert (Stromquellen-Ansatz statt linearisierter MNA).
56. [x] `Docs/TODO.MD` aktualisiert.
57. [x] Kalibrierstatus der LED-Kennlinien

## Offene Entscheidungen

1. **Kennlinien-Kalibrierung:** Startwerte reichen fuer Entwicklung, muessen aber durch Messung oder LTspice-/Datenblatt-Abgleich verbessert werden. Beispiel6 und example7 wurden mit Messdaten verglichen und sind i.O.
2. **Low-Side-Schalter:** MOSFET-`Rds(on)` der PWM-Boards ist nicht enthalten. Wenn er simuliert werden soll, gehoert er in die Simdata des PWM-Boards oder als expliziter Kanalwiderstand.
3. **Unterspannungsgrenzen:** Harte Checks brauchen explizite Grenzwerte pro Streifen oder Kanal. Ohne Daten nur Anzeige/Info.
4. **Temperatur:** Temperaturabhaengigkeit der LEDs und Widerstaende bleibt ausserhalb der ersten Version.
5. **Segment-Kompression:** Fuer sehr lange Streifen spaeter moeglich, aber nicht Teil der ersten Implementierung.
6. **Ampacity-Checks fuer PWM-Kanaele:** Aktuell werden ON-Stroeme verwendet. RMS-Skalierung fuer thermische Checks noch offen.

## Korrigierte Annahmen gegenueber frueheren Entwuerfen

- In Komponentenpaketen ist `runtime` der passende Speicherort fuer analoge Simulations-Eingabedefinitionen und aktuelle Simulationswerte; nach der Normalisierung liegen diese Felder direkt auf `ComponentDataType`.
- Nur LED-Kennlinien sind Optionen. Widerstaende sind frei eingegebene Zahlenwerte innerhalb eines vorgegebenen Bereichs.
- `{analogLedSimulationValue: string}` verweist auf den aktuellen Simulationswert, egal ob numerischer Widerstand oder Kennlinien-Preset-ID.
- Die Shockley-Diode wird als reine Stromquelle `I = Is * (exp(k*V) - 1)` modelliert, nicht als linearisiertes MNA-Element (Gd + Ieq). Grund: Die Conductance `Gd = Is*k*exp(kV)` erzeugt bei moderaten Spannungen numerische Instabilitaet.
- Der Serienwiderstand `R_total = N*Rs + Rv` ist ein separater linearer Resistor, nicht Teil des Diodenmodells.
- Rueckleiterwiderstand und LED-/Vorwiderstand sind getrennte Elemente.
- PWM darf nicht pauschal per RMS auf alle Ergebnisse skaliert werden. Mittelwert und RMS haben unterschiedliche Aufgaben.
- Die Simulation laeuft immer bei 100% Brightness (ON-State). Bei Brightness < 100% wird ein Info-Check mit Duty-Cycle-Formel angezeigt.
