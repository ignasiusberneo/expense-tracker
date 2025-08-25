"use client";
import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabaseClient";
import { format } from "date-fns";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
} from "recharts";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#A569BD",
  "#E74C3C",
  "#1ABC9C",
];

export default function ChartOverview({ userId, reloadKey }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", userId);
      setItems(data || []);
    })();
  }, [userId, reloadKey]); // ✅ reload when key changes

  const byCategory = useMemo(() => {
    const map = new Map();
    items
      .filter((i) => i.type === "expense")
      .forEach((i) => {
        map.set(i.category, (map.get(i.category) || 0) + Number(i.amount));
      });
    return Array.from(map, ([name, value]) => ({ name, value }));
  }, [items]);

  const byMonth = useMemo(() => {
    const map = new Map();
    items.forEach((i) => {
      const month = format(new Date(i.date), "yyyy-MM");
      const cur = map.get(month) || { income: 0, expense: 0 };
      cur[i.type] += Number(i.amount);
      map.set(month, cur);
    });
    return Array.from(map, ([month, v]) => ({ month, ...v })).sort((a, b) =>
      a.month.localeCompare(b.month)
    );
  }, [items]);

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {/* Pie chart */}
      <div className="bg-white rounded-2xl shadow p-4">
        <h3 className="font-semibold mb-2">Expenses by Category</h3>
        <div className="h-64">
          <ResponsiveContainer>
            <PieChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <Pie
                dataKey="value"
                data={byCategory}
                outerRadius="80%"
                // remove label here
              >
                {byCategory.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Line chart */}
      <div className="bg-white rounded-2xl shadow p-4">
        <h3 className="font-semibold mb-2">Monthly Trend</h3>
        <div className="h-64">
          <ResponsiveContainer>
            <LineChart
              data={byMonth}
              margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis width={60} /> {/* ✅ prevent cut-off */}
              <Tooltip />
              <Line type="monotone" dataKey="income" stroke="#00C49F" />
              <Line type="monotone" dataKey="expense" stroke="#FF4C4C" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
