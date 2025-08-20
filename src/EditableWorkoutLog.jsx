import { useState, useEffect } from "react";

export default function EditableWorkoutLog() {
  const initialRow = {
    exercise: "",
    weight: "",
    sets: Array(5).fill(""), // For 5 sets
    notes: "",
  };

  const [log, setLog] = useState(() => {
    const saved = localStorage.getItem("editable-log");
    return saved ? JSON.parse(saved) : [initialRow];
  });

  const handleChange = (index, field, value) => {
    const newLog = [...log];
    if (field === "sets") {
      newLog[index].sets = [...newLog[index].sets];
      newLog[index].sets[value.setIndex] = value.value;
    } else {
      newLog[index][field] = value;
    }
    setLog(newLog);
  };

  const addRow = () => {
    setLog([...log, initialRow]);
  };

  const saveLog = () => {
    localStorage.setItem("editable-log", JSON.stringify(log));
    alert("Workout log saved!");
  };

  const clearLog = () => {
    if (confirm("Clear all rows?")) {
      setLog([initialRow]);
      localStorage.removeItem("editable-log");
    }
  };

  return (
    <div className="section printable-log">
      <h2>✍️ Editable Workout Log</h2>
      <table className="log-table">
        <thead>
          <tr>
            <th>Exercise</th>
            <th>Weight</th>
            {[1, 2, 3, 4, 5].map((set) => (
              <th key={set}>Set {set}</th>
            ))}
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {log.map((row, i) => (
            <tr key={i}>
              <td>
                <input
                  value={row.exercise}
                  onChange={(e) =>
                    handleChange(i, "exercise", e.target.value)
                  }
                />
              </td>
              <td>
                <input
                  value={row.weight}
                  onChange={(e) =>
                    handleChange(i, "weight", e.target.value)
                  }
                />
              </td>
              {row.sets.map((rep, setIndex) => (
                <td key={setIndex}>
                  <input
                    value={rep}
                    onChange={(e) =>
                      handleChange(i, "sets", {
                        setIndex,
                        value: e.target.value,
                      })
                    }
                  />
                </td>
              ))}
              <td>
                <input
                  value={row.notes}
                  onChange={(e) =>
                    handleChange(i, "notes", e.target.value)
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={addRow} className="secondary-btn">➕ Add Row</button>
      <button onClick={saveLog} className="primary-btn">💾 Save</button>
      <button onClick={clearLog} className="secondary-btn">🗑️ Clear</button>
    </div>
  );
}
