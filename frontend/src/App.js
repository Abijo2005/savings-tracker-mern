import "./App.css";
import { useEffect, useState } from "react";
import axios from "axios";
import Login from "./Login";

import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Pie, Bar } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

function App() {
  const [transactions, setTransactions] = useState([]);
  const [type, setType] = useState("income");
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [goal, setGoal] = useState(0);
  const [token, setToken] = useState(localStorage.getItem("token"));

  const API = "http://localhost:5000/api/transactions";

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(API, {
        headers: { Authorization: token },
      });
      setTransactions(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (token) fetchTransactions();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount) return;

    await axios.post(
      API,
      { type, category, amount: Number(amount) },
      { headers: { Authorization: token } }
    );

    setAmount("");
    fetchTransactions();
  };

  const handleDelete = async (id) => {
    await axios.delete(`${API}/${id}`, {
      headers: { Authorization: token },
    });
    fetchTransactions();
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  if (!token) {
    return <Login setToken={setToken} />;
  }

  // Calculations
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, curr) => acc + curr.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, curr) => acc + curr.amount, 0);

  const balance = income - expense;

  const progress =
    goal > 0 ? Math.min((balance / goal) * 100, 100) : 0;

  const remaining =
    goal > 0 ? Math.max(goal - balance, 0) : 0;

  // Expense breakdown by category
  const expenseTransactions = transactions.filter(
    (t) => t.type === "expense"
  );

  const categoryTotals = {};
  expenseTransactions.forEach((t) => {
    categoryTotals[t.category] =
      (categoryTotals[t.category] || 0) + t.amount;
  });

  const pieData = {
    labels: Object.keys(categoryTotals),
    datasets: [
      {
        data: Object.values(categoryTotals),
        backgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
        ],
      },
    ],
  };

  // Income vs Expense bar chart
  const barData = {
    labels: ["Income", "Expense"],
    datasets: [
      {
        label: "Amount",
        data: [income, expense],
        backgroundColor: ["#4CAF50", "#FF5252"],
      },
    ],
  };

  return (
    <div className="container">
      <button onClick={logout} style={{ marginBottom: "10px" }}>
        Logout
      </button>

      <h1>💰 Savings Tracker</h1>

      {/* Balance Card */}
      <div className="card">
        <p className="balance">Balance: ₹{balance}</p>
        <p className="income">Income: ₹{income}</p>
        <p className="expense">Expense: ₹{expense}</p>
      </div>

      {/* Goal Section */}
      <div className="form">
        <input
          type="number"
          placeholder="Set savings goal"
          value={goal}
          onChange={(e) => setGoal(Number(e.target.value))}
        />

        {goal > 0 && (
          <>
            <p>Remaining: ₹{remaining}</p>

            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            <p>{progress.toFixed(1)}% completed</p>
          </>
        )}
      </div>

      {/* Add Transaction */}
      <form onSubmit={handleSubmit} className="form">
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="Food">Food</option>
          <option value="Travel">Travel</option>
          <option value="Rent">Rent</option>
          <option value="Entertainment">Entertainment</option>
          <option value="Salary">Salary</option>
        </select>

        <input
          type="number"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <button type="submit">Add</button>
      </form>

      {/* Transactions */}
      <h3>Transactions</h3>
      {transactions.map((t) => (
        <div key={t._id} className="transaction">
          <span>
            {t.category} ({t.type}) - ₹{t.amount}
          </span>
          <button
            className="delete-btn"
            onClick={() => handleDelete(t._id)}
          >
            X
          </button>
        </div>
      ))}

      {/* Pie Chart */}
      {expenseTransactions.length > 0 && (
        <>
          <h3>Expense Breakdown</h3>
          <div style={{ width: "300px" }}>
            <Pie data={pieData} />
          </div>
        </>
      )}

      {/* Bar Chart */}
      <h3>Income vs Expense</h3>
      <div style={{ width: "300px" }}>
        <Bar data={barData} />
      </div>
    </div>
  );
}

export default App;