import React, { useEffect, useState } from "react";

const StatsInfo = ({ data, onStatsChange }) => {
    const [stats, setStats] = useState({});

    const computeStatistics = (data) => {
        // Строка параметров
        const numericColumns = Object.keys(data[0]);

        const stats = {};
        numericColumns.forEach(column => {
            // Обработка отсутствующих значений
            const values = data.map(row => parseFloat(row[column]));
            // Сорторивка по возрастанию
            values.sort((a, b) => a - b);

            const count = values.length; // Число записей
            const mean = values.reduce((acc, val) => acc + val, 0) / count; // Cреднее значение
            const stdDev = Math.sqrt(values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / count); // Стандартное отклонение
            const min = Math.min(...values); // Минимальное значение
            const max = Math.max(...values); // Максимальное значение
            const q1 = values[Math.floor(count * 0.25)]; // Квантиль: значение выше, чем 25% значений
            const q2 = values[Math.floor(count * 0.50)]; // Квантиль: значение выше, чем 50% значений
            const q3 = values[Math.floor(count * 0.75)]; // Квантиль: значение выше, чем 75% значений

            stats[column] = { count, mean, stdDev, min, max, q1, q2, q3 };
        });

        setStats(stats);
        onStatsChange(stats);
    };

    useEffect(() => {
        if (data.length > 0) {
            computeStatistics(data);
        }
    }, [data]);

    if (data.length === 0) {
        return <p className="text-gray-500 text-center">Loading data...</p>; // Display a message while data is being fetched
    }

    return (
        <div className="bg-white rounded-lg p-4 mb-4">
            <div>
                <ul className="list-disc list-inside space-y-2">
                    {Object.entries(stats).map(([key, stat]) => (
                        <li key={key} className="bg-gray-50 p-2 rounded-md shadow-sm">
                            <strong>{key}:</strong>
                            <span className="ml-1">
                                Count: {stat.count},
                                Mean: {stat.mean.toFixed(2)},
                                StdDev: {stat.stdDev.toFixed(2)},
                                Min: {stat.min},
                                Max: {stat.max},
                                Q1: {stat.q1},
                                Q2: {stat.q2},
                                Q3: {stat.q3}
                                <strong>{(key === 'Extracurricular Activities') ? ' (Yes = 1, No = 0)' : ''}</strong>
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

export default StatsInfo;
