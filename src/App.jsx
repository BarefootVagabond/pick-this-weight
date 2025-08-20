import React, { useState, useEffect } from "react";
import "./styles.css";
import { Pie } from "react-chartjs-2";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

// Chart.js setup
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend);

// Available exercises
const exerciseOptions = [
  "squat", "deadlift", "bench press", "overhead press",
  "lat pulldown", "inclined dumbbell chest press", "dumbbell deadlift",
  "dumbbell squats", "dumbbell curls", "dumbbell rows", "leg extension",
  "leg curl", "push-downs", "pull-ups", "push-ups", "plank", "burpees",
  "mountain climbers", "bodyweight squats", "lunges", "wall sits", "glute bridges"
];

// Workout type presets
const workoutPresets = {
  "Strength Training": { sets: 5, reps: 5, weightPercent: 85, rest: 120, frequency: 3 },
  "Endurance Training": { sets: 3, reps: 15, weightPercent: 50, rest: 45, frequency: 5 },
  "Power Lifting": { sets: 5, reps: 3, weightPercent: 90, rest: 180, frequency: 2 }
};

export default function App() {
  const [form, setForm] = useState({
    sex: "male",
    age: 30,
    level: "beginner",
    bodyweight: 150,
    exercise: "squat",
    workoutType: "Strength Training"
  });

  const [estimatedWeight, setEstimatedWeight] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem("logs");
    return saved
      ? JSON.parse(saved)
      : [
          {
            date: new Date().toLocaleDateString(),
            exercise: "squat",
            weight: "",
            sets: Array(5).fill({ weight: "", reps: "" })
          }
        ];
  });

  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("logs", JSON.stringify(logs));
  }, [logs]);

  const handleEstimate = () => {
    const { exercise, level, bodyweight, workoutType } = form;

    const bodyweightExercises = ["plank", "burpees", "push-ups", "pull-ups", "mountain climbers", "wall sits", "glute bridges", "bodyweight squats"];
    if (bodyweightExercises.includes(exercise.toLowerCase())) {
      setEstimatedWeight("Bodyweight (No external weight)");
      return;
    }

    const baseMultiplier = {
      beginner: 0.5,
      intermediate: 0.75,
      advanced: 1
    };

    const levelMultiplier = baseMultiplier[level];
    const preset = workoutPresets[workoutType];

    const estimated = Math.round(bodyweight * levelMultiplier * (preset.weightPercent / 100));
    setEstimatedWeight(`${estimated} lb`);
  };

  const addRow = () => {
    const preset = workoutPresets[form.workoutType];
    const newRow = {
      date: new Date().toLocaleDateString(),
      exercise: form.exercise,
      weight: estimatedWeight || "",
      sets: Array(5).fill({ weight: "", reps: preset.reps })
    };
    setLogs([...logs, newRow]);
  };

  const updateLog = (rowIndex, field, value, setIndex = null, subfield = null) => {
    const updated = [...logs];
    if (field === "sets") {
      updated[rowIndex].sets[setIndex][subfield] = value;
    } else {
      updated[rowIndex][field] = value;
    }
    setLogs(updated);
  };

  const removeRow = (index) => {
    const updated = [...logs];
    updated.splice(index, 1);
    setLogs(updated);
  };

  const downloadCSV = () => {
    const header = ["Date", "Exercise", "Weight", "Set1 (w x r)", "Set2", "Set3", "Set4", "Set5"];
    const rows = logs.map(log => [
      log.date,
      log.exercise,
      log.weight,
      ...log.sets.map(s => `${s.weight} x ${s.reps}`)
    ]);
    const csv = [header, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "workout-log.csv";
    a.click();
  };

  const exportPDF = () => {
    const element = document.getElementById("pdf-content");
    html2canvas(element).then(canvas => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, width, height);
      pdf.save("workout-log.pdf");
    });
  };

  const chartData = {
    labels: logs.map(log => log.exercise),
    datasets: [
      {
        data: logs.map(log => parseFloat(log.weight) || 0),
        backgroundColor: [
          "#6366f1", "#10b981", "#f59e0b", "#ef4444", "#3b82f6"
        ]
      }
    ]
  };

  return (
    <div className="container" id="pdf-content">
      <header>
        <h1>🏋️ Pick This Weight</h1>
        <div>
          <button onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
          <button onClick={exportPDF}>📄 Export PDF</button>
        </div>
      </header>

      <h2>🎯 Estimate Working Weight</h2>
      <div className="form-grid">
        <label>Sex:
          <select value={form.sex} onChange={e => setForm({ ...form, sex: e.target.value })}>
            <option value="male">male</option>
            <option value="female">female</option>
          </select>
        </label>

        <label>Age:
          <input type="number" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
        </label>

        <label>Fitness Level:
          <select value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
            <option value="beginner">beginner</option>
            <option value="intermediate">intermediate</option>
            <option value="advanced">advanced</option>
          </select>
        </label>

        <label>Body Weight (lb):
          <input type="number" value={form.bodyweight} onChange={e => setForm({ ...form, bodyweight: e.target.value })} />
        </label>

        <label>Exercise:
          <select value={form.exercise} onChange={e => setForm({ ...form, exercise: e.target.value })}>
            {exerciseOptions.map((ex, i) => (
              <option key={i} value={ex}>{ex}</option>
            ))}
          </select>
        </label>

        <label>Workout Type:
          <select value={form.workoutType} onChange={e => setForm({ ...form, workoutType: e.target.value })}>
            {Object.keys(workoutPresets).map((type, i) => (
              <option key={i} value={type}>{type}</option>
            ))}
          </select>
        </label>
      </div>

      <button className="estimate" onClick={handleEstimate}>🔍 Estimate Weight</button>
      {estimatedWeight && (
        <div className="estimate-box">
          💡 Estimated Working Weight for <strong>{form.exercise}</strong>: <strong>{estimatedWeight}</strong>
          <div>💪 Sets: {workoutPresets[form.workoutType].sets} | Reps: {workoutPresets[form.workoutType].reps} | Rest: {workoutPresets[form.workoutType].rest}s | Frequency: {workoutPresets[form.workoutType].frequency}x/week</div>
        </div>
      )}

      <h2>📋 Workout Log</h2>
      <table className="log-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Exercise</th>
            <th>Weight</th>
            {[1,2,3,4,5].map(i => <th key={i}>Set {i} (w x r)</th>)}
            <th></th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, i) => (
            <tr key={i}>
              <td><input value={log.date} onChange={e => updateLog(i, "date", e.target.value)} /></td>
              <td>
                <select value={log.exercise} onChange={e => updateLog(i, "exercise", e.target.value)}>
                  {exerciseOptions.map((ex, idx) => (
                    <option key={idx} value={ex}>{ex}</option>
                  ))}
                </select>
              </td>
              <td>
                <input value={log.weight} onChange={e => updateLog(i, "weight", e.target.value)} />
              </td>
              {log.sets.map((s, j) => (
                <td key={j}>
                  <input
                    placeholder="W"
                    value={s.weight}
                    onChange={e => updateLog(i, "sets", e.target.value, j, "weight")}
                  />
                  <input
                    placeholder="R"
                    value={s.reps}
                    onChange={e => updateLog(i, "sets", e.target.value, j, "reps")}
                  />
                </td>
              ))}
              <td><button onClick={() => removeRow(i)}>❌</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="actions">
        <button onClick={addRow}>➕ Add Row</button>
        <button onClick={() => localStorage.setItem("logs", JSON.stringify(logs))}>💾 Save</button>
        <button onClick={downloadCSV}>📁 Download CSV</button>
      </div>

      <h2>📊 Progress Chart</h2>
      <div className="chart-wrap">
        <Pie data={chartData} />
      </div>
    </div>
  );
}

