/**
 * Panels with redraw skipping (see utils/memoPanel.js).
 *
 * Re-exports everything from ./index.js, replacing the dashboard panels with
 * memoPanel-wrapped versions (a local export wins over `export *`). Import
 * panels from here instead of './components' in layouts. A panel that upstream
 * adds later still works without being listed; it just isn't wrapped yet.
 */
import * as raw from './index.js';
import { memoPanel } from '../utils/memoPanel.js';

export * from './index.js';

export const Header = memoPanel(raw.Header);
export const WorldMap = memoPanel(raw.WorldMap);
export const DXClusterPanel = memoPanel(raw.DXClusterPanel);
export const POTAPanel = memoPanel(raw.POTAPanel);
export const APRSPanel = memoPanel(raw.APRSPanel);
export const APRSTelemetryPanel = memoPanel(raw.APRSTelemetryPanel);
export const MapDataListView = memoPanel(raw.MapDataListView);
export const MeshComPanel = memoPanel(raw.MeshComPanel);
export const WWFFPanel = memoPanel(raw.WWFFPanel);
export const SOTAPanel = memoPanel(raw.SOTAPanel);
export const WWBOTAPanel = memoPanel(raw.WWBOTAPanel);
export const PotaSotaPanel = memoPanel(raw.PotaSotaPanel);
export const ContestPanel = memoPanel(raw.ContestPanel);
export const LocationPanel = memoPanel(raw.LocationPanel);
export const SolarPanel = memoPanel(raw.SolarPanel);
export const PropagationPanel = memoPanel(raw.PropagationPanel);
export const DXpeditionPanel = memoPanel(raw.DXpeditionPanel);
export const PSKReporterPanel = memoPanel(raw.PSKReporterPanel);
export const PSKReporterBandActivityPanel = memoPanel(raw.PSKReporterBandActivityPanel);
export const DXNewsTicker = memoPanel(raw.DXNewsTicker);
export const WeatherPanel = memoPanel(raw.WeatherPanel);
export const AnalogClockPanel = memoPanel(raw.AnalogClockPanel);
export const AmbientPanel = memoPanel(raw.AmbientPanel);
export const BandHealthPanel = memoPanel(raw.BandHealthPanel);
export const BandActivityHeatmap = memoPanel(raw.BandActivityHeatmap);
export const RigControlPanel = memoPanel(raw.RigControlPanel);
export const OnAirPanel = memoPanel(raw.OnAirPanel);
export const IDTimerPanel = memoPanel(raw.IDTimerPanel);
export const ImagePanel = memoPanel(raw.ImagePanel);
export const RotatorPanel = memoPanel(raw.RotatorPanel);
export const DXLocalTime = memoPanel(raw.DXLocalTime);
export const DigitalModesPanel = memoPanel(raw.DigitalModesPanel);
export const DecoderPanel = memoPanel(raw.DecoderPanel);
export const WinlinkPanel = memoPanel(raw.WinlinkPanel);
export const IBPPanel = memoPanel(raw.IBPPanel);
export const SWPCAlertsPanel = memoPanel(raw.SWPCAlertsPanel);
export const MeteorShowerPanel = memoPanel(raw.MeteorShowerPanel);
export const RoverPanel = memoPanel(raw.RoverPanel);
export const EnvSensorsPanel = memoPanel(raw.EnvSensorsPanel);
export const FrequencyMemoriesPanel = memoPanel(raw.FrequencyMemoriesPanel);
export const NetSchedulePanel = memoPanel(raw.NetSchedulePanel);
export const NetControlPanel = memoPanel(raw.NetControlPanel);
export const CallsignSearchPanel = memoPanel(raw.CallsignSearchPanel);
export const DXNewsPanel = memoPanel(raw.DXNewsPanel);
export const SolarCyclePanel = memoPanel(raw.SolarCyclePanel);
export const LogStatsPanel = memoPanel(raw.LogStatsPanel);
export const SkedPlannerPanel = memoPanel(raw.SkedPlannerPanel);
export const IonosondePanel = memoPanel(raw.IonosondePanel);
export const PropVerifyPanel = memoPanel(raw.PropVerifyPanel);
export const WorldClockPanel = memoPanel(raw.WorldClockPanel);
export const StopwatchPanel = memoPanel(raw.StopwatchPanel);
export const SunMoonPanel = memoPanel(raw.SunMoonPanel);
export const SatellitePassesPanel = memoPanel(raw.SatellitePassesPanel);
export const RBNMySignalPanel = memoPanel(raw.RBNMySignalPanel);
export const SpaceWxTrendsPanel = memoPanel(raw.SpaceWxTrendsPanel);
export const WSPRMySpotsPanel = memoPanel(raw.WSPRMySpotsPanel);
export const AMSATStatusPanel = memoPanel(raw.AMSATStatusPanel);
export const RepeatersPanel = memoPanel(raw.RepeatersPanel);
export const POTAActivatorPanel = memoPanel(raw.POTAActivatorPanel);
export const AircraftNearbyPanel = memoPanel(raw.AircraftNearbyPanel);
export const GraylinePlannerPanel = memoPanel(raw.GraylinePlannerPanel);
export const EmePlannerPanel = memoPanel(raw.EmePlannerPanel);
export const SatPlannerPanel = memoPanel(raw.SatPlannerPanel);
export const OpportunityPanel = memoPanel(raw.OpportunityPanel);
export const SolarOutlookPanel = memoPanel(raw.SolarOutlookPanel);
export const BenchmarkPanel = memoPanel(raw.BenchmarkPanel);
export const NOAAScalesPanel = memoPanel(raw.NOAAScalesPanel);
export const DstPanel = memoPanel(raw.DstPanel);
export const EclipsePanel = memoPanel(raw.EclipsePanel);
export const PlanetsPanel = memoPanel(raw.PlanetsPanel);
export const SpaceLaunchesPanel = memoPanel(raw.SpaceLaunchesPanel);
export const TropicalPanel = memoPanel(raw.TropicalPanel);
export const FireWeatherPanel = memoPanel(raw.FireWeatherPanel);
export const MarinePanel = memoPanel(raw.MarinePanel);
export const WindyPanel = memoPanel(raw.WindyPanel);
export const WefaxPanel = memoPanel(raw.WefaxPanel);
export const MapCursorReadout = memoPanel(raw.MapCursorReadout);
export const HamAlertPanel = memoPanel(raw.HamAlertPanel);
export const BalloonsPanel = memoPanel(raw.BalloonsPanel);
export const IcsFormsPanel = memoPanel(raw.IcsFormsPanel);
