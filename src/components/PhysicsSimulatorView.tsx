import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';

interface PhysicsSimulatorViewProps {
  onPracticePhysicsModule: () => void;
}

type SurfaceType = 'dry' | 'wet' | 'ice';

const SURFACE_CONFIG: Record<
  SurfaceType,
  { label: string; factor: number; note: string; accent: string }
> = {
  dry: {
    label: 'Asfalto seco',
    factor: 1,
    note: 'Condiciones normales del cuestionario oficial (aprox. 45 m frenado a 90 km/h).',
    accent: '#0284C7',
  },
  wet: {
    label: 'Pavimento mojado',
    factor: 2,
    note: 'El agua reduce la adherencia y duplica la distancia de frenado.',
    accent: '#D97706',
  },
  ice: {
    label: 'Calzada con hielo',
    factor: 10,
    note: 'Pregunta #217: sobre hielo la distancia de frenado puede multiplicarse hasta 10 veces.',
    accent: '#DC2626',
  },
};

export const PhysicsSimulatorView: React.FC<PhysicsSimulatorViewProps> = ({
  onPracticePhysicsModule,
}) => {
  const [speedKmh, setSpeedKmh] = useState(70);
  const [reactionSec, setReactionSec] = useState(1.0);
  const [surface, setSurface] = useState<SurfaceType>('dry');

  const math = useMemo(() => {
    const speedMs = speedKmh / 3.6;
    const reactionMeters = speedMs * reactionSec;
    // Calibrated to official CONASET Clase B textbook curve:
    // ~15 m @ 50 km/h, ~25 m @ 70 km/h, ~45 m @ 90 km/h on dry asphalt (v^2 / 180 approx)
    const dryBrakingMeters = (speedKmh * speedKmh) / 180;
    const brakingMeters = dryBrakingMeters * SURFACE_CONFIG[surface].factor;
    const totalMeters = reactionMeters + brakingMeters;
    const threeSecondMeters = speedMs * 3;
    const fourSecondWetMeters = speedMs * 4;

    return {
      speedMs,
      reactionMeters,
      brakingMeters,
      totalMeters,
      threeSecondMeters,
      fourSecondWetMeters,
    };
  }, [speedKmh, reactionSec, surface]);

  const maxVisualScale = Math.max(140, math.totalMeters * 1.1);
  const reactionPct = (math.reactionMeters / maxVisualScale) * 100;
  const brakingPct = (math.brakingMeters / maxVisualScale) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            Simulador de Velocidad y Distancia de Detención
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Explora cómo cambia la distancia de reacción, la distancia de frenado (que crece con el cuadrado de la velocidad) y la regla de los 3 segundos para dominar las preguntas #36 a #52 y #217.
          </p>
        </div>

        <button
          type="button"
          onClick={onPracticePhysicsModule}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
        >
          Practicar Módulo 02
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Two-Zone Educational Split: Left Stage (65%) + Right Controls (35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Stage */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Distancia total de detención estimada
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {SURFACE_CONFIG[surface].note}
              </p>
            </div>
            <div className="font-mono text-2xl md:text-3xl font-bold text-slate-900 tabular-nums">
              {Math.round(math.totalMeters)} m
            </div>
          </div>

          {/* Scaled Roadway Visualization */}
          <div className="bg-slate-900 rounded-xl p-5 text-white space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-300 tabular-nums">
              <span className="font-mono">0 m (Percepción del peligro)</span>
              <span className="font-mono">{Math.round(maxVisualScale)} m escala</span>
            </div>

            <div className="relative h-12 bg-slate-800 rounded-lg overflow-hidden flex items-center">
              <div
                className="h-full bg-sky-500 flex items-center justify-center text-xs font-mono font-semibold text-white transition-all duration-150 overflow-hidden whitespace-nowrap px-2"
                style={{ width: `${Math.max(4, reactionPct)}%` }}
                title="Distancia de reacción"
              >
                {reactionPct > 12 && `${Math.round(math.reactionMeters)} m`}
              </div>
              <div
                className="h-full flex items-center justify-center text-xs font-mono font-semibold text-white transition-all duration-150 overflow-hidden whitespace-nowrap px-2"
                style={{
                  width: `${Math.max(4, brakingPct)}%`,
                  backgroundColor: SURFACE_CONFIG[surface].accent,
                }}
                title="Distancia de frenado"
              >
                {brakingPct > 12 && `${Math.round(math.brakingMeters)} m`}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center justify-between bg-slate-800/70 rounded-lg px-3.5 py-2.5 tabular-nums">
                <span className="text-sky-300 font-medium">
                  Distancia de reacción (d_r)
                </span>
                <span className="font-mono font-semibold text-white">
                  {math.reactionMeters.toFixed(1)} m
                </span>
              </div>
              <div className="flex items-center justify-between bg-slate-800/70 rounded-lg px-3.5 py-2.5 tabular-nums">
                <span className="text-amber-300 font-medium">
                  Distancia de frenado (d_f)
                </span>
                <span className="font-mono font-semibold text-white">
                  {math.brakingMeters.toFixed(1)} m
                </span>
              </div>
            </div>
          </div>

          {/* Comparative Reference Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
              <div className="text-xs text-slate-500">Si duplicas la velocidad</div>
              <div className="mt-1 font-mono text-base font-bold text-slate-900">
                Reacción ×2 · Frenado ×4
              </div>
              <p className="mt-1 text-xs text-slate-600">
                La energía cinética y la distancia de frenado se cuadruplican (Pregunta #36 y #37).
              </p>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
              <div className="text-xs text-slate-500">Regla 3 segundos (seco)</div>
              <div className="mt-1 font-mono text-base font-bold text-slate-900 tabular-nums">
                {Math.round(math.threeSecondMeters)} m mínimos
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Separación mínima recomendada en condiciones buenas (Pregunta #96 y #98).
              </p>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
              <div className="text-xs text-slate-500">Con lluvia (4 segundos)</div>
              <div className="mt-1 font-mono text-base font-bold text-slate-900 tabular-nums">
                {Math.round(math.fourSecondWetMeters)} m mínimos
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Espacio sugerido cuando la calzada está mojada (Pregunta #207).
              </p>
            </div>
          </div>
        </div>

        {/* Right Controls Deck */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Parámetros</h2>
            <button
              type="button"
              onClick={() => {
                setSpeedKmh(70);
                setReactionSec(1.0);
                setSurface('dry');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restablecer
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-1.5 tabular-nums">
              <label htmlFor="speed-slider" className="font-medium text-slate-700">
                Velocidad de circulación
              </label>
              <span className="font-mono font-semibold text-sky-700">{speedKmh} km/h</span>
            </div>
            <input
              id="speed-slider"
              type="range"
              min={30}
              max={120}
              step={10}
              value={speedKmh}
              onChange={(e) => setSpeedKmh(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>30 km/h</span>
              <span>70 km/h</span>
              <span>120 km/h</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-1.5 tabular-nums">
              <label htmlFor="reaction-slider" className="font-medium text-slate-700">
                Tiempo de reacción
              </label>
              <span className="font-mono font-semibold text-sky-700">
                {reactionSec.toFixed(1)} s
              </span>
            </div>
            <input
              id="reaction-slider"
              type="range"
              min={0.8}
              max={2.0}
              step={0.1}
              value={reactionSec}
              onChange={(e) => setReactionSec(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>0.8 s (Alerta)</span>
              <span>1.0 s (Promedio)</span>
              <span>2.0 s (Fatiga)</span>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Estado de la calzada
            </span>
            <div className="space-y-2">
              {(['dry', 'wet', 'ice'] as SurfaceType[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSurface(key)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-colors flex items-center justify-between ${
                    surface === key
                      ? 'border-sky-500 bg-sky-50/70 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span>{SURFACE_CONFIG[key].label}</span>
                  <span className="font-mono text-xs text-slate-500">
                    ×{SURFACE_CONFIG[key].factor}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
