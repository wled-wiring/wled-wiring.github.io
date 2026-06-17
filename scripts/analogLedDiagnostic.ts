import { runSimulation } from '../src/simulation/runSimulation';
import { buildSimulationModel } from '../src/simulation/buildSimulationModel';
import { ANALOG_LED_CURRENT_CURVE_OPTIONS } from '../src/simulation/analogLedSimulationOptions';
import fs from 'fs';

const data = JSON.parse(fs.readFileSync('C:\\React\\wled-wiring\\wled-wiring.github.io\\test_examples\\example6.json', 'utf8'));

// Check component data
const anLed = data.nodes.find(n => n.data?.technicalID?.startsWith('AN_'));
console.log('Component:', anLed?.data?.technicalID);
console.log('analogLedSimulationValues:', JSON.stringify(anLed?.data?.analogLedSimulationValues, null, 2));

// Check which curve is used
const curveId = anLed?.data?.analogLedSimulationValues?.redCurrentCurve;
console.log('');
console.log('Curve ID:', curveId);
const curveParams = ANALOG_LED_CURRENT_CURVE_OPTIONS[curveId];
console.log('Curve params:', JSON.stringify(curveParams?.parameters, null, 2));

// Check segment parameters
const simEl = anLed?.data?.simdata?.elements?.[0];
console.log('');
console.log('segmentsPerMeter:', simEl?.parameters?.segmentsPerMeter);
console.log('ledsInSeriesPerSegmentAndColor:', simEl?.parameters?.ledsInSeriesPerSegmentAndColor);

// Check series resistance
const seriesR = anLed?.data?.analogLedSimulationValues?.redSeriesResistance;
console.log('redSeriesResistance:', seriesR);

// Manual calculation
const Rs = curveParams?.parameters?.rs ?? 0;
const k = curveParams?.parameters?.k ?? 0;
const Is = curveParams?.parameters?.is ?? 0;
const N = simEl?.parameters?.ledsInSeriesPerSegmentAndColor ?? 2;
const spm = simEl?.parameters?.segmentsPerMeter ?? 10;

console.log('');
console.log('=== Manual Calculation ===');
console.log('Rs=', Rs, 'k=', k, 'Is=', Is, 'N=', N, 'Rv=', seriesR);

const totalR = N * Rs + seriesR;
console.log('Total R per segment:', totalR, 'Ohm');

// Run simulation
const simResult = runSimulation(data.nodes, data.edges, { ledColorMode: 'R', brightnessPercent: 100 });
if(simResult.ok) {
  const anPins = simResult.result.pinResults.filter(p => p.nodeId === anLed.id);
  const supplyStart = anPins.find(p => p.handleId.includes('start') && p.handleId.includes('V'));
  const supplyEnd = anPins.find(p => p.handleId.includes('end') && p.handleId.includes('V'));
  const colorEnd = anPins.find(p => p.handleId.includes('end') && !p.handleId.includes('V'));
  
  console.log('');
  console.log('=== Simulation Results ===');
  console.log('Supply start V:', supplyStart?.voltageV?.toFixed(3));
  console.log('Supply end V:', supplyEnd?.voltageV?.toFixed(3));
  console.log('Color end V:', colorEnd?.voltageV?.toFixed(3));
  console.log('Color end I:', colorEnd?.currentA?.toFixed(6));
  
  const I_seg = (colorEnd?.currentA ?? 0) / spm;
  console.log('Current per segment:', (I_seg * 1000).toFixed(2), 'mA');
  
  const Vtotal = (supplyStart?.voltageV ?? 24) - (colorEnd?.voltageV ?? 0);
  console.log('');
  console.log('Vtotal across LED chain:', Vtotal.toFixed(3), 'V');
  
  const Vled = (Vtotal - I_seg * seriesR) / N - I_seg * Rs;
  console.log('V_led per LED:', Vled.toFixed(3), 'V');
  
  const I_calc = Is * (Math.exp(k * Vled) - 1);
  console.log('I from Shockley:', (I_calc * 1000).toFixed(2), 'mA');
  console.log('I from simulation:', (I_seg * 1000).toFixed(2), 'mA');
  console.log('Ratio:', (I_seg / I_calc).toFixed(2));
}
