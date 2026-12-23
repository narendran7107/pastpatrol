import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  ScanSearch,
  X,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Sparkles,
  FlaskConical,
  Info,
  ShieldAlert,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';
import { saveDemoOrLocalReport } from '../services/dataService';
import { DEMO_PEST_SCENARIOS } from '../services/demoStore';
import { RiskBadge } from '../components/Badges';
import { SafeTreatmentPanel } from '../components/SafeTreatmentPanel';

const LOCATIONS = [
  'Kitchen',
  'Pantry / Store Room',
  'Bathroom',
  'Bedroom',
  'Living Room',
  'Balcony / Terrace',
  'Utility Area',
  'Garage / Exterior',
];

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ScannerPage() {
  const { user, token, systemStatus } = useAuth();
  const { showToast } = useToast();
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [locationInHouse, setLocationInHouse] = useState('Kitchen');
  const [dragActive, setDragActive] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [unclearNotice, setUnclearNotice] = useState('');
  const [result, setResult] = useState(null);
  const [savedToHistory, setSavedToHistory] = useState(false);
  const [selectedDemoKey, setSelectedDemoKey] = useState(DEMO_PEST_SCENARIOS[0].key);

  const resetAll = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl('');
    setResult(null);
    setError('');
    setUnclearNotice('');
    setSavedToHistory(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const acceptFile = (incoming) => {
    setError('');
    setUnclearNotice('');
    setResult(null);
    setSavedToHistory(false);

    if (!incoming) return;
    if (!ALLOWED_TYPES.includes(incoming.type)) {
      setError('Unsupported image format. Please upload a JPG, PNG, or WEBP photo.');
      return;
    }
    if (incoming.size > MAX_SIZE_BYTES) {
      setError('Image is larger than 5 MB. Please choose a smaller photo.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(incoming);
    setPreviewUrl(URL.createObjectURL(incoming));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    acceptFile(dropped);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please upload an image first.');
      return;
    }
    setError('');
    setUnclearNotice('');
    setResult(null);
    setSavedToHistory(false);
    setAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('locationInHouse', locationInHouse);

      const data = await apiRequest('/identify', { method: 'POST', body: formData }, token);

      if (data?.result?.isRecognizablePest === false) {
        setUnclearNotice(
          data.result.reason ||
            'The image appears unclear or does not contain a recognizable pest. Please upload a closer, well-lit photo.'
        );
        return;
      }

      setResult({
        ...data.result,
        locationInHouse,
        previewImage: previewUrl,
      });

      if (data.savedReport) {
        setSavedToHistory(true);
        showToast(`Identified "${data.result.pestName}" and saved to Pest History!`, 'success');
      } else {
        showToast(`Identified "${data.result.pestName}"!`, 'success');
      }
    } catch (err) {
      if (err.code === 'GEMINI_NOT_CONFIGURED') {
        setError(
          'Live Gemini Vision API is not configured on the backend yet. Add GEMINI_API_KEY to server/.env for real photo identification. Below, you can explicitly load a clearly labelled Demo Scenario Preview to explore the full UI.'
        );
      } else if (err.message?.includes('Cannot reach the PestPatrol server')) {
        setError(
          'Offline / Demo APK Mode: No live AI backend server is connected. Use the clearly labelled "Demo Scenario Preview" panel below to explore full pest identification and safe treatment reports offline.'
        );
      } else {
        setError(err.message || 'Analysis failed. Please try again.');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveResultLocally = async () => {
    if (!result || savedToHistory) return;
    try {
      await saveDemoOrLocalReport(user, {
        pest_name: result.pestName,
        scientific_name: result.scientificName || '',
        category: result.category || 'Insect',
        confidence: result.confidence || 0,
        risk_level: result.riskLevel || 'Medium',
        status: 'Active',
        location_in_house: locationInHouse,
        description: result.description || '',
        infestation_signs: result.infestationSigns || [],
        health_risks: result.healthRisks || [],
        property_risks: result.propertyRisks || [],
        preventive_measures: result.preventiveMeasures || [],
        image_url: '',
        analysis_source: result.analysisSource || 'demo',
        treatment: result.safeTreatment
          ? {
              cleaning_methods: result.safeTreatment.cleaningMethods || [],
              safe_treatments: result.safeTreatment.safeTreatments || [],
              prevention_techniques: result.safeTreatment.preventionTechniques || [],
              inspection_areas: result.safeTreatment.inspectionAreas || [],
              child_pet_safety: result.safeTreatment.childPetSafety || [],
              when_to_call_professional: result.safeTreatment.whenToCallProfessional || '',
              safety_disclaimer: result.safeTreatment.safetyDisclaimer || '',
            }
          : null,
      });
      setSavedToHistory(true);
      showToast('Report saved to Pest History!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save report.', 'error');
    }
  };

  // Explicit Demo Preview (NEVER claims to analyze the user's arbitrary uploaded image)
  const handleLoadDemoScenario = () => {
    const scenario = DEMO_PEST_SCENARIOS.find((s) => s.key === selectedDemoKey) || DEMO_PEST_SCENARIOS[0];
    setError('');
    setUnclearNotice('');
    setSavedToHistory(false);
    setResult({
      ...scenario,
      locationInHouse,
      analysisSource: 'demo',
      isRecognizablePest: true,
    });
    showToast(`Loaded labelled demo sample: ${scenario.pestName}`, 'info');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 text-forest-800 px-3 py-1 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            {systemStatus.geminiConfigured
              ? `Live AI: ${systemStatus.geminiModel || 'Gemini Vision'}`
              : 'AI Endpoint Ready (Demo Preview Mode)'}
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-forest-950">
            AI Pest Scanner
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Upload a clear, close-up photo of an insect or rodent to receive identification, risk assessment, and safe treatment guidance.
          </p>
        </div>
        {(file || result) && (
          <button onClick={resetAll} className="pp-btn-secondary shrink-0">
            <RotateCcw className="w-4 h-4" />
            New Scan
          </button>
        )}
      </div>

      {/* Upload & Controls Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 pp-card p-6 space-y-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => !previewUrl && inputRef.current?.click()}
            className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden ${
              dragActive
                ? 'border-forest-500 bg-forest-100/70 scale-[1.01]'
                : previewUrl
                ? 'border-forest-200 bg-forest-950/5'
                : 'border-forest-200 bg-forest-50/50 hover:bg-forest-50 hover:border-forest-400 cursor-pointer'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => acceptFile(e.target.files?.[0])}
            />

            {!previewUrl ? (
              <div className="py-14 px-6 text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-forest-100 text-forest-700 flex items-center justify-center mb-4">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <p className="text-base font-bold text-forest-950">
                  Drag & drop a pest image here
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  or <span className="text-forest-700 font-semibold underline">browse from your device</span>
                </p>
                <p className="mt-3 text-xs text-slate-400">
                  Supports JPG, PNG, WEBP · Max file size 5 MB
                </p>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={previewUrl}
                  alt="Uploaded pest preview"
                  className="w-full max-h-[360px] object-contain bg-forest-950/5 mx-auto"
                />

                {analyzing && (
                  <div className="absolute inset-0 bg-forest-950/55 backdrop-blur-[2px] flex flex-col items-center justify-center text-white">
                    <div
                      className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-leaf-300 to-transparent shadow-[0_0_15px_#86efac] animate-scan-line"
                    />
                    <ScanSearch className="w-10 h-10 text-leaf-300 animate-pulse mb-3" />
                    <p className="text-sm font-bold">Analyzing image with Gemini Vision AI...</p>
                    <p className="text-xs text-forest-100/80 mt-1">Checking morphology, risk & safety profile</p>
                  </div>
                )}

                {!analyzing && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      resetAll();
                    }}
                    className="absolute top-3 right-3 p-2 rounded-xl bg-white/95 text-slate-700 shadow-md hover:text-red-600 transition-colors"
                    aria-label="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="pp-label" htmlFor="scan-location">Location Inside House</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  id="scan-location"
                  className="pp-input pl-10"
                  value={locationInHouse}
                  onChange={(e) => setLocationInHouse(e.target.value)}
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!file || analyzing}
              className="pp-btn-primary py-3 w-full"
            >
              <ScanSearch className="w-5 h-5" />
              {analyzing ? 'Analyzing Image...' : 'Analyze Image'}
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}

          {unclearNotice && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
              <div>
                <p className="font-bold">Could Not Confidently Identify a Pest</p>
                <p className="mt-1 leading-relaxed">{unclearNotice}</p>
                <button
                  onClick={() => inputRef.current?.click()}
                  className="mt-3 text-xs font-bold text-amber-900 underline"
                >
                  Upload a clearer photo
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Tips + Explicit Demo Preview */}
        <div className="lg:col-span-5 space-y-5">
          <div className="pp-card p-6 space-y-3">
            <div className="flex items-center gap-2 text-forest-900">
              <Info className="w-5 h-5 text-forest-600" />
              <h3 className="font-extrabold text-base">Photo Tips for Best Accuracy</h3>
            </div>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-forest-600 shrink-0 mt-0.5" />
                Capture the pest in good lighting with minimal shadows.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-forest-600 shrink-0 mt-0.5" />
                Move closer so body shape, wings, or antennae are visible.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-forest-600 shrink-0 mt-0.5" />
                Avoid blurry motion shots — PestPatrol will never invent a fake match.
              </li>
            </ul>
          </div>

          {!systemStatus.geminiConfigured && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-5 space-y-3.5">
              <div className="flex items-center gap-2 text-amber-900">
                <FlaskConical className="w-5 h-5 text-amber-700" />
                <h3 className="font-extrabold text-sm">Demo Scenario Preview (No API Key)</h3>
              </div>
              <p className="text-xs text-amber-900/85 leading-relaxed">
                Because <code className="bg-amber-100 px-1 rounded">GEMINI_API_KEY</code> is not set yet,
                PestPatrol won’t pretend to analyze your uploaded photo. Choose an explicitly labelled sample scenario below to preview the full identification & safe treatment report:
              </p>
              <select
                className="pp-input bg-white border-amber-200"
                value={selectedDemoKey}
                onChange={(e) => setSelectedDemoKey(e.target.value)}
              >
                {DEMO_PEST_SCENARIOS.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleLoadDemoScenario}
                className="pp-btn-secondary w-full bg-white border-amber-300 text-amber-900 hover:bg-amber-100"
              >
                <Sparkles className="w-4 h-4" />
                Load Labelled Demo Sample
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Identification Result */}
      {result && (
        <section className="space-y-6 animate-fade-up">
          <div className="pp-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-forest-100 pb-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold uppercase tracking-wider text-forest-600">
                    {result.category}
                  </span>
                  {result.analysisSource === 'demo' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[11px] font-bold">
                      <FlaskConical className="w-3 h-3" /> Demo Sample Result
                    </span>
                  )}
                  <span className="text-xs text-slate-400">· Zone: {result.locationInHouse || locationInHouse}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-forest-950">
                  {result.pestName}
                </h3>
                {result.scientificName && (
                  <p className="text-sm italic text-slate-500">{result.scientificName}</p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-2.5 shrink-0">
                <RiskBadge level={result.riskLevel} />
                <div className="text-xs font-semibold text-forest-800">
                  Confidence: <span className="text-base font-extrabold">{result.confidence}%</span>
                </div>
                {!savedToHistory ? (
                  <button onClick={handleSaveResultLocally} className="pp-btn-primary py-2 px-4 text-xs">
                    <Save className="w-3.5 h-3.5" />
                    Save to Pest History
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                    <CheckCircle2 className="w-4 h-4" /> Saved to Pest History
                  </span>
                )}
              </div>
            </div>

            {/* Confidence bar */}
            <div>
              <div className="h-2.5 rounded-full bg-forest-50 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    result.confidence >= 80
                      ? 'bg-forest-600'
                      : result.confidence >= 55
                      ? 'bg-amber-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${result.confidence}%` }}
                />
              </div>
              <p className="mt-4 text-sm sm:text-base text-slate-700 leading-relaxed">
                {result.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-forest-100 bg-forest-50/50 p-4">
                <h4 className="text-sm font-bold text-forest-950 mb-2.5">Common Infestation Signs</h4>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {(result.infestationSigns || []).map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-forest-600 mt-2 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-red-100 bg-red-50/50 p-4">
                <h4 className="text-sm font-bold text-red-900 mb-2.5">Possible Health Risks</h4>
                <ul className="space-y-1.5 text-sm text-red-950/85">
                  {(result.healthRisks || []).map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4">
                <h4 className="text-sm font-bold text-amber-900 mb-2.5">Possible Property Risks</h4>
                <ul className="space-y-1.5 text-sm text-amber-950/85">
                  {(result.propertyRisks || []).map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {result.preventiveMeasures?.length > 0 && (
              <div className="rounded-2xl bg-forest-950 text-white p-5">
                <h4 className="text-sm font-bold text-leaf-300 mb-3">Quick Preventive Measures</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                  {result.preventiveMeasures.map((m, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-leaf-400 shrink-0 mt-0.5" />
                      <span className="text-forest-50">{m}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Safe Treatment Recommendations */}
          <div className="pp-card p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="text-xl font-extrabold text-forest-950">
                Safe Treatment & Home Protection Plan
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Step-by-step non-hazardous guidance tailored for {result.pestName}
              </p>
            </div>
            <SafeTreatmentPanel treatment={result.safeTreatment} />
          </div>
        </section>
      )}
    </div>
  );
}
